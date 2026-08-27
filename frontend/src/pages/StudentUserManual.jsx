import { useState } from 'react';
import {
  Paper, Text, Title, Group, Stack, Box, Accordion, Badge, TextInput, SimpleGrid, Button
} from '@mantine/core';
import {
  IconHelp, IconSearch, IconBook, IconUser, IconClipboardCheck, IconCalendar,
  IconAward, IconFileText, IconSettings, IconChevronRight, IconVideo,
  IconMessageCircle, IconDownload, IconSchool
} from '@tabler/icons-react';

const FAQ_SECTIONS = [
  {
    title: 'Getting Started',
    icon: IconSchool,
    color: '#3c8dbc',
    items: [
      { q: 'How do I log in to ETLab?', a: 'Use your college roll number as username and the password provided by the admin. You can change your password from the Change Password page after first login.' },
      { q: 'How do I reset my password?', a: 'Go to Change Password from the user menu (top-right). Enter your current password and the new password. Password must be at least 8 characters with uppercase, number, and special character.' },
      { q: 'What browsers are supported?', a: 'ETLab works best on Chrome, Firefox, and Edge (latest versions). Safari is also supported. Internet Explorer is not supported.' },
      { q: 'How do I navigate the dashboard?', a: 'The dashboard shows all available features as shortcut icons. Click any icon to go to that feature. The sidebar on the left provides quick navigation to all modules.' },
    ]
  },
  {
    title: 'Profile & Account',
    icon: IconUser,
    color: '#00a65a',
    items: [
      { q: 'How do I view my profile?', a: 'Click "My Profile" in the sidebar or dashboard shortcut. Your profile shows personal details, department info, and academic history.' },
      { q: 'How do I update my profile photo?', a: 'Go to My Profile → Edit Profile → Upload Photo. Supported formats: JPG, PNG. Maximum size: 2MB.' },
      { q: 'How do I change my contact details?', a: 'Go to My Profile → Edit Profile. You can update your phone number, email, and address. Changes may require admin approval.' },
    ]
  },
  {
    title: 'Attendance',
    icon: IconClipboardCheck,
    color: '#f39c12',
    items: [
      { q: 'How do I view my attendance?', a: 'Go to Attendance from the sidebar. You can see course-wise attendance with percentage, present/absent counts, and detailed date-wise records.' },
      { q: 'How do I request attendance correction?', a: 'Go to Attendance → click "Send Request" button. Select the course, date, and provide a reason. Your request will be reviewed by the faculty.' },
      { q: 'What is the minimum attendance required?', a: 'Generally 75% attendance is required. Some courses may require 80%. Check your college policy for specific requirements.' },
      { q: 'Can I view attendance by date range?', a: 'Yes, use the date filters at the top of the attendance page to select a specific date range and view attendance for that period.' },
    ]
  },
  {
    title: 'Exams & Results',
    icon: IconAward,
    color: '#605ca8',
    items: [
      { q: 'How do I view my exam results?', a: 'Go to Results from the sidebar. You can see internal assessment marks, series exam results, and end semester results.' },
      { q: 'How do I view the exam schedule?', a: 'Go to Exam Schedule from the dashboard. It shows upcoming exams with date, time, and venue details.' },
      { q: 'How do I take online exams?', a: 'Go to Exam/Quiz from the dashboard. Click on the available exam. Read instructions carefully before starting. Timer will start once you begin.' },
      { q: 'How are internal assessment marks calculated?', a: 'Internal marks include series tests, assignments, attendance, and practical exams. Each component has specific weightage as per the curriculum.' },
    ]
  },
  {
    title: 'Assignments & Homework',
    icon: IconFileText,
    color: '#00c0ef',
    items: [
      { q: 'How do I submit assignments?', a: 'Go to Assignments → click on the assignment → upload your file and submit. You can also view submission status and grades.' },
      { q: 'Can I submit assignments after the deadline?', a: 'Late submissions may be accepted based on college policy. Contact your faculty for extensions before the deadline.' },
      { q: 'How do I view homework?', a: 'Go to Homeworks from the dashboard. It shows pending, completed, and overdue homework with due dates and priority.' },
    ]
  },
  {
    title: 'Timetable',
    icon: IconCalendar,
    color: '#d9534f',
    items: [
      { q: 'How do I view my timetable?', a: 'Go to TimeTable from the sidebar for a quick view, or Full Timetable for the complete weekly schedule with all periods.' },
      { q: 'How do I handle timetable clashes?', a: 'If you notice a clash, contact the exam cell or department office. ETLab automatically checks for conflicts during registration.' },
    ]
  },
  {
    title: 'Messages & Communication',
    icon: IconMessageCircle,
    color: '#605ca8',
    items: [
      { q: 'How do I send messages to faculty?', a: 'Go to Messages → Compose. Enter the recipient name/email, subject, and message. Click Send.' },
      { q: 'How do I check my messages?', a: 'Click the message icon in the header or go to Messages from the sidebar. Unread messages are highlighted.' },
      { q: 'How do I reply to a message?', a: 'Click on the message to view it, then use the Reply button at the bottom to compose your reply.' },
    ]
  },
  {
    title: 'Downloads & Materials',
    icon: IconDownload,
    color: '#3c8dbc',
    items: [
      { q: 'How do I download study materials?', a: 'Go to Study Materials or Downloads from the sidebar. Browse by course and click the download button next to the file.' },
      { q: 'How do I access video lectures?', a: 'Go to Video Lectures from the dashboard. Browse recorded lectures by course and click Watch to view.' },
      { q: 'What file formats are supported for download?', a: 'Most materials are available as PDF, DOC, or PPT. Video lectures are streaming-only and cannot be downloaded.' },
    ]
  },
  {
    title: 'Grievance & Support',
    icon: IconSettings,
    color: '#f39c12',
    items: [
      { q: 'How do I file a grievance?', a: 'Go to Grievance from the sidebar. Click "New Grievance", select category, describe your issue, and submit. You can track the status.' },
      { q: 'How do I request leave?', a: 'Go to Leave Request from the sidebar. Fill in the leave type, dates, and reason. Your request will be sent to the class advisor for approval.' },
      { q: 'How do I request a gate pass?', a: 'Go to Gate Pass from the dashboard. Fill in the pass type, reason, timing, and guardian details. Submit for approval.' },
    ]
  },
];

