import express from 'express';
import bcrypt from 'bcryptjs';
import { authenticateToken, authorize } from '../middleware/auth.js';
import prisma from '../db.js';

const router = express.Router();

// ─── Admin Dashboard Stats ───
router.get('/dashboard-data', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalStudents = await prisma.student.count();
    const totalFaculty = await prisma.faculty.count();
    const totalParents = await prisma.parent.count();
    const totalDepartments = await prisma.department.count();
    const totalCourses = await prisma.course.count();
    const totalBatches = await prisma.batch.count();

    // Attendance stats
    const totalAttendanceRecords = await prisma.attendance.count();
    const presentRecords = await prisma.attendance.count({ where: { status: 'PRESENT' } });
    const avgAttendance = totalAttendanceRecords > 0 ? Math.round((presentRecords / totalAttendanceRecords) * 100) : 0;

    // Students per department
    const departments = await prisma.department.findMany({
      include: { _count: { select: { students: true, courses: true, batches: true } } },
    });

    // Recent users
    const recentUsers = await prisma.user.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    // Fee summary from the seeded fee structures and payments.
    const feePayments = await prisma.feePayment.aggregate({ _sum: { amountPaid: true } });
    const feeStructures = await prisma.feeStructure.findMany();
    const feeDue = feeStructures.reduce((sum, fee) => {
      const eligibleStudents = fee.semester
        ? departments.reduce((count, department) => count + (fee.departmentId && fee.departmentId !== department.id ? 0 : department._count.students), 0)
        : totalStudents;
      return sum + (fee.amount * eligibleStudents);
    }, 0);
    const feeCollected = feePayments._sum.amountPaid || 0;
    const feePending = Math.max(0, feeDue - feeCollected);

    res.json({
      stats: {
        totalUsers,
        totalStudents,
        totalFaculty,
        totalParents,
        totalDepartments,
        totalCourses,
        totalBatches,
        avgAttendance,
        totalAttendanceRecords,
        feeCollected,
        feePending,
      },
      departments: departments.map((d) => ({
        id: d.id,
        code: d.code,
        name: d.name,
        studentsCount: d._count.students,
        coursesCount: d._count.courses,
        batchesCount: d._count.batches,
      })),
      recentUsers,
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ────────────────────────────────────────────
//  USER MANAGEMENT
// ────────────────────────────────────────────

// List all users
router.get('/users', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { role, search } = req.query;
    const where = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        student: { select: { id: true, rollNumber: true, semester: true } },
        faculty: { select: { id: true, designation: true } },
        parent: { select: { id: true } },
      },
    });

    res.json({
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        profile: u.student || u.faculty || u.parent || null,
      })),
    });
  } catch (error) {
    console.error('List users error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create user
router.post('/users', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role },
    });

    res.json({
      message: 'User created successfully',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update user
router.put('/users/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { name, email, role, password } = req.body;

    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) return res.status(404).json({ message: 'User not found' });

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role) updateData.role = role;
    if (password) updateData.password = await bcrypt.hash(password, 10);

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    res.json({ message: 'User updated', user: { id: updated.id, name: updated.name, email: updated.email, role: updated.role } });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) return res.status(404).json({ message: 'User not found' });

    await prisma.user.delete({ where: { id: userId } });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ────────────────────────────────────────────
//  DEPARTMENT MANAGEMENT
// ────────────────────────────────────────────

router.get('/departments', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const departments = await prisma.department.findMany({
      include: { _count: { select: { students: true, courses: true, batches: true, faculties: true } } },
      orderBy: { code: 'asc' },
    });
    res.json({
      departments: departments.map((d) => ({
        id: d.id,
        code: d.code,
        name: d.name,
        studentsCount: d._count.students,
        coursesCount: d._count.courses,
        batchesCount: d._count.batches,
        facultiesCount: d._count.faculties,
      })),
    });
  } catch (error) {
    console.error('List departments error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/departments', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { code, name } = req.body;
    if (!code || !name) return res.status(400).json({ message: 'Code and name are required' });

    const existing = await prisma.department.findUnique({ where: { code } });
    if (existing) return res.status(409).json({ message: 'Department code already exists' });

    const dept = await prisma.department.create({ data: { code, name } });
    res.json({ message: 'Department created', department: dept });
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/departments/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { code, name } = req.body;
    const dept = await prisma.department.update({
      where: { id },
      data: { ...(code && { code }), ...(name && { name }) },
    });
    res.json({ message: 'Department updated', department: dept });
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/departments/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.department.delete({ where: { id } });
    res.json({ message: 'Department deleted' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ message: 'Cannot delete — department has associated records' });
  }
});

// ────────────────────────────────────────────
//  BATCH MANAGEMENT
// ────────────────────────────────────────────

