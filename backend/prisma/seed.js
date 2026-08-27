import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding ETLab Clone database with Phase 4 data...');

  // Clean existing data in reverse order of dependencies
  await prisma.leaveRequest.deleteMany({});
  await prisma.examResult.deleteMany({});
  await prisma.exam.deleteMany({});
  await prisma.feePayment.deleteMany({});
  await prisma.feeStructure.deleteMany({});
  await prisma.notice.deleteMany({});
  await prisma.courseRegistration.deleteMany({});
  await prisma.studyMaterial.deleteMany({});
  await prisma.certificateRequest.deleteMany({});
  await prisma.grievance.deleteMany({});
  await prisma.parent.deleteMany({});
  await prisma.timetable.deleteMany({});
  await prisma.internalMark.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.student.deleteMany({});
  await prisma.faculty.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.batch.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.user.deleteMany({});

  const adminPassword = await bcrypt.hash('admin123', 10);
  const facultyPassword = await bcrypt.hash('faculty123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);
  const parentPassword = await bcrypt.hash('parent123', 10);

  // ─── Departments ───
  console.log('Creating departments...');
  const cseDept = await prisma.department.create({ data: { code: 'CSE', name: 'Computer Science and Engineering' } });
  const eceDept = await prisma.department.create({ data: { code: 'ECE', name: 'Electronics and Communication Engineering' } });
  const meDept = await prisma.department.create({ data: { code: 'ME', name: 'Mechanical Engineering' } });

  // ─── Batches ───
  console.log('Creating batches...');
  const cseBatch2021 = await prisma.batch.create({ data: { name: '2021-2025', departmentId: cseDept.id } });
  const cseBatch2022 = await prisma.batch.create({ data: { name: '2022-2026', departmentId: cseDept.id } });

  // ─── Admin ───
  console.log('Creating admin user...');
  const admin = await prisma.user.create({ data: { email: 'admin@etlab.edu', name: 'Anjana Nair', password: adminPassword, role: 'ADMIN' } });

  // ─── Faculty (3) ───
  console.log('Creating faculty users...');
  const facultyData = [
    { email: 'faculty@etlab.edu', name: 'Dr. John Doe' },
    { email: 'faculty2@etlab.edu', name: 'Prof. Sarah Mathew' },
    { email: 'faculty3@etlab.edu', name: 'Dr. Rajesh Kumar' },
  ];
  const faculties = [];
  for (let i = 0; i < facultyData.length; i++) {
    const u = await prisma.user.create({ data: { email: facultyData[i].email, name: facultyData[i].name, password: facultyPassword, role: 'FACULTY' } });
    const f = await prisma.faculty.create({ data: { userId: u.id, departmentId: i < 2 ? cseDept.id : eceDept.id, designation: i === 0 ? 'Assistant Professor' : i === 1 ? 'Associate Professor' : 'Assistant Professor' } });
    faculties.push(f);
  }

  // ─── Students (20) ───
  console.log('Creating 20 student users...');
  const studentNames = [
    'Alex Thomas', 'Maria Jose', 'Rahul Nair', 'Sneha Menon', 'Arun Pillai',
    'Divya Krishna', 'Vishnu Prasad', 'Anjali Sharma', 'Midhun Raj', 'Fathima Nazrin',
    'Gokul Mohan', 'Neha Suresh', 'Adarsh Mohan', 'Lakshmi Devi', 'Akhil George',
    'Parvathy Menon', 'Sachin Biju', 'Diya Francis', 'Arjun Varma', 'Swetha Rajan',
  ];
  const phones = ['9487123456', '9876543210', '9447123456', '9876123456', '9487123000', '9876540001', '9447000456', '9876000456', '9487000000', '9876000000',
    '9487111111', '9876111111', '9447111111', '9876111112', '9487111112', '9876111113', '9447111113', '9876111114', '9487111114', '9876111115'];
  const bloodGroups = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B+', 'O+', 'A+', 'B+', 'AB+', 'O+', 'A+', 'B+', 'AB+', 'O-', 'A+', 'B+', 'O+', 'A+'];
  const rollPrefixes = ['TVE21CS', 'TVE22CS'];
  const batches = [cseBatch2021, cseBatch2022];
  const semesters = [5, 3];

  const students = [];
  for (let i = 0; i < studentNames.length; i++) {
    const batchIdx = i < 10 ? 0 : 1;
    const rollNum = `${rollPrefixes[batchIdx]}${String(i + 1).padStart(3, '0')}`;
    const admNum = `${batchIdx === 0 ? 21 : 22}B${String(900 + i + 1).padStart(3, '0')}`;

    const u = await prisma.user.create({
      data: {
        email: `${studentNames[i].toLowerCase().replace(/\s+/g, '.')}@etlab.edu`,
        name: studentNames[i], password: studentPassword, role: 'STUDENT',
      },
    });
    const s = await prisma.student.create({
      data: {
        userId: u.id, rollNumber: rollNum, admissionNumber: admNum,
        departmentId: cseDept.id, batchId: batches[batchIdx].id, semester: semesters[batchIdx],
        phone: phones[i], address: `${100 + i}, College Road, Trivandrum, Kerala`,
        dateOfBirth: new Date(2002, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        bloodGroup: bloodGroups[i], admissionDate: new Date(batchIdx === 0 ? 2021 : 2022, 7, 1),
      },
    });
    students.push(s);
  }

  // ─── Parents (2) ───
  console.log('Creating parent users...');
  for (const p of [{ email: 'parent@etlab.edu', name: 'Thomas Kurian', si: 0 }, { email: 'parent2@etlab.edu', name: 'Suresh Menon', si: 3 }]) {
    const u = await prisma.user.create({ data: { email: p.email, name: p.name, password: parentPassword, role: 'PARENT' } });
    await prisma.parent.create({ data: { userId: u.id, studentId: students[p.si].id } });
  }

  // ─── Courses ───
  console.log('Creating courses...');
  const sem5CoursesData = [
    { code: 'CS301', name: 'Theory of Computation', departmentId: cseDept.id },
    { code: 'CS303', name: 'System Software', departmentId: cseDept.id },
    { code: 'CS305', name: 'Microprocessors and Microcontrollers', departmentId: cseDept.id },
    { code: 'CS307', name: 'Data Communication', departmentId: cseDept.id },
    { code: 'CS309', name: 'Graph Theory', departmentId: cseDept.id },
  ];
  const sem3CoursesData = [
    { code: 'CS201', name: 'Data Structures', departmentId: cseDept.id },
    { code: 'CS203', name: 'Database Management Systems', departmentId: cseDept.id },
    { code: 'CS205', name: 'Discrete Mathematics', departmentId: cseDept.id },
    { code: 'CS207', name: 'Digital Logic Design', departmentId: cseDept.id },
    { code: 'CS209', name: 'Object Oriented Programming', departmentId: cseDept.id },
  ];
  // ECE sample load for the third faculty account. This also prevents the
  // faculty dashboard from appearing empty for faculty3@etlab.edu.
  const eceCoursesData = [
    { code: 'EC301', name: 'Analog and Digital Communication', departmentId: eceDept.id },
    { code: 'EC303', name: 'Digital Signal Processing', departmentId: eceDept.id },
    { code: 'EC305', name: 'Microcontrollers and Embedded Systems', departmentId: eceDept.id },
  ];
  const allCourses = [];
  for (const c of [...sem5CoursesData, ...sem3CoursesData, ...eceCoursesData]) {
    allCourses.push(await prisma.course.create({ data: c }));
  }
  const sem5 = allCourses.slice(0, 5);
  const sem3 = allCourses.slice(5, 10);
  const eceCourses = allCourses.slice(10, 13);

  // ─── Attendance ───
  console.log('Seeding attendance logs...');
  const presentBias = ['PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'ABSENT'];
  const dates = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    if (d.getDay() !== 0 && d.getDay() !== 6) dates.push(d);
  }
  const workingDates = dates.slice(0, 25);

  for (const student of students) {
    const courses = student.semester === 5 ? sem5 : [...sem3, ...eceCourses];
    for (const course of courses) {
      for (const date of workingDates) {
        await prisma.attendance.create({ data: { studentId: student.id, courseId: course.id, date, status: presentBias[Math.floor(Math.random() * presentBias.length)], slot: `Hour ${1 + Math.floor(Math.random() * 6)}` } });
      }
    }
  }

  // ─── Internal Marks ───
  console.log('Seeding internal marks...');
  for (const student of students) {
    const courses = student.semester === 5 ? sem5 : [...sem3, ...eceCourses];
    for (const course of courses) {
      await prisma.internalMark.create({ data: { studentId: student.id, courseId: course.id, examName: 'Series 1', marksObtained: Math.round((25 + Math.random() * 24) * 10) / 10, maxMarks: 50 } });
      await prisma.internalMark.create({ data: { studentId: student.id, courseId: course.id, examName: 'Series 2', marksObtained: Math.round((28 + Math.random() * 21) * 10) / 10, maxMarks: 50 } });
      await prisma.internalMark.create({ data: { studentId: student.id, courseId: course.id, examName: 'Assignment 1', marksObtained: Math.round((5 + Math.random() * 5) * 10) / 10, maxMarks: 10 } });
    }
  }

  // ─── Timetable ───
  console.log('Seeding timetables...');
  for (let day = 1; day <= 5; day++) {
    for (let slot = 1; slot <= 6; slot++) {
      await prisma.timetable.create({ data: { batchId: cseBatch2021.id, dayOfWeek: day, slot, courseId: sem5[(day + slot) % sem5.length].id, facultyId: faculties[0].id } });
      await prisma.timetable.create({ data: { batchId: cseBatch2022.id, dayOfWeek: day, slot, courseId: sem3[(day + slot) % sem3.length].id, facultyId: faculties[1].id } });
      if (day <= 3) {
        await prisma.timetable.create({ data: { batchId: cseBatch2022.id, dayOfWeek: day, slot, courseId: eceCourses[(day + slot) % eceCourses.length].id, facultyId: faculties[2].id } });
      }
    }
  }

  // ═══════════════════════════════════════
  //  PHASE 4 SEED DATA
  // ═══════════════════════════════════════

  // ─── Study Materials ───
  console.log('Seeding study materials...');
  const materialData = [
    { courseIdx: 0, title: 'Unit 1 - Finite Automata Notes', description: 'Complete notes for DFA, NFA, and Minimization', fileType: 'pdf' },
    { courseIdx: 0, title: 'Unit 2 - Context Free Grammars', description: 'CFG, PDA, and Pushdown Automata explained', fileType: 'pdf' },
    { courseIdx: 1, title: 'Assembler & Loader Presentation', description: 'PPT covering assembler passes, linking, and loading', fileType: 'ppt' },
    { courseIdx: 1, title: 'System Software Lab Manual', description: 'Lab programs for Lex and Yacc', fileType: 'pdf' },
    { courseIdx: 2, title: '8086 Microprocessor Guide', description: 'Architecture and instruction set reference', fileType: 'pdf' },
    { courseIdx: 5, title: 'Data Structures Complete Notes', description: 'All units — arrays, linked lists, trees, graphs', fileType: 'pdf' },
    { courseIdx: 5, title: 'DSA Lab Programs', description: 'C programs for all major data structures', fileType: 'pdf' },
    { courseIdx: 6, title: 'DBMS Unit 1-3 Notes', description: 'ER Model, Normalization, SQL queries', fileType: 'pdf' },
    { courseIdx: 7, title: 'Discrete Maths Formula Sheet', description: 'Quick reference for all formulas', fileType: 'pdf' },
    { courseIdx: 8, title: 'Digital Logic Lab Viva Questions', description: 'Common viva questions for DLD lab', fileType: 'doc' },
  ];

  for (const m of materialData) {
    const course = allCourses[m.courseIdx];
    await prisma.studyMaterial.create({
      data: {
        courseId: course.id, title: m.title, description: m.description,
        fileUrl: `/materials/${m.title.toLowerCase().replace(/\s+/g, '-')}.pdf`,
        fileType: m.fileType, uploadedBy: faculties[0].userId,
      },
    });
  }

  // ─── Fees and payments ───
  console.log('Seeding fee structures and payments...');
  const tuitionFee = await prisma.feeStructure.create({ data: { name: 'B.Tech S5 Tuition Fee', amount: 50000, semester: 5, departmentId: cseDept.id, dueDate: new Date('2026-09-15'), description: 'Semester tuition fee for CSE students' } });
  const examFee = await prisma.feeStructure.create({ data: { name: 'S5 Examination Fee', amount: 2500, semester: 5, departmentId: cseDept.id, dueDate: new Date('2026-10-01'), description: 'University examination registration fee' } });
  const hostelFee = await prisma.feeStructure.create({ data: { name: 'Hostel Fee', amount: 35000, semester: 5, dueDate: new Date('2026-08-31'), description: 'Hostel accommodation fee' } });
  for (const student of students.slice(0, 10)) {
    await prisma.feePayment.create({ data: { studentId: student.id, structureId: tuitionFee.id, amountPaid: 50000, paymentMode: 'Online', transactionId: `TXN-TUITION-${student.rollNumber}` } });
    if (student.id % 2 === 0) await prisma.feePayment.create({ data: { studentId: student.id, structureId: hostelFee.id, amountPaid: 35000, paymentMode: 'Bank Transfer', transactionId: `TXN-HOSTEL-${student.rollNumber}` } });
  }
  // Keep an unpaid fee structure visible in student and admin screens.
  void examFee;

  // ─── Exams and results ───
  console.log('Seeding examinations and results...');
  const exams = [];
  for (const [index, course] of sem5.entries()) {
    exams.push(await prisma.exam.create({ data: { name: `S5 End Semester Examination - ${course.code}`, courseId: course.id, semester: 5, examDate: new Date(2026, 10, 10 + index), startTime: '09:30', endTime: '12:30', venue: `Hall ${101 + index}`, maxMarks: 100, passingMarks: 40 } }));
  }
  for (const student of students.slice(0, 10)) {
    for (const [index, exam] of exams.entries()) {
      const marks = 56 + ((student.id * 7 + index * 5) % 36);
      await prisma.examResult.create({ data: { studentId: student.id, examId: exam.id, marksObtained: marks, grade: marks >= 85 ? 'A+' : marks >= 75 ? 'A' : marks >= 65 ? 'B+' : 'B', passStatus: 'PASS' } });
    }
  }

  // ─── Notices and leave requests ───
  console.log('Seeding notices and leave requests...');
  await prisma.notice.createMany({ data: [
    { title: 'Internal Assessment Schedule Published', content: 'Series Test 1 timetable for S3 and S5 is available in the portal. Students should confirm their course schedule.', priority: 'HIGH', targetRole: 'STUDENT', postedBy: admin.id },
    { title: 'Faculty Meeting - Academic Review', content: 'All faculty members are requested to attend the academic review meeting on Friday at 3:00 PM.', priority: 'NORMAL', targetRole: 'FACULTY', postedBy: admin.id },
    { title: 'Fee Payment Reminder', content: 'Students with outstanding examination fees should complete payment before the published due date.', priority: 'URGENT', targetRole: 'ALL', postedBy: admin.id },
    { title: 'Parent-Teacher Meeting', content: 'Parent-teacher meeting for S5 CSE is scheduled for the second Saturday of this month.', priority: 'NORMAL', targetRole: 'PARENT', postedBy: admin.id },
  ] });
  await prisma.leaveRequest.create({ data: { studentId: students[0].id, fromDate: new Date('2026-08-28'), toDate: new Date('2026-08-29'), reason: 'Medical consultation', type: 'MEDICAL', status: 'APPROVED', remarks: 'Medical certificate verified.', approvedBy: admin.id } });
  await prisma.leaveRequest.create({ data: { studentId: students[3].id, fromDate: new Date('2026-09-02'), toDate: new Date('2026-09-02'), reason: 'Inter-college sports event', type: 'ON_DUTY', status: 'PENDING' } });

  // ─── Course Registrations ───
  console.log('Seeding course registrations...');
  for (const student of students) {
    const courses = student.semester === 5 ? sem5 : [...sem3, ...eceCourses];
    for (const course of courses) {
      await prisma.courseRegistration.create({
        data: { studentId: student.id, courseId: course.id, semester: student.semester, status: 'REGISTERED' },
      });
    }
  }

  // ─── Grievances ───
  console.log('Seeding grievances...');
  const grievanceData = [
    { studentIdx: 0, subject: 'Unable to access lab computers', description: '3 computers in Lab 201 are not turning on since Monday. This is affecting our lab sessions.', category: 'Infrastructure', status: 'PENDING', priority: 'HIGH' },
    { studentIdx: 1, subject: 'Request for library book extension', description: 'I need a 2-week extension for "Operating Systems" by Galvin. Return date is Aug 25.', category: 'Academic', status: 'IN_PROGRESS', priority: 'MEDIUM', response: 'Forwarded to librarian for approval.' },
    { studentIdx: 2, subject: 'Bus route change request', description: 'Many students from Kazhakootam need a bus at 7:30 AM. Current 7:00 AM bus is too early.', category: 'Transport', status: 'RESOLVED', priority: 'LOW', response: 'New bus timing of 7:30 AM has been approved starting next month.' },
    { studentIdx: 4, subject: 'Hostel WiFi not working', description: 'WiFi in Block B has been down for 3 days. Affecting online study and assignments.', category: 'Hostel', status: 'PENDING', priority: 'URGENT' },
    { studentIdx: 6, subject: 'Assignment deadline extension', description: 'Requesting 3-day extension for CS303 assignment due to illness.', category: 'Academic', status: 'RESOLVED', priority: 'MEDIUM', response: 'Extension granted. New deadline: Aug 28.' },
  ];

  for (const g of grievanceData) {
    await prisma.grievance.create({
      data: {
        studentId: students[g.studentIdx].id, subject: g.subject, description: g.description,
        category: g.category, status: g.status, priority: g.priority,
        response: g.response || null,
      },
    });
  }

  // ─── Certificate Requests ───
  console.log('Seeding certificate requests...');
  await prisma.certificateRequest.create({ data: { studentId: students[0].id, certificateType: 'Bonafide', purpose: 'Bank account opening', copies: 2, status: 'APPROVED' } });
  await prisma.certificateRequest.create({ data: { studentId: students[1].id, certificateType: 'CourseCompletion', purpose: 'Job application', copies: 3, status: 'PENDING' } });
  await prisma.certificateRequest.create({ data: { studentId: students[2].id, certificateType: 'Transfer', purpose: 'Higher studies admission', copies: 5, status: 'READY', remarks: 'TC is ready for collection at office' } });
  await prisma.certificateRequest.create({ data: { studentId: students[0].id, certificateType: 'Character', purpose: 'Scholarship application', copies: 1, status: 'PENDING' } });

  console.log('Database seeding completed successfully!');
  console.log('Demo credentials:');
  console.log('  Admin:    admin@etlab.edu / admin123');
  console.log('  Faculty:  faculty@etlab.edu / faculty123');
  console.log('  Student:  alex.thomas@etlab.edu / student123');
  console.log('  Parent:   parent@etlab.edu / parent123');
}

main()
  .catch((e) => { console.error('Database seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
