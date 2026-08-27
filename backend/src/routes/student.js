import express from 'express';
import { authenticateToken, authorize } from '../middleware/auth.js';
import prisma from '../db.js';

const router = express.Router();

router.get('/dashboard-data', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = req.user.student;
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Fetch the student's department and batch info for UI display
    const studentProfile = await prisma.student.findUnique({
      where: { id: student.id },
      include: {
        department: true,
        batch: true,
      }
    });

    // 1. Get courses relevant to this student's department
    const courses = await prisma.course.findMany({
      where: {
        OR: [
          { departmentId: student.departmentId },
          { departmentId: null } // General courses
        ]
      }
    });

    // 2. Fetch attendance records for this student
    const attendanceRecords = await prisma.attendance.findMany({
      where: { studentId: student.id },
      include: { course: true }
    });

    // 3. Fetch internal marks for this student
    const marksRecords = await prisma.internalMark.findMany({
      where: { studentId: student.id },
      include: { course: true }
    });

    // 4. Fetch timetable for this student's batch
    const timetableRecords = await prisma.timetable.findMany({
      where: { batchId: student.batchId },
      include: {
        course: true,
        faculty: {
          include: {
            user: {
              select: { name: true }
            }
          }
        }
      }
    });

    // Format attendance summary by course
    const attendanceSummary = courses.map(course => {
      const courseRecords = attendanceRecords.filter(r => r.courseId === course.id);
      const total = courseRecords.length;
      const present = courseRecords.filter(r => r.status === 'PRESENT').length;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 100;
      
      return {
        courseId: course.id,
        courseCode: course.code,
        courseName: course.name,
        present,
        total,
        percentage
      };
    });

    // Format marks by course and exam name
    const marksSummary = courses.map(course => {
      const courseMarks = marksRecords.filter(r => r.courseId === course.id);
      
      const exams = {};
      courseMarks.forEach(m => {
        exams[m.examName] = {
          obtained: m.marksObtained,
          max: m.maxMarks
        };
      });

      return {
        courseId: course.id,
        courseCode: course.code,
        courseName: course.name,
        exams
      };
    });

    // Format timetable grid (5 days: Monday-Friday, 6 slots/hours per day)
    const timetableGrid = {};
    for (let day = 1; day <= 5; day++) {
      timetableGrid[day] = {};
      for (let slot = 1; slot <= 6; slot++) {
        const record = timetableRecords.find(r => r.dayOfWeek === day && r.slot === slot);
        timetableGrid[day][slot] = record ? {
          courseId: record.course.id,
          courseCode: record.course.code,
          courseName: record.course.name,
          facultyName: record.faculty?.user.name || 'Staff'
        } : null;
      }
    }

    res.json({
      studentDetails: {
        name: req.user.name,
        email: req.user.email,
        rollNumber: studentProfile.rollNumber,
        admissionNumber: studentProfile.admissionNumber,
        semester: studentProfile.semester,
        departmentName: studentProfile.department?.name || 'Computer Science and Engineering',
        batchName: studentProfile.batch?.name || '2021-2025'
      },
      attendance: attendanceSummary,
      marks: marksSummary,
      timetable: timetableGrid
    });
  } catch (error) {
    console.error('Error fetching student dashboard details:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
