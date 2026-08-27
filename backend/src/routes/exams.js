import express from 'express';
import { authenticateToken, authorize } from '../middleware/auth.js';
import prisma from '../db.js';

const router = express.Router();

// ─── Admin: Create Exam ───
router.post('/', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, courseId, semester, examDate, startTime, endTime, venue, maxMarks, passingMarks } = req.body;
    if (!name || !courseId) return res.status(400).json({ message: 'Name and course are required' });

    const exam = await prisma.exam.create({
      data: {
        name,
        courseId: parseInt(courseId),
        semester: parseInt(semester) || 1,
        examDate: examDate ? new Date(examDate) : null,
        startTime: startTime || null,
        endTime: endTime || null,
        venue: venue || null,
        maxMarks: parseFloat(maxMarks) || 100,
        passingMarks: parseFloat(passingMarks) || 40
      }
    });
    res.status(201).json(exam);
  } catch (error) {
    console.error('Create exam error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Admin: List Exams ───
router.get('/', authenticateToken, authorize('ADMIN', 'FACULTY'), async (req, res) => {
  try {
    const exams = await prisma.exam.findMany({
      include: { course: true },
      orderBy: { examDate: 'desc' }
    });
    res.json(exams);
  } catch (error) {
    console.error('List exams error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Student: View Exams & Hall Ticket ───
router.get('/student', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const exams = await prisma.exam.findMany({
      where: { semester: student.semester },
      include: { course: true },
      orderBy: { examDate: 'asc' }
    });

    // Get student's exam results
    const results = await prisma.examResult.findMany({
      where: { studentId: student.id },
      include: { exam: { include: { course: true } } }
    });

    res.json({ exams, results });
  } catch (error) {
    console.error('Student exams error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Admin/Faculty: Enter Results ───
router.post('/results', authenticateToken, authorize('ADMIN', 'FACULTY'), async (req, res) => {
  try {
    const { records } = req.body;
    if (!records || !Array.isArray(records)) return res.status(400).json({ message: 'Records array required' });

    const results = [];
    for (const r of records) {
      const result = await prisma.examResult.upsert({
        where: {
          studentId_examId: { studentId: r.studentId, examId: r.examId }
        },
        update: { marksObtained: parseFloat(r.marksObtained) },
        create: {
          studentId: r.studentId,
          examId: r.examId,
          marksObtained: parseFloat(r.marksObtained)
        }
      });
      results.push(result);
    }
    res.json({ message: 'Results saved', count: results.length });
  } catch (error) {
    console.error('Save results error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Admin: Notice Board ───
router.get('/notices', authenticateToken, async (req, res) => {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    res.json(notices);
  } catch (error) {
    console.error('Notices error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/notices', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { title, content, priority, targetRole } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content required' });

    const notice = await prisma.notice.create({
      data: {
        title,
        content,
        priority: priority || 'NORMAL',
        targetRole: targetRole || 'ALL',
        postedBy: req.user.id
      }
    });
    res.status(201).json(notice);
  } catch (error) {
    console.error('Create notice error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Student Leave Request ───
router.get('/leaves', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const leaves = await prisma.leaveRequest.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(leaves);
  } catch (error) {
    console.error('Leaves error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/leaves', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const { fromDate, toDate, reason, type } = req.body;
    if (!fromDate || !reason) return res.status(400).json({ message: 'From date and reason required' });

    const leave = await prisma.leaveRequest.create({
      data: {
        studentId: student.id,
        fromDate: new Date(fromDate),
        toDate: toDate ? new Date(toDate) : new Date(fromDate),
        reason,
        type: type || 'CASUAL',
        status: 'PENDING'
      }
    });
    res.status(201).json(leave);
  } catch (error) {
    console.error('Create leave error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Admin: All Leave Requests ───
router.get('/admin/leaves', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const leaves = await prisma.leaveRequest.findMany({
      include: {
        student: {
          include: { user: { select: { name: true } }, department: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(leaves);
  } catch (error) {
    console.error('Admin leaves error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/admin/leaves/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!['APPROVED', 'REJECTED'].includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const leave = await prisma.leaveRequest.update({
      where: { id: parseInt(req.params.id) },
      data: { status, remarks: remarks || null, approvedBy: req.user.id }
    });
    res.json(leave);
  } catch (error) {
    console.error('Update leave error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