router.get('/batches', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const batches = await prisma.batch.findMany({
      include: {
        department: { select: { code: true, name: true } },
        _count: { select: { students: true } },
      },
      orderBy: { name: 'desc' },
    });
    res.json({
      batches: batches.map((b) => ({
        id: b.id,
        name: b.name,
        departmentId: b.departmentId,
        departmentCode: b.department.code,
        departmentName: b.department.name,
        studentsCount: b._count.students,
      })),
    });
  } catch (error) {
    console.error('List batches error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/batches', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, departmentId } = req.body;
    if (!name || !departmentId) return res.status(400).json({ message: 'Name and department are required' });

    const batch = await prisma.batch.create({
      data: { name, departmentId: parseInt(departmentId) },
    });
    res.json({ message: 'Batch created', batch });
  } catch (error) {
    console.error('Create batch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/batches/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, departmentId } = req.body;
    const batch = await prisma.batch.update({
      where: { id },
      data: { ...(name && { name }), ...(departmentId && { departmentId: parseInt(departmentId) }) },
    });
    res.json({ message: 'Batch updated', batch });
  } catch (error) {
    console.error('Update batch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/batches/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.batch.delete({ where: { id } });
    res.json({ message: 'Batch deleted' });
  } catch (error) {
    console.error('Delete batch error:', error);
    res.status(500).json({ message: 'Cannot delete — batch has associated records' });
  }
});

// ────────────────────────────────────────────
//  COURSE MANAGEMENT
// ────────────────────────────────────────────

router.get('/courses', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        department: { select: { code: true, name: true } },
        _count: { select: { attendance: true, marks: true, timetables: true } },
      },
      orderBy: { code: 'asc' },
    });
    res.json({
      courses: courses.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        departmentId: c.departmentId,
        departmentCode: c.department?.code || 'General',
        timetablesCount: c._count.timetables,
        attendanceRecords: c._count.attendance,
        marksRecords: c._count.marks,
      })),
    });
  } catch (error) {
    console.error('List courses error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/courses', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { code, name, departmentId } = req.body;
    if (!code || !name) return res.status(400).json({ message: 'Code and name are required' });

    const existing = await prisma.course.findUnique({ where: { code } });
    if (existing) return res.status(409).json({ message: 'Course code already exists' });

    const course = await prisma.course.create({
      data: { code, name, departmentId: departmentId ? parseInt(departmentId) : null },
    });
    res.json({ message: 'Course created', course });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/courses/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { code, name, departmentId } = req.body;
    const course = await prisma.course.update({
      where: { id },
      data: {
        ...(code && { code }),
        ...(name && { name }),
        departmentId: departmentId !== undefined ? (departmentId ? parseInt(departmentId) : null) : undefined,
      },
    });
    res.json({ message: 'Course updated', course });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/courses/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.course.delete({ where: { id } });
    res.json({ message: 'Course deleted' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Cannot delete — course has associated records' });
  }
});

// ────────────────────────────────────────────
//  STUDENT MANAGEMENT
// ────────────────────────────────────────────

router.get('/students', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { departmentId, batchId, semester, search } = req.query;
    const where = {};
    if (departmentId) where.departmentId = parseInt(departmentId);
    if (batchId) where.batchId = parseInt(batchId);
    if (semester) where.semester = parseInt(semester);
    if (search) {
      where.OR = [
        { rollNumber: { contains: search } },
        { admissionNumber: { contains: search } },
        { user: { name: { contains: search } } },
      ];
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        department: { select: { code: true, name: true } },
        batch: { select: { name: true } },
      },
      orderBy: { rollNumber: 'asc' },
    });

    res.json({
      students: students.map((s) => ({
        id: s.id,
        userId: s.userId,
        name: s.user.name,
        email: s.user.email,
        rollNumber: s.rollNumber,
        admissionNumber: s.admissionNumber,
        semester: s.semester,
        departmentId: s.departmentId,
        departmentCode: s.department.code,
        batchId: s.batchId,
        batchName: s.batch.name,
      })),
    });
  } catch (error) {
    console.error('List students error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/students', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, email, password, rollNumber, admissionNumber, departmentId, batchId, semester } = req.body;
    if (!name || !email || !rollNumber || !admissionNumber || !departmentId || !batchId) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Create user
    const hashedPassword = await bcrypt.hash(password || 'student123', 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: 'STUDENT' },
    });

    // Create student profile
    const student = await prisma.student.create({
      data: {
        userId: user.id,
        rollNumber,
        admissionNumber,
        departmentId: parseInt(departmentId),
        batchId: parseInt(batchId),
        semester: parseInt(semester) || 1,
      },
    });

    res.json({ message: 'Student created', student: { id: student.id, userId: user.id, name, email, rollNumber } });
  } catch (error) {
    console.error('Create student error:', error);
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Roll number or admission number already exists' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/students/:id', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const studentId = parseInt(req.params.id);
    const { name, email, semester, departmentId, batchId } = req.body;

    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // Update user info
    if (name || email) {
      await prisma.user.update({
        where: { id: student.userId },
        data: { ...(name && { name }), ...(email && { email }) },
      });
    }

    // Update student profile
    const updated = await prisma.student.update({
      where: { id: studentId },
      data: {
        ...(semester && { semester: parseInt(semester) }),
        ...(departmentId && { departmentId: parseInt(departmentId) }),
        ...(batchId && { batchId: parseInt(batchId) }),
      },
    });

    res.json({ message: 'Student updated', student: updated });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ────────────────────────────────────────────
//  FACULTY MANAGEMENT
// ────────────────────────────────────────────

router.get('/faculties', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const faculties = await prisma.faculty.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        department: { select: { code: true, name: true } },
      },
      orderBy: { id: 'asc' },
    });
    res.json({
      faculties: faculties.map((f) => ({
        id: f.id,
        userId: f.userId,
        name: f.user.name,
        email: f.user.email,
        designation: f.designation,
        departmentId: f.departmentId,
        departmentCode: f.department.code,
        departmentName: f.department.name,
      })),
    });
  } catch (error) {
    console.error('List faculties error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
