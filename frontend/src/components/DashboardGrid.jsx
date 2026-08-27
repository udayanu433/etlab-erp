import { Link } from 'react-router-dom';
import { SimpleGrid, Box, Text } from '@mantine/core';
import {
  IconUser, IconChartBar, IconTrophy, IconActivity,
  IconClipboardList, IconCheckbox, IconInfoCircle,
  IconCertificate, IconBook, IconCalendarEvent, IconNews,
  IconUsers, IconBulb, IconRocket, IconDownload,
  IconCalendarStats, IconSchool, IconFileText, IconMessageCircle,
  IconWallet, IconLivePhoto, IconFilePencil, IconTarget,
  IconWorld, IconSpeakerphone, IconClipboardData, IconRoute,
  IconBook2, IconList, IconEditCircle, IconSettings,
  IconVideo, IconClock, IconSchool as IconTeacher
} from '@tabler/icons-react';

const SHORTCUTS = [
  { label: 'My Profile', to: '/student/profile', icon: IconUser, color: '#3c8dbc' },
  { label: 'Academic Analysis', to: '/student/exams', icon: IconChartBar, color: '#605ca8' },
  { label: 'Results', to: '/student/exams', icon: IconTrophy, color: '#00a65a' },
  { label: 'Activity', to: '/student/leave', icon: IconActivity, color: '#f39c12' },
  { label: 'Assignments', to: '/student/assignments', icon: IconClipboardList, color: '#00c0ef' },
  { label: 'Attendance', to: '/student/attendance', icon: IconCheckbox, color: '#d2d6de' },
  { label: 'Accounts', to: '/student/fees', icon: IconWallet, color: '#f39c12' },
  { label: 'Centralized Info', to: '/student/materials', icon: IconInfoCircle, color: '#00a65a' },
  { label: 'Certificate Request', to: '/student/certificates', icon: IconCertificate, color: '#605ca8' },
  { label: 'Challenge Courses', to: '/student/registration', icon: IconBook, color: '#3c8dbc' },
  { label: 'College Calendar', to: '/student/college-calendar', icon: IconCalendarEvent, color: '#f39c12' },
  { label: 'Circulars', to: '/student/circulars', icon: IconNews, color: '#d2d6de' },
  { label: 'My Clubs', to: '/student/college-clubs', icon: IconUsers, color: '#605ca8' },
  { label: 'Dept. Vision', to: '/student/vision', icon: IconBulb, color: '#00a65a' },
  { label: 'Dept. Mission', to: '/student/mission', icon: IconRocket, color: '#00c0ef' },
  { label: 'Downloads', to: '/student/downloads', icon: IconDownload, color: '#d2d6de' },
  { label: 'Exam Schedule', to: '/student/exams', icon: IconCalendarStats, color: '#d9534f' },
  { label: 'Exam / Quiz', to: '/student/exams', icon: IconSchool, color: '#00a65a' },
  { label: 'Grievance', to: '/student/grievance', icon: IconMessageCircle, color: '#f39c12' },
  { label: 'Gate Pass', to: '/student/gate-pass', icon: IconRoute, color: '#3c8dbc' },
  { label: 'Homeworks', to: '/student/homework', icon: IconClipboardList, color: '#d2d6de' },
  { label: 'Laboratory', to: '/student/laboratory', icon: IconSettings, color: '#00c0ef' },
  { label: 'Live', to: '/student/live', icon: IconLivePhoto, color: '#d9534f' },
  { label: 'Module Test', to: '/student/module-test', icon: IconFilePencil, color: '#f39c12' },
  { label: 'Online Video Class', to: '/student/online-class', icon: IconVideo, color: '#605ca8' },
  { label: 'Placements', to: '/student/placements', icon: IconTarget, color: '#00a65a' },
  { label: 'Program Outcomes', to: '/student/program-outcomes', icon: IconBook2, color: '#3c8dbc' },
  { label: 'Question Bank', to: '/student/question-bank', icon: IconList, color: '#d2d6de' },
  { label: 'Remarks', to: '/student/remarks', icon: IconEditCircle, color: '#00c0ef' },
  { label: 'Semester Registration', to: '/student/semester-registration', icon: IconClipboardData, color: '#00a65a' },
  { label: 'Series Exam', to: '/student/exams', icon: IconFileText, color: '#d9534f' },
  { label: 'Project', to: '/student/my-projects', icon: IconWorld, color: '#605ca8' },
  { label: 'Study Materials', to: '/student/materials', icon: IconBook, color: '#f39c12' },
  { label: 'Subjects', to: '/student/subjects', icon: IconBook2, color: '#3c8dbc' },
  { label: 'Subject Registration', to: '/student/semester-registration', icon: IconClipboardData, color: '#00c0ef' },
  { label: 'Survey', to: '/student/survey', icon: IconSpeakerphone, color: '#d2d6de' },
  { label: 'Full Timetable', to: '/student/full-timetable', icon: IconClock, color: '#00a65a' },
  { label: 'Tutorials', to: '/student/tutorials', icon: IconClipboardList, color: '#605ca8' },
  { label: 'Video Lectures', to: '/student/video-lectures', icon: IconVideo, color: '#d9534f' },
  { label: 'Weekly Test', to: '/student/weekly-test', icon: IconFilePencil, color: '#3c8dbc' },
  { label: 'Transport', to: '/student/transport', icon: IconRoute, color: '#605ca8' },
  { label: 'Messages', to: '/student/messages', icon: IconMessageCircle, color: '#00c0ef' },
  { label: 'Change Password', to: '/student/change-password', icon: IconSettings, color: '#d9534f' },
];

function ShortcutIcon({ shortcut }) {
  const Icon = shortcut.icon;

  return (
    <Box
      component={Link}
      to={shortcut.to}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 4px',
        border: '1px solid #d5d5d5',
        background: '#fafafa',
        borderRadius: 0,
        textDecoration: 'none',
        transition: 'all 0.2s',
        cursor: 'pointer',
        width: '100%',
        minHeight: '112px',
      }}
      className="dashboard-shortcut"
    >
      <Box
        style={{
          width: 52,
          height: 52,
          borderRadius: 0,
          backgroundColor: 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 6,
        }}
      >
        <Icon size={42} color={shortcut.color} stroke={1.4} />
      </Box>
      <Text
        size="xs"
        fw={500}
        ta="center"
        lh={1.2}
        style={{
          color: '#444',
          maxWidth: '100%',
          wordBreak: 'break-word',
        }}
      >
        {shortcut.label}
      </Text>
    </Box>
  );
}

export default function DashboardGrid() {
  return (
    <>
      <style>{`
        .dashboard-shortcut:hover {
          background-color: #e8f4fc !important;
          transform: translateY(-1px);
        }
      `}</style>
      <SimpleGrid
        cols={4}
        spacing="xs"
        breakpoints={[
          { maxWidth: 'lg', cols: 4 },
          { maxWidth: 'md', cols: 4 },
          { maxWidth: 'sm', cols: 3 },
        ]}
      >
        {SHORTCUTS.map((s) => (
          <ShortcutIcon key={s.label} shortcut={s} />
        ))}
      </SimpleGrid>
    </>
  );
}