const QUICK_LINKS = [
  { label: 'Dashboard', to: '/student/dashboard', icon: IconSchool, color: '#3c8dbc' },
  { label: 'Attendance', to: '/student/attendance', icon: IconClipboardCheck, color: '#f39c12' },
  { label: 'Results', to: '/student/exams', icon: IconAward, color: '#00a65a' },
  { label: 'Timetable', to: '/student/timetable', icon: IconCalendar, color: '#605ca8' },
  { label: 'Assignments', to: '/student/assignments', icon: IconFileText, color: '#00c0ef' },
  { label: 'Messages', to: '/student/messages', icon: IconMessageCircle, color: '#d9534f' },
  { label: 'Materials', to: '/student/materials', icon: IconDownload, color: '#3c8dbc' },
  { label: 'Grievance', to: '/student/grievance', icon: IconSettings, color: '#f39c12' },
];

export default function StudentUserManual() {
  const [search, setSearch] = useState('');

  const filteredSections = FAQ_SECTIONS.map(section => ({
    ...section,
    items: section.items.filter(item =>
      item.q.toLowerCase().includes(search.toLowerCase()) ||
      item.a.toLowerCase().includes(search.toLowerCase())
    )
  })).filter(section => section.items.length > 0);

  const totalFAQs = FAQ_SECTIONS.reduce((s, sec) => s + sec.items.length, 0);

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconHelp size={28} color="white" />
          <div>
            <Title order={3} color="white">User Manual</Title>
            <Text size="sm" color="white" opacity={0.8}>Complete guide to using ETLab ERP System</Text>
          </div>
        </Group>
      </Paper>

      {/* System Info */}
      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Group><IconBook size={20} color="#3c8dbc" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Total FAQs</Text>
          <Text fw={700} size="xl">{totalFAQs}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconHelp size={20} color="#00a65a" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Sections</Text>
          <Text fw={700} size="xl">{FAQ_SECTIONS.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconVideo size={20} color="#605ca8" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Version</Text>
          <Text fw={700} size="xl">v1.0</Text>
        </Paper>
      </SimpleGrid>

      {/* Search */}
      <TextInput
        placeholder="Search FAQs..."
        icon={<IconSearch size={16} />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ maxWidth: 400 }}
        radius={0}
      />

      {/* Quick Links */}
      <Paper withBorder radius={0} p="md">
        <Text fw={700} size="sm" mb={8}>Quick Links</Text>
        <SimpleGrid cols={4}>
          {QUICK_LINKS.map(link => {
            const Icon = link.icon;
            return (
              <Button
                key={link.label}
                variant="light"
                color="blue"
                leftSection={<Icon size={14} color={link.color} />}
                component="a"
                href={link.to}
                radius={0}
                size="sm"
              >
                {link.label}
              </Button>
            );
          })}
        </SimpleGrid>
      </Paper>

      {/* FAQ Sections */}
      {filteredSections.map((section, i) => {
        const SectionIcon = section.icon;
        return (
          <Paper key={i} withBorder radius={0}>
            <Box p="sm" style={{ backgroundColor: section.color }}>
              <Group spacing="sm">
                <SectionIcon size={18} color="white" />
                <Text color="white" fw={700} size="sm">{section.title}</Text>
                <Badge size="xs" variant="filled" color="white" style={{ color: section.color }}>
                  {section.items.length}
                </Badge>
              </Group>
            </Box>
            <Accordion variant="separated" radius={0}>
              {section.items.map((item, j) => (
                <Accordion.Item key={j} value={`${i}-${j}`} style={{ border: '1px solid #eee' }}>
                  <Accordion.Control>
                    <Text fw={600} size="sm">{item.q}</Text>
                  </Accordion.Control>
                  <Accordion.Panel>
                    <Text size="sm" color="dimmed" lh={1.6}>{item.a}</Text>
                  </Accordion.Panel>
                </Accordion.Item>
              ))}
            </Accordion>
          </Paper>
        );
      })}

      {filteredSections.length === 0 && (
        <Paper p="xl" withBorder radius={0} ta="center">
          <Text color="dimmed">No FAQs match your search. Try different keywords.</Text>
        </Paper>
      )}

      {/* Footer */}
      <Paper p="md" radius={0} withBorder style={{ backgroundColor: '#f8f9fa' }}>
        <Text size="xs" color="dimmed" ta="center">
          ETLab ERP v1.0 — For technical support, contact the college IT department or email support@etlab.edu
        </Text>
      </Paper>
    </Stack>
  );
}
