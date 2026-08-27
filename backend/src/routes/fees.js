import express from 'express';
import { authenticateToken, authorize } from '../middleware/auth.js';
import prisma from '../db.js';

const router = express.Router();

// ─── Fee Structures (Admin) ───
router.get('/structures', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const structures = await prisma.feeStructure.findMany({
      include: { department: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(structures);
  } catch (error) {
    console.error('Fee structures error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/structures', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, amount, semester, departmentId, dueDate, description } = req.body;
    if (!name || !amount) return res.status(400).json({ message: 'Name and amount are required' });

    const structure = await prisma.feeStructure.create({
      data: {
        name,
        amount: parseFloat(amount),
        semester: parseInt(semester) || null,
        departmentId: departmentId ? parseInt(departmentId) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        description: description || null
      }
    });
    res.status(201).json(structure);
  } catch (error) {
    console.error('Create fee structure error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Student Fee Status ───
router.get('/student-fees', authenticateToken, authorize('STUDENT', 'PARENT'), async (req, res) => {
  try {
    let studentId;
    if (req.user.role === 'PARENT') {
      const parent = await prisma.parent.findUnique({ where: { userId: req.user.id } });
      if (!parent) return res.status(404).json({ message: 'Parent not found' });
      studentId = parent.studentId;
    } else {
      const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
      if (!student) return res.status(404).json({ message: 'Student not found' });
      studentId = student.id;
    }

    const fees = await prisma.feePayment.findMany({
      where: { studentId },
      include: { structure: true },
      orderBy: { paidAt: 'desc' }
    });

    const structures = await prisma.feeStructure.findMany({
      orderBy: { createdAt: 'desc' }
    });

    // Calculate total due
    let totalDue = 0;
    let totalPaid = 0;
    const feeDetails = structures.map(s => {
      const payments = fees.filter(f => f.structureId === s.id);
      const paid = payments.reduce((sum, p) => sum + p.amountPaid, 0);
      const due = s.amount - paid;
      if (due > 0) totalDue += due;
      totalPaid += paid;
      return { ...s, paid, due: Math.max(0, due), payments };
    });

    res.json({ fees: feeDetails, totalDue, totalPaid });
  } catch (error) {
    console.error('Student fees error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ─── Admin: All Student Fees Overview ───
router.get('/overview', authenticateToken, authorize('ADMIN'), async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      include: { user: { select: { name: true } }, department: true },
      take: 50
    });

    const structures = await prisma.feeStructure.findMany();
    const payments = await prisma.feePayment.findMany();

    const overview = students.map(s => {
      const studentPayments = payments.filter(p => p.studentId === s.id);
      const totalPaid = studentPayments.reduce((sum, p) => sum + p.amountPaid, 0);
      const totalDue = structures.reduce((sum, st) => sum + st.amount, 0) - totalPaid;
      return {
        studentId: s.id,
        name: s.user.name,
        rollNumber: s.rollNumber,
        department: s.department?.code,
        totalPaid,
        totalDue: Math.max(0, totalDue),
        paymentCount: studentPayments.length
      };
    });

    const totalCollected = payments.reduce((sum, p) => sum + p.amountPaid, 0);
    const totalExpected = students.length * structures.reduce((sum, s) => sum + s.amount, 0);

    res.json({ overview, totalCollected, totalExpected, totalStudents: students.length });
  } catch (error) {
    console.error('Fee overview error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
