import express from 'express';
import { authenticateToken, authorize } from '../middleware/auth.js';
import prisma from '../db.js';

const router = express.Router();

// ─── Student Profile ───
router.get('/profile', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
      include: {
        user: { select: { id: true, name: true, email: true, createdAt: true } },
        department: true,
        batch: true,
        parents: { include: { user: { select: { name: true, email: true } } } },
        registrations: { include: { course: true } },
      }
    });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });

    // Count attendance
    const totalClasses = await prisma.attendance.count({ where: { studentId: student.id } });
    const presentClasses = await prisma.attendance.count({ where: { studentId: student.id, status: 'PRESENT' } });

    res.json({
      ...student,
      attendancePercentage: totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 100,
      totalClasses,
      presentClasses
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/profile', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const { phone, address } = req.body;
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const updated = await prisma.student.update({
      where: { id: student.id },
      data: { phone, address },
      include: { department: true, batch: true, user: { select: { name: true, email: true } } }
    });
    res.json(updated);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Certificate Requests ───
router.get('/certificates', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const certificates = await prisma.certificateRequest.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(certificates);
  } catch (error) {
    console.error('Certificates error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/certificates', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const { certificateType, purpose, copies } = req.body;
    if (!certificateType || !purpose) {
      return res.status(400).json({ message: 'Certificate type and purpose are required' });
    }

    const cert = await prisma.certificateRequest.create({
      data: {
        studentId: student.id,
        certificateType,
        purpose,
        copies: copies || 1,
        status: 'PENDING'
      }
    });
    res.status(201).json(cert);
  } catch (error) {
    console.error('Certificate request error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Grievances ───
router.get('/grievances', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const grievances = await prisma.grievance.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(grievances);
  } catch (error) {
    console.error('Grievances error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/grievances', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const { subject, description, category, priority } = req.body;
    if (!subject || !description || !category) {
      return res.status(400).json({ message: 'Subject, description, and category are required' });
    }

    const grievance = await prisma.grievance.create({
      data: {
        studentId: student.id,
        subject,
        description,
        category,
        priority: priority || 'MEDIUM',
        status: 'PENDING'
      }
    });
    res.status(201).json(grievance);
  } catch (error) {
    console.error('Grievance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Study Materials ───
router.get('/materials', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const materials = await prisma.studyMaterial.findMany({
      where: {
        course: {
          OR: [
            { departmentId: student.departmentId },
            { departmentId: null }
          ]
        }
      },
      include: {
        course: true,
        uploadedByUser: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(materials);
  } catch (error) {
    console.error('Materials error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Course Registration ───
router.get('/registrations', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const registrations = await prisma.courseRegistration.findMany({
      where: { studentId: student.id },
      include: { course: true },
      orderBy: { registeredAt: 'desc' }
    });

    // Get available courses for this student's department
    const availableCourses = await prisma.course.findMany({
      where: {
        OR: [
          { departmentId: student.departmentId },
          { departmentId: null }
        ]
      }
    });

    res.json({ registrations, availableCourses, semester: student.semester });
  } catch (error) {
    console.error('Registrations error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/registrations', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const { courseId } = req.body;
    if (!courseId) return res.status(400).json({ message: 'Course ID is required' });

    // Check if already registered
    const existing = await prisma.courseRegistration.findFirst({
      where: { studentId: student.id, courseId, semester: student.semester }
    });
    if (existing) return res.status(400).json({ message: 'Already registered for this course' });

    const reg = await prisma.courseRegistration.create({
      data: {
        studentId: student.id,
        courseId,
        semester: student.semester,
        status: 'REGISTERED'
      },
      include: { course: true }
    });
    res.status(201).json(reg);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/registrations/:id', authenticateToken, authorize('STUDENT'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const reg = await prisma.courseRegistration.findFirst({
      where: { id: parseInt(req.params.id), studentId: student.id }
    });
    if (!reg) return res.status(404).json({ message: 'Registration not found' });

    await prisma.courseRegistration.delete({ where: { id: reg.id } });
    res.json({ message: 'Registration dropped successfully' });
  } catch (error) {
    console.error('Drop error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
