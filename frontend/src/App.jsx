import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Box, Loader } from '@mantine/core';

// Core pages (loaded eagerly for fast initial render)
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ParentDashboard from './pages/ParentDashboard';
import ParentAttendance from './pages/ParentAttendance';
import ParentMarks from './pages/ParentMarks';
import ParentTimetable from './pages/ParentTimetable';

// Lazy-loaded pages (code-split per route)
const StudentProfile = lazy(() => import('./pages/StudentProfile'));
const StudentExams = lazy(() => import('./pages/StudentExams'));
const StudentLeave = lazy(() => import('./pages/StudentLeave'));
const StudentAttendance = lazy(() => import('./pages/StudentAttendance'));
const StudentAssignments = lazy(() => import('./pages/StudentAssignments'));
const StudentTimetable = lazy(() => import('./pages/StudentTimetable'));
const StudentCirculars = lazy(() => import('./pages/StudentCirculars'));
const StudentPlacements = lazy(() => import('./pages/StudentPlacements'));
const StudentFees = lazy(() => import('./pages/StudentFees'));
const StudentClubs = lazy(() => import('./pages/StudentClubs'));
const StudentCalendar = lazy(() => import('./pages/StudentCalendar'));
const StudentProjects = lazy(() => import('./pages/StudentProjects'));
const StudentDownloads = lazy(() => import('./pages/StudentDownloads'));
const StudentOutcomes = lazy(() => import('./pages/StudentOutcomes'));
const StudentSurvey = lazy(() => import('./pages/StudentSurvey'));
const StudentLive = lazy(() => import('./pages/StudentLive'));
const StudentGatePass = lazy(() => import('./pages/StudentGatePass'));
const StudentHomework = lazy(() => import('./pages/StudentHomework'));
const StudentLaboratory = lazy(() => import('./pages/StudentLaboratory'));
const StudentModuleTest = lazy(() => import('./pages/StudentModuleTest'));
const StudentOnlineClass = lazy(() => import('./pages/StudentOnlineClass'));
const StudentQuestionBank = lazy(() => import('./pages/StudentQuestionBank'));
const StudentRemarks = lazy(() => import('./pages/StudentRemarks'));
const StudentSemesterRegistration = lazy(() => import('./pages/StudentSemesterRegistration'));
const StudentSubjects = lazy(() => import('./pages/StudentSubjects'));
const StudentFullTimetable = lazy(() => import('./pages/StudentFullTimetable'));
const StudentTransport = lazy(() => import('./pages/StudentTransport'));
const StudentWeeklyTest = lazy(() => import('./pages/StudentWeeklyTest'));
const StudentVideoLectures = lazy(() => import('./pages/StudentVideoLectures'));
const StudentTutorials = lazy(() => import('./pages/StudentTutorials'));
const StudentMessages = lazy(() => import('./pages/StudentMessages'));
const StudentChangePassword = lazy(() => import('./pages/StudentChangePassword'));
const StudentUserManual = lazy(() => import('./pages/StudentUserManual'));
const KTUAnnouncements = lazy(() => import('./pages/KTUAnnouncements'));
const StudentCourseRegistration = lazy(() => import('./pages/StudentCourseRegistration'));
const StudentCertificates = lazy(() => import('./pages/StudentCertificates'));
const StudentGrievance = lazy(() => import('./pages/StudentGrievance'));
const StudentMaterials = lazy(() => import('./pages/StudentMaterials'));
const FacultyAttendance = lazy(() => import('./pages/FacultyAttendance'));
const FacultyMarks = lazy(() => import('./pages/FacultyMarks'));
const FacultyTimetable = lazy(() => import('./pages/FacultyTimetable'));
const FacultyCourseDiary = lazy(() => import('./pages/FacultyCourseDiary'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const AdminDepartments = lazy(() => import('./pages/AdminDepartments'));
const AdminBatches = lazy(() => import('./pages/AdminBatches'));
const AdminCourses = lazy(() => import('./pages/AdminCourses'));
const AdminStudents = lazy(() => import('./pages/AdminStudents'));
const AdminFees = lazy(() => import('./pages/AdminFees'));
const AdminExams = lazy(() => import('./pages/AdminExams'));
const AdminNotices = lazy(() => import('./pages/AdminNotices'));
import { ThemeProvider } from './components/ThemeSwitcher';
import Layout from './components/Layout';
import { getAuthToken, getCurrentUser } from './utils/auth';

// Loading fallback for lazy-loaded routes
function PageLoader() {
  return (
    <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <Loader size="md" color="blue" />
    </Box>
  );
}

// Guard for routes requiring active authentication token
const ProtectedRoute = ({ children }) => {
  const token = getAuthToken();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
};

// Guard for student-only routes
const StudentRoute = ({ children }) => {
  const user = getCurrentUser();
  if (!user || user.role !== 'STUDENT') {
    return <Navigate to="/login" replace />;
  }
  return <ProtectedRoute>{children}</ProtectedRoute>;
};

// Guard for faculty-only routes
const FacultyRoute = ({ children }) => {
  const user = getCurrentUser();
  if (!user || user.role !== 'FACULTY') {
    return <Navigate to="/login" replace />;
  }
  return <ProtectedRoute>{children}</ProtectedRoute>;
};

// Guard for parent-only routes
const ParentRoute = ({ children }) => {
  const user = getCurrentUser();
  if (!user || user.role !== 'PARENT') {
    return <Navigate to="/login" replace />;
  }
  return <ProtectedRoute>{children}</ProtectedRoute>;
};

// Guard for admin-only routes
const AdminRoute = ({ children }) => {
  const user = getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }
  return <ProtectedRoute>{children}</ProtectedRoute>;
};

function App() {
  return (
    <ThemeProvider>
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Student Routes */}
        <Route
          path="/student/dashboard"
          element={
            <StudentRoute>
              <StudentDashboard />
            </StudentRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <StudentRoute>
              <StudentProfile />
            </StudentRoute>
          }
        />
        <Route
          path="/student/registration"
          element={
            <StudentRoute>
              <StudentCourseRegistration />
            </StudentRoute>
          }
        />
        <Route
          path="/student/certificates"
          element={
            <StudentRoute>
              <StudentCertificates />
            </StudentRoute>
          }
        />
        <Route
          path="/student/grievance"
          element={
            <StudentRoute>
              <StudentGrievance />
            </StudentRoute>
          }
        />
        <Route
          path="/student/materials"
          element={
            <StudentRoute>
              <StudentMaterials />
            </StudentRoute>
          }
        />

        <Route path="/student/exams" element={<StudentRoute><StudentExams /></StudentRoute>} />
        <Route path="/student/leave" element={<StudentRoute><StudentLeave /></StudentRoute>} />
        <Route path="/student/attendance" element={<StudentRoute><StudentAttendance /></StudentRoute>} />
        <Route path="/student/assignments" element={<StudentRoute><StudentAssignments /></StudentRoute>} />
        <Route path="/student/timetable" element={<StudentRoute><StudentTimetable /></StudentRoute>} />
        <Route path="/student/circulars" element={<StudentRoute><StudentCirculars /></StudentRoute>} />
        <Route path="/student/placements" element={<StudentRoute><StudentPlacements /></StudentRoute>} />
        <Route path="/student/fees" element={<StudentRoute><StudentFees /></StudentRoute>} />
        <Route path="/student/college-clubs" element={<StudentRoute><StudentClubs /></StudentRoute>} />
        <Route path="/student/college-calendar" element={<StudentRoute><StudentCalendar /></StudentRoute>} />
        <Route path="/student/my-projects" element={<StudentRoute><StudentProjects /></StudentRoute>} />
        <Route path="/student/downloads" element={<StudentRoute><StudentDownloads /></StudentRoute>} />
        <Route path="/student/program-outcomes" element={<StudentRoute><StudentOutcomes /></StudentRoute>} />
        <Route path="/student/survey" element={<StudentRoute><StudentSurvey /></StudentRoute>} />
        <Route path="/student/live" element={<StudentRoute><StudentLive /></StudentRoute>} />
        <Route path="/student/vision" element={<StudentRoute><StudentOutcomes /></StudentRoute>} />
        <Route path="/student/mission" element={<StudentRoute><StudentOutcomes /></StudentRoute>} />
        <Route path="/student/gate-pass" element={<StudentRoute><StudentGatePass /></StudentRoute>} />
        <Route path="/student/homework" element={<StudentRoute><StudentHomework /></StudentRoute>} />
        <Route path="/student/laboratory" element={<StudentRoute><StudentLaboratory /></StudentRoute>} />
        <Route path="/student/module-test" element={<StudentRoute><StudentModuleTest /></StudentRoute>} />
        <Route path="/student/online-class" element={<StudentRoute><StudentOnlineClass /></StudentRoute>} />
        <Route path="/student/question-bank" element={<StudentRoute><StudentQuestionBank /></StudentRoute>} />
        <Route path="/student/remarks" element={<StudentRoute><StudentRemarks /></StudentRoute>} />
        <Route path="/student/semester-registration" element={<StudentRoute><StudentSemesterRegistration /></StudentRoute>} />
        <Route path="/student/subjects" element={<StudentRoute><StudentSubjects /></StudentRoute>} />
        <Route path="/student/full-timetable" element={<StudentRoute><StudentFullTimetable /></StudentRoute>} />
        <Route path="/student/transport" element={<StudentRoute><StudentTransport /></StudentRoute>} />
        <Route path="/student/weekly-test" element={<StudentRoute><StudentWeeklyTest /></StudentRoute>} />
        <Route path="/student/video-lectures" element={<StudentRoute><StudentVideoLectures /></StudentRoute>} />
        <Route path="/student/tutorials" element={<StudentRoute><StudentTutorials /></StudentRoute>} />
        <Route path="/student/messages" element={<StudentRoute><StudentMessages /></StudentRoute>} />
        <Route path="/student/change-password" element={<StudentRoute><StudentChangePassword /></StudentRoute>} />
        <Route path="/student/user-manual" element={<StudentRoute><StudentUserManual /></StudentRoute>} />
        <Route path="/student/ktu-announcements" element={<StudentRoute><KTUAnnouncements /></StudentRoute>} />

        {/* Faculty Routes */}
        <Route
          path="/faculty/dashboard"
          element={
            <FacultyRoute>
              <FacultyDashboard />
            </FacultyRoute>
          }
        />
        <Route
          path="/faculty/attendance"
          element={
            <FacultyRoute>
              <FacultyAttendance />
            </FacultyRoute>
          }
        />
        <Route
          path="/faculty/marks"
          element={
            <FacultyRoute>
              <FacultyMarks />
            </FacultyRoute>
          }
        />
        <Route
          path="/faculty/timetable"
          element={
            <FacultyRoute>
              <FacultyTimetable />
            </FacultyRoute>
          }
        />
        <Route
          path="/faculty/course-diary"
          element={
            <FacultyRoute>
              <FacultyCourseDiary />
            </FacultyRoute>
          }
        />

        {/* Parent Routes */}
        <Route path="/parent/dashboard" element={<ParentRoute><ParentDashboard /></ParentRoute>} />
        <Route path="/parent/attendance" element={<ParentRoute><ParentAttendance /></ParentRoute>} />
        <Route path="/parent/marks" element={<ParentRoute><ParentMarks /></ParentRoute>} />
        <Route path="/parent/timetable" element={<ParentRoute><ParentTimetable /></ParentRoute>} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
        <Route path="/admin/departments" element={<AdminRoute><AdminDepartments /></AdminRoute>} />
        <Route path="/admin/batches" element={<AdminRoute><AdminBatches /></AdminRoute>} />
        <Route path="/admin/courses" element={<AdminRoute><AdminCourses /></AdminRoute>} />
        <Route path="/admin/students" element={<AdminRoute><AdminStudents /></AdminRoute>} />
        <Route path="/admin/fees" element={<AdminRoute><AdminFees /></AdminRoute>} />
        <Route path="/admin/exams" element={<AdminRoute><AdminExams /></AdminRoute>} />
        <Route path="/admin/notices" element={<AdminRoute><AdminNotices /></AdminRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
    </Router>
    </ThemeProvider>
  );
}

export default App;
