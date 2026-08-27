import express from 'express';
import { authenticateToken, authorize } from '../middleware/auth.js';
import prisma from '../db.js';

const router = express.Router();

// ─── Parent Dashboard Overview ───
router.get('/dashboard-data', authenticateToken, authorize('PARENT'), async (req, res) => {
  try {
    const parent = await prisma.parent.findUnique({
      where: { userId: req.user.id },
      include: {
        student: {
          include: {
            department: true,
            batch: true,
            user: { select: { name: true, email: true } }
          }
        }
      }
    });

    if (!parent) return res.status(404).json({ message: 'Parent profile not found' });

    const student = parent.student;

    // Attendance summary
    const attendanceRecords = await prisma.attendance.findMany({
      where: { studentId: student.id },
      include: { course: true }
    });
    const courses = await prisma.course.findMany({
      where: { OR: [{ departmentId: student.departmentId }, { departmentId: null }] }
    });

    const attendanceSummary = courses.map(course => {
      const courseRecords = attendanceRecords.filter(r => r.courseId === course.id);
      const total = courseRecords.length;
      const present = courseRecords.filter(r => r.status === 'PRESENT').length;
      return {
        courseId: course.id,
        courseCode: course.code,
        courseName: course.name,
        present,
        total,
        percentage: total > 0 ? Math.round((present / total) * 100) : 100
      };
    });

    // Marks summary
    const marksRecords = await prisma.internalMark.findMany({
      where: { studentId: student.id },
      include: { course: true }
    });

    const marksSummary = courses.map(course => {
      const courseMarks = marksRecords.filter(r => r.courseId === course.id);
      const exams = {};
      courseMarks.forEach(m => { exams[m.examName] = { obtained: m.marksObtained, max: m.maxMarks }; });
      return { courseId: course.id, courseCode: course.code, courseName: course.name, exams };
    });

    // Timetable
    const timetableRecords = await prisma.timetable.findMany({
      where: { batchId: student.batchId },
      include: {
        course: true,
        faculty: { include: { user: { select: { name: true } } } }
      }
    });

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

    // Grievances
    const grievances = await prisma.grievance.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    // Certificates
    const certificates = await prisma.certificateRequest.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    res.json({
      parentName: req.user.name,
      studentDetails: {
        name: student.user.name,
        email: student.user.email,
        rollNumber: student.rollNumber,
        admissionNumber: student.admissionNumber,
        semester: student.semester,
        departmentName: student.department?.name,
        batchName: student.batch?.name,
        phone: student.phone,
        bloodGroup: student.bloodGroup,
        dateOfBirth: student.dateOfBirth
      },
      attendance: attendanceSummary,
      marks: marksSummary,
      timetable: timetableGrid,
      grievances,
      certificates,
      overallAttendance: (() => {
        const total = attendanceRecords.length;
        const present = attendanceRecords.filter(r => r.status === 'PRESENT').length;
        return total > 0 ? Math.round((present / total) * 100) : 100;
      })()
    });
  } catch (error) {
    console.error('Parent dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Parent Attendance View ───
router.get('/attendance', authenticateToken, authorize('PARENT'), async (req, res) => {
  try {
    const parent = await prisma.parent.findUnique({
      where: { userId: req.user.id },
      include: { student: true }
    });
    if (!parent) return res.status(404).json({ message: 'Parent not found' });

    const records = await prisma.attendance.findMany({
      where: { studentId: parent.student.id },
      include: { course: true },
      orderBy: { date: 'desc' }
    });

    // Group by course
    const courses = await prisma.course.findMany({
      where: { OR: [{ departmentId: parent.student.departmentId }, { departmentId: null }] }
    });

    const summary = courses.map(course => {
      const courseRecords = records.filter(r => r.courseId === course.id);
      const total = courseRecords.length;
      const present = courseRecords.filter(r => r.status === 'PRESENT').length;
      return { courseCode: course.code, courseName: course.name, present, total, percentage: total > 0 ? Math.round((present / total) * 100) : 100 };
    });

    // Recent attendance
    const recent = records.slice(0, 30).map(r => ({
      date: r.date,
      courseCode: r.course.code,
      courseName: r.course.name,
      status: r.status,
      slot: r.slot
    }));

    res.json({ summary, recent });
  } catch (error) {
    console.error('Parent attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Parent Marks View ───
router.get('/marks', authenticateToken, authorize('PARENT'), async (req, res) => {
  try {
    const parent = await prisma.parent.findUnique({
      where: { userId: req.user.id },
      include: { student: true }
    });
    if (!parent) return res.status(404).json({ message: 'Parent not found' });

    const marks = await prisma.internalMark.findMany({
      where: { studentId: parent.student.id },
      include: { course: true },
      orderBy: { courseId: 'asc' }
    });

    const formatted = marks.map(m => ({
      courseCode: m.course.code,
      courseName: m.course.name,
      examName: m.examName,
      marksObtained: m.marksObtained,
      maxMarks: m.maxMarks,
      percentage: Math.round((m.marksObtained / m.maxMarks) * 100)
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Parent marks error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Parent Timetable View ───
router.get('/timetable', authenticateToken, authorize('PARENT'), async (req, res) => {
  try {
    const parent = await prisma.parent.findUnique({
      where: { userId: req.user.id },
      include: { student: true }
    });
    if (!parent) return res.status(404).json({ message: 'Parent not found' });

    const records = await prisma.timetable.findMany({
      where: { batchId: parent.student.batchId },
      include: {
        course: true,
        faculty: { include: { user: { select: { name: true } } } }
      }
    });

    const grid = {};
    for (let day = 1; day <= 5; day++) {
      grid[day] = {};
      for (let slot = 1; slot <= 6; slot++) {
        const r = records.find(rec => rec.dayOfWeek === day && rec.slot === slot);
        grid[day][slot] = r ? {
          courseCode: r.course.code,
          courseName: r.course.name,
          facultyName: r.faculty?.user.name || 'Staff'
        } : null;
      }
    }

    res.json({ timetable: grid });
  } catch (error) {
    console.error('Parent timetable error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
