import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Avatar
} from '@mantine/core';
import {
  IconSchool, IconCalendar, IconAward, IconCheckbox, IconAlertCircle, IconFileUpload
} from '@tabler/icons-react';

const DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const STATUS_COLORS = { PENDING: 'yellow', IN_PROGRESS: 'blue', RESOLVED: 'green', CLOSED: 'gray', APPROVED: 'green', REJECTED: 'red', READY: 'blue' };

export default function ParentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/parent/dashboard-data')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Text p="xl">Loading dashboard...</Text>;
  if (!data) return <Text p="xl" color="red">Failed to load data</Text>;

  return (
    <Stack p="xl" spacing="lg">
      {/* Welcome */}
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconSchool size={28} color="white" />
          <div>
            <Title order={3} color="white">Welcome, {data.parentName}</Title>
            <Text size="sm" color="white" opacity={0.8}>Viewing {data.studentDetails.name}'s academic profile</Text>
          </div>
        </Group>
      </Paper>

      {/* Stats */}
      <SimpleGrid cols={4}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="blue">{data.overallAttendance}%</Text>
          <Text size="xs" color="dimmed">Overall Attendance</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="violet">{data.studentDetails.semester}</Text>
          <Text size="xs" color="dimmed">Current Semester</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="red">{data.grievances?.length || 0}</Text>
          <Text size="xs" color="dimmed">Grievances</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="orange">{data.certificates?.length || 0}</Text>
          <Text size="xs" color="dimmed">Certificates</Text>
        </Paper>
      </SimpleGrid>

      {/* Student Details */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
          <Text color="white" fw={700} size="sm">Student Details</Text>
        </Box>
        <Box p="md">
          {[
            ['Name', data.studentDetails.name],
            ['Roll Number', data.studentDetails.rollNumber],
            ['Email', data.studentDetails.email],
            ['Department', data.studentDetails.departmentName],
            ['Batch', data.studentDetails.batchName],
            ['Blood Group', data.studentDetails.bloodGroup],
          ].map(([label, value]) => (
            <Group key={label} position="apart" py={6} style={{ borderBottom: '1px solid #f1f3f5' }}>
              <Text size="sm" color="dimmed">{label}</Text>
              <Text size="sm">{value || '-'}</Text>
            </Group>
          ))}
        </Box>
      </Paper>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Attendance */}
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
            <Text color="white" fw={700} size="sm">Attendance</Text>
          </Box>
          <Table>
            <Table.Thead><Table.Tr><Table.Th>Course</Table.Th><Table.Th ta="center">%</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>
              {data.attendance?.map(a => (
                <Table.Tr key={a.courseId}>
                  <Table.Td><Text size="xs" fw={700} color="blue">{a.courseCode}</Text></Table.Td>
                  <Table.Td ta="center">
                    <Badge color={a.percentage >= 85 ? 'green' : a.percentage >= 75 ? 'yellow' : 'red'} variant="light">{a.percentage}%</Badge>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>

        {/* Marks */}
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
            <Text color="white" fw={700} size="sm">Internal Marks</Text>
          </Box>
          <Table>
            <Table.Thead><Table.Tr><Table.Th>Course</Table.Th><Table.Th>S1</Table.Th><Table.Th>S2</Table.Th><Table.Th>A1</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>
              {data.marks?.map(m => (
                <Table.Tr key={m.courseId}>
                  <Table.Td><Text size="xs" fw={700} color="blue">{m.courseCode}</Text></Table.Td>
                  {['Series 1', 'Series 2', 'Assignment 1'].map(e => (
                    <Table.Td key={e} ta="center" size="xs">
                      {m.exams?.[e] ? `${m.exams[e].obtained}/${m.exams[e].max}` : '-'}
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      </div>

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
  );
}
