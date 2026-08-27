import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Skeleton, ActionIcon
} from '@mantine/core';
import {
  IconSchool, IconCalendar, IconAward, IconCheckbox, IconUser, IconBulb, IconRocket, IconX
} from '@tabler/icons-react';
import DashboardGrid from '../components/DashboardGrid';
import CalendarWidget from '../components/CalendarWidget';
import NoticeBoard from '../components/NoticeBoard';
import { EtlabDashboardSkeleton, EtlabSpinnerOverlay } from '../components/EtlabSpinner';

const DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

// Cookie helpers (matching etlab's cookie-based dismiss logic)
function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}

function setCookie(name, value, days = 365) {
  const d = new Date();
  d.setTime(d.getTime() + days * 86400000);
  document.cookie = `${name}=${value};expires=${d.toUTCString()};path=/`;
}

function isDismissed(type) {
  const val = getCookie(`dashboard_dismissed_${type}`);
  if (!val) return false;
  // Dismissed within last 24 hours
  const dismissedTime = parseInt(val, 10);
  const now = Math.floor(Date.now() / 1000);
  return (now - dismissedTime) < 86400;
}

function dismissNotice(type) {
  setCookie(`dashboard_dismissed_${type}`, Math.floor(Date.now() / 1000).toString());
}

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState({});

  useEffect(() => {
    apiFetch('/api/student/dashboard-data')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <EtlabDashboardSkeleton />;
  }

  if (!data) return <Text p="xl" color="red">Failed to load data</Text>;

  const attdColor = (pct) => pct >= 85 ? 'green' : pct >= 75 ? 'yellow' : 'red';

  return (
    <Stack p="xl" spacing="lg">
      {/* ─── WELCOME BANNER ─── */}
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconSchool size={28} color="white" />
          <div>
            <Title order={3} color="white">Student Dashboard</Title>
            <Text size="sm" color="white" opacity={0.8}>
              Welcome back, {data.studentDetails?.name || 'Student'} | {data.studentDetails?.departmentName || ''} | Semester {data.studentDetails?.semester || ''}
            </Text>
          </div>
        </Group>
      </Paper>

      {/* ─── DISMISSIBLE NOTIFICATION ALERTS (etlab cookie logic) ─── */}
      {!dismissed['exam_result'] && !isDismissed('exam_result') && (
        <Paper p="sm" radius={0} style={{ backgroundColor: '#d4edda', border: '1px solid #c3e6cb' }}>
          <Group position="apart">
            <Text size="sm" color="#155724">
              <strong>Note: </strong>New series exam results are published.
              <Text
                component="a"
                href="/student/exams"
                size="sm"
                color="blue"
                style={{ textDecoration: 'underline', marginLeft: 8, cursor: 'pointer' }}
              >
                View Results
              </Text>
            </Text>
            <ActionIcon
              variant="subtle"
              color="red"
              size="sm"
              onClick={() => {
                dismissNotice('exam_result');
                setDismissed(prev => ({ ...prev, exam_result: true }));
              }}
              title="Dismiss"
            >
              <IconX size={16} />
            </ActionIcon>
          </Group>
        </Paper>
      )}

      {!dismissed['fee_due'] && !isDismissed('fee_due') && (
        <Paper p="sm" radius={0} style={{ backgroundColor: '#fff3cd', border: '1px solid #ffeeba' }}>
          <Group position="apart">
            <Text size="sm" color="#856404">
              <strong>Reminder: </strong>Academic fees are due. Please check the Accounts section.
              <Text
                component="a"
                href="/student/fees"
                size="sm"
                color="blue"
                style={{ textDecoration: 'underline', marginLeft: 8, cursor: 'pointer' }}
              >
                View Accounts
              </Text>
            </Text>
            <ActionIcon
              variant="subtle"
              color="red"
              size="sm"
              onClick={() => {
                dismissNotice('fee_due');
                setDismissed(prev => ({ ...prev, fee_due: true }));
              }}
              title="Dismiss"
            >
              <IconX size={16} />
            </ActionIcon>
          </Group>
        </Paper>
      )}

      {!dismissed['assignment'] && !isDismissed('assignment') && (
        <Paper p="sm" radius={0} style={{ backgroundColor: '#d1ecf1', border: '1px solid #bee5eb' }}>
          <Group position="apart">
            <Text size="sm" color="#0c5460">
              <strong>Info: </strong>You have pending assignments. Please submit before the deadline.
              <Text
                component="a"
                href="/student/assignments"
                size="sm"
                color="blue"
                style={{ textDecoration: 'underline', marginLeft: 8, cursor: 'pointer' }}
              >
                View Assignments
              </Text>
            </Text>
            <ActionIcon
              variant="subtle"
              color="red"
              size="sm"
              onClick={() => {
                dismissNotice('assignment');
                setDismissed(prev => ({ ...prev, assignment: true }));
              }}
              title="Dismiss"
            >
              <IconX size={16} />
            </ActionIcon>
          </Group>
        </Paper>
      )}

      {/* ─── INFO CARDS ─── */}
      <SimpleGrid cols={4}>
        <Paper p="md" radius={0} withBorder>
          <Group><IconUser size={20} color="#3c8dbc" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Roll Number</Text>
          <Text fw={700} size="sm">{data.studentDetails?.rollNumber}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconCalendar size={20} color="#00a65a" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Semester</Text>
          <Text fw={700} size="sm">{data.studentDetails?.semester}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconCheckbox size={20} color="#f39c12" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Department</Text>
          <Text fw={700} size="sm">{data.studentDetails?.departmentName}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconAward size={20} color="#605ca8" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Batch</Text>
          <Text fw={700} size="sm">{data.studentDetails?.batchName}</Text>
        </Paper>
      </SimpleGrid>

      {/* ─── VISION & MISSION ─── */}
      <SimpleGrid cols={2}>
        <Paper p="md" radius={0} withBorder>
          <Group spacing="xs" mb={6}>
            <IconBulb size={18} color="#00a65a" />
            <Text fw={700} size="sm" color="#666">Vision of the College</Text>
          </Group>
          <Text size="xs" color="dimmed" lh={1.6}>
            Excellence through the wings of science and technology.
          </Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group spacing="xs" mb={6}>
            <IconRocket size={18} color="#00c0ef" />
            <Text fw={700} size="sm" color="#666">Mission of the College</Text>
          </Group>
          <Text size="xs" color="dimmed" lh={1.6}>
            To transform youth to talented engineers with creativity and integrity who can meet the technological challenges for the service of society.
          </Text>
        </Paper>
      </SimpleGrid>

      {/* ─── DASHBOARD ICON GRID (Etlab-style shortcuts) ─── */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Student Dashboard</Text>
        </Box>
        <Box p="md">
          <DashboardGrid />
        </Box>
      </Paper>

      {/* ─── MAIN CONTENT: CALENDAR + NOTICE BOARD ─── */}
      <SimpleGrid cols={2}>
        {/* Left: Attendance + Marks */}
        <Stack spacing="lg">
          {/* Attendance Table */}
          <Paper withBorder radius={0}>
            <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
              <Text color="white" fw={700} size="sm">Attendance by Course</Text>
            </Box>
            <Table striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Course</Table.Th>
                  <Table.Th ta="center">Present</Table.Th>
                  <Table.Th ta="center">Total</Table.Th>
                  <Table.Th ta="center">%</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.attendance?.map(a => (
                  <Table.Tr key={a.courseId}>
                    <Table.Td>
                      <Text fw={700} size="sm" color="blue">{a.courseCode}</Text>
                      <Text size="xs" color="dimmed">{a.courseName}</Text>
                    </Table.Td>
                    <Table.Td ta="center">{a.present}</Table.Td>
                    <Table.Td ta="center">{a.total}</Table.Td>
                    <Table.Td ta="center">
                      <Badge color={attdColor(a.percentage)} variant="light" size="lg">
                        {a.percentage}%
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Paper>

          {/* Marks Table */}
          <Paper withBorder radius={0}>
            <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
              <Text color="white" fw={700} size="sm">Internal Assessment</Text>
            </Box>
            <Table striped>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Course</Table.Th>
                  {['Series 1', 'Series 2', 'Assignment 1'].map(e => (
                    <Table.Th key={e} ta="center">{e}</Table.Th>
                  ))}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.marks?.map(m => (
                  <Table.Tr key={m.courseId}>
                    <Table.Td>
                      <Text fw={700} size="sm" color="blue">{m.courseCode}</Text>
                    </Table.Td>
                    {['Series 1', 'Series 2', 'Assignment 1'].map(e => {
                      const v = m.exams?.[e];
                      return (
                        <Table.Td key={e} ta="center">
                          {v ? <Badge variant="light">{v.obtained}/{v.max}</Badge> : <Text color="dimmed">-</Text>}
                        </Table.Td>
                      );
                    })}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Paper>

          {/* Timetable */}
          <Paper withBorder radius={0}>
            <Box p="sm" style={{ backgroundColor: '#f39c12' }}>
              <Text color="white" fw={700} size="sm">Weekly Timetable</Text>
            </Box>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Hour</Table.Th>
                  {[1,2,3,4,5].map(d => <Table.Th key={d} ta="center">{DAYS[d]}</Table.Th>)}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {[1,2,3,4,5,6].map(slot => (
                  <Table.Tr key={slot}>
                    <Table.Td fw={700} color="dimmed">{slot}</Table.Td>
                    {[1,2,3,4,5].map(day => {
                      const cell = data.timetable?.[day]?.[slot];
                      return (
                        <Table.Td key={day} ta="center">
                          {cell ? (
                            <div>
                              <Text fw={700} size="xs" color="blue">{cell.courseCode}</Text>
                              <Text size="xs" color="dimmed">{cell.facultyName}</Text>
                            </div>
                          ) : <Text color="dimmed">-</Text>}
                        </Table.Td>
                      );
                    })}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Paper>
        </Stack>

        {/* Right: Calendar + Notice Board */}
        <Stack spacing="lg">
          <CalendarWidget />
          <NoticeBoard />
        </Stack>
      </SimpleGrid>
    </Stack>
  );
}
