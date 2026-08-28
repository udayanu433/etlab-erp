import express from 'express';
import { authenticateToken, authorize } from '../middleware/auth.js';
import prisma from '../db.js';

const router = express.Router();

// ─── Faculty Dashboard Overview ───
router.get('/dashboard-data', authenticateToken, authorize('FACULTY'), async (req, res) => {
  try {
    const facultyId = req.user.faculty?.id;
    if (!facultyId) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    const facultyProfile = await prisma.faculty.findUnique({
      where: { id: facultyId },
      include: { department: true, user: { select: { name: true, email: true } } },
    });

    // Get courses assigned via timetable
    const timetableEntries = await prisma.timetable.findMany({
      where: { facultyId },
      include: { course: true, batch: true },
    });

    // Unique courses this faculty handles
    const courseMap = {};
    timetableEntries.forEach((t) => {
      if (!courseMap[t.courseId]) {
        courseMap[t.courseId] = {
          id: t.course.id,
          code: t.course.code,
          name: t.course.name,
          batchId: t.batchId,
          batchName: t.batch.name,
        };
      }
    });
    const courses = Object.values(courseMap);

    // Attendance stats per course
    const attendanceStats = [];
    for (const c of courses) {
      const records = await prisma.attendance.findMany({
        where: { courseId: c.id },
      });
      const total = records.length;
      const present = records.filter((r) => r.status === 'PRESENT').length;
      attendanceStats.push({
        courseId: c.id,
        courseCode: c.code,
        courseName: c.name,
        batchName: c.batchName,
        totalClasses: total,
        presentCount: present,
        avgAttendance: total > 0 ? Math.round((present / total) * 100) : 0,
      });
    }

    // Total students taught by this faculty (unique)
    const studentIds = new Set();
    timetableEntries.forEach((t) => {
      // we'll query students per batch below
    });

    // Count unique students across all batches
    const batchIds = [...new Set(timetableEntries.map((t) => t.batchId))];
    const totalStudents = await prisma.student.count({
      where: { batchId: { in: batchIds } },
    });

    // Upcoming: count of attendance entries today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const todayAttendance = await prisma.attendance.count({
      where: {
        date: { gte: today, lt: tomorrow },
      },
    });

    res.json({
      facultyDetails: {
        name: req.user.name,
        email: req.user.email,
        designation: facultyProfile.designation,
        departmentName: facultyProfile.department?.name || '',
      },
      courses,
      attendanceStats,
      totalStudents,
      todayAttendanceCount: todayAttendance,
    });
  } catch (error) {
    console.error('Faculty dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Get students for a specific course (for attendance marking / marks entry) ───
router.get('/course/:courseId/students', authenticateToken, authorize('FACULTY'), async (req, res) => {
  try {
    const facultyId = req.user.faculty?.id;
    const courseId = parseInt(req.params.courseId);

    if (!facultyId) return res.status(404).json({ message: 'Faculty profile not found' });

    // Verify the faculty is assigned to this course via timetable
    const timetableEntry = await prisma.timetable.findFirst({
      where: { facultyId, courseId },
    });
    if (!timetableEntry) {
      return res.status(403).json({ message: 'You are not assigned to this course' });
    }

    const students = await prisma.student.findMany({
      where: { batchId: timetableEntry.batchId },
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { rollNumber: 'asc' },
    });

    res.json({
      courseId,
      batchId: timetableEntry.batchId,
      students: students.map((s) => ({
        id: s.id,
        name: s.user.name,
        email: s.user.email,
        rollNumber: s.rollNumber,
      })),
    });
  } catch (error) {
    console.error('Get course students error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Mark Attendance (bulk POST) ───
router.post('/attendance/mark', authenticateToken, authorize('FACULTY'), async (req, res) => {
  try {
    const facultyId = req.user.faculty?.id;
    const { courseId, date, records } = req.body; // records: [{ studentId, status, slot }]

    if (!facultyId) return res.status(404).json({ message: 'Faculty profile not found' });
    if (!courseId || !date || !records || !Array.isArray(records)) {
      return res.status(400).json({ message: 'courseId, date, and records array are required' });
    }

    // Verify faculty assignment
    const timetableEntry = await prisma.timetable.findFirst({
      where: { facultyId, courseId },
    });
    if (!timetableEntry) {
      return res.status(403).json({ message: 'You are not assigned to this course' });
    }

    // Upsert attendance records — update if exists, create if not
    let upserted = 0;
    for (const r of records) {
      const dateObj = new Date(date);
      const periodVal = r.period || null;
      const slotVal = r.slot || (periodVal ? `Period ${periodVal}` : null);

      // Find existing record for this student+course+date+period
      const existing = await prisma.attendance.findFirst({
        where: {
          studentId: r.studentId,
          courseId,
          date: dateObj,
          ...(periodVal ? { period: periodVal } : {}),
        },
      });

      if (existing) {
        await prisma.attendance.update({
          where: { id: existing.id },
          data: { status: r.status, slot: slotVal, period: periodVal },
        });
      } else {
        await prisma.attendance.create({
          data: {
            studentId: r.studentId,
            courseId,
            date: dateObj,
            status: r.status,
            slot: slotVal,
            period: periodVal,
          },
        });
      }
      upserted++;
    }

    res.json({ message: `Attendance marked for ${upserted} students`, count: upserted });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Get attendance for a course on a specific date (optionally filtered by period) ───
router.get('/attendance/:courseId/:date', authenticateToken, authorize('FACULTY'), async (req, res) => {
  try {
    const facultyId = req.user.faculty?.id;
    const courseId = parseInt(req.params.courseId);
    const date = new Date(req.params.date);
    const period = req.query.period ? parseInt(req.query.period) : null;

    if (!facultyId) return res.status(404).json({ message: 'Faculty profile not found' });

    const timetableEntry = await prisma.timetable.findFirst({
      where: { facultyId, courseId },
    });
    if (!timetableEntry) {
      return res.status(403).json({ message: 'You are not assigned to this course' });
    }

    const whereClause = { courseId, date };
    if (period) whereClause.period = period;

    const records = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        student: { include: { user: { select: { name: true } } } },
      },
    });

    res.json({
      courseId,
      date: date.toISOString().split('T')[0],
      period: period,
      records: records.map((r) => ({
        studentId: r.studentId,
        studentName: r.student.user.name,
        rollNumber: r.student.rollNumber,
        status: r.status,
        slot: r.slot,
        period: r.period,
      })),
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Get students with marks for a course ───
router.get('/marks/:courseId', authenticateToken, authorize('FACULTY'), async (req, res) => {
  try {
    const facultyId = req.user.faculty?.id;
    const courseId = parseInt(req.params.courseId);

    if (!facultyId) return res.status(404).json({ message: 'Faculty profile not found' });

    const timetableEntry = await prisma.timetable.findFirst({
      where: { facultyId, courseId },
    });
    if (!timetableEntry) {
      return res.status(403).json({ message: 'You are not assigned to this course' });
    }

    const students = await prisma.student.findMany({
      where: { batchId: timetableEntry.batchId },
      include: {
        user: { select: { name: true } },
        marks: {
          where: { courseId },
          orderBy: { examName: 'asc' },
        },
      },
      orderBy: { rollNumber: 'asc' },
    });

    // Get unique exam names for this course
    const examNames = [...new Set(students.flatMap((s) => s.marks.map((m) => m.examName)))];

    res.json({
      courseId,
      batchId: timetableEntry.batchId,
      examNames,
      students: students.map((s) => ({
        id: s.id,
        name: s.user.name,
        rollNumber: s.rollNumber,
        marks: s.marks.map((m) => ({
          id: m.id,
          examName: m.examName,
          marksObtained: m.marksObtained,
          maxMarks: m.maxMarks,
        })),
      })),
    });
  } catch (error) {
    console.error('Get marks error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Enter / Update Marks (bulk POST) ───
router.post('/marks/enter', authenticateToken, authorize('FACULTY'), async (req, res) => {
  try {
    const facultyId = req.user.faculty?.id;
    const { courseId, examName, maxMarks, records } = req.body;
    // records: [{ studentId, marksObtained }]

    if (!facultyId) return res.status(404).json({ message: 'Faculty profile not found' });
    if (!courseId || !examName || !records || !Array.isArray(records)) {
      return res.status(400).json({ message: 'courseId, examName, and records array are required' });
    }

    const timetableEntry = await prisma.timetable.findFirst({
      where: { facultyId, courseId },
    });
    if (!timetableEntry) {
      return res.status(403).json({ message: 'You are not assigned to this course' });
    }

    const results = [];
    for (const r of records) {
      // Upsert: update if exists, create if not
      const existing = await prisma.internalMark.findFirst({
        where: {
          studentId: r.studentId,
          courseId,
          examName,
        },
      });

      if (existing) {
        const updated = await prisma.internalMark.update({
          where: { id: existing.id },
          data: { marksObtained: r.marksObtained, maxMarks: maxMarks || existing.maxMarks },
        });
        results.push(updated);
      } else {
        const created = await prisma.internalMark.create({
          data: {
            studentId: r.studentId,
            courseId,
            examName,
            marksObtained: r.marksObtained,
            maxMarks: maxMarks || 50,
          },
        });
        results.push(created);
      }
    }

    res.json({ message: `Marks saved for ${results.length} students`, count: results.length });
  } catch (error) {
    console.error('Enter marks error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Faculty Timetable ───
router.get('/timetable', authenticateToken, authorize('FACULTY'), async (req, res) => {
  try {
    const facultyId = req.user.faculty?.id;
    if (!facultyId) return res.status(404).json({ message: 'Faculty profile not found' });

    const entries = await prisma.timetable.findMany({
      where: { facultyId },
      include: {
        course: true,
        batch: true,
      },
    });

    // Build grid: day -> slot -> { course, batch }
    const grid = {};
    for (let day = 1; day <= 5; day++) {
      grid[day] = {};
      for (let slot = 1; slot <= 6; slot++) {
        const entry = entries.find((e) => e.dayOfWeek === day && e.slot === slot);
        grid[day][slot] = entry
          ? {
              courseId: entry.course.id,
              courseCode: entry.course.code,
              courseName: entry.course.name,
              batchName: entry.batch.name,
            }
          : null;
      }
    }

    res.json({ timetable: grid });
  } catch (error) {
    console.error('Faculty timetable error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Course Diary / Subject Coverage ───
router.get('/course-diary/:courseId', authenticateToken, authorize('FACULTY'), async (req, res) => {
  try {
    const facultyId = req.user.faculty?.id;
    const courseId = parseInt(req.params.courseId);

    if (!facultyId) return res.status(404).json({ message: 'Faculty profile not found' });

    const timetableEntry = await prisma.timetable.findFirst({
      where: { facultyId, courseId },
      include: { course: true, batch: true },
    });
    if (!timetableEntry) {
      return res.status(403).json({ message: 'You are not assigned to this course' });
    }

    // Get all attendance for this course (to derive coverage dates)
    const attendanceRecords = await prisma.attendance.findMany({
      where: { courseId },
      orderBy: { date: 'desc' },
      distinct: ['date'],
      select: { date: true, slot: true },
    });

    // Group by unique dates
    const coveredDates = [...new Set(attendanceRecords.map((r) => r.date.toISOString().split('T')[0]))];

    // Get total classes scheduled (from timetable = 1 per slot per day)
    const scheduledCount = await prisma.timetable.count({
      where: { courseId },
    });

    // Average attendance for this course
    const allRecords = await prisma.attendance.findMany({ where: { courseId } });
    const totalClasses = allRecords.length;
    const presentCount = allRecords.filter((r) => r.status === 'PRESENT').length;

    res.json({
      course: {
        id: timetableEntry.course.id,
        code: timetableEntry.course.code,
        name: timetableEntry.course.name,
      },
      batch: {
        id: timetableEntry.batch.id,
        name: timetableEntry.batch.name,
      },
      syllabusCoverage: {
        totalScheduledSlotsPerWeek: scheduledCount,
        datesCovered: coveredDates,
        totalClassesConducted: coveredDates.length,
      },
      attendanceSummary: {
        totalEntries: totalClasses,
        presentEntries: presentCount,
        averageAttendance: totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0,
      },
    });
  } catch (error) {
    console.error('Course diary error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
