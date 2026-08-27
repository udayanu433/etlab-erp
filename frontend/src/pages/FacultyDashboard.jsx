import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Skeleton
} from '@mantine/core';
import { IconClipboardCheck, IconChartBar, IconCalendar, IconFileText } from '@tabler/icons-react';

export default function FacultyDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/faculty/dashboard-data').then(r => r.json()),
      apiFetch('/api/faculty/timetable').then(r => r.json()),
    ])
      .then(([dashboard, timetable]) => setData({ ...dashboard, timetable: timetable.timetable }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Stack p="xl"><Skeleton height={40} width={300} /><Skeleton height={200} /></Stack>;
  if (!data) return <Text p="xl" color="red">Failed to load</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconClipboardCheck size={28} color="white" />
          <div>
            <Title order={3} color="white">Faculty Dashboard</Title>
            <Text size="sm" color="white" opacity={0.8}>Welcome, {data.facultyDetails?.name || 'Faculty'}</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={4}>
        <Paper p="md" radius={0} withBorder>
          <IconClipboardCheck size={20} color="#3c8dbc" />
          <Text size="xs" color="dimmed" mt={4}>Assigned Courses</Text>
          <Text fw={700}>{data.courses?.length || 0}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <IconChartBar size={20} color="#00a65a" />
          <Text size="xs" color="dimmed" mt={4}>Department</Text>
          <Text fw={700} size="sm">{data.facultyDetails?.departmentName || '—'}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <IconCalendar size={20} color="#f39c12" />
          <Text size="xs" color="dimmed" mt={4}>Timetable Slots</Text>
          <Text fw={700}>{data.timetable ? Object.values(data.timetable).flatMap(day => Object.values(day || {})).filter(Boolean).length : 0}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <IconFileText size={20} color="#605ca8" />
          <Text size="xs" color="dimmed" mt={4}>Designation</Text>
          <Text fw={700} size="sm">{data.facultyDetails?.designation || '—'}</Text>
        </Paper>
      </SimpleGrid>

      {/* Courses */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Assigned Courses</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Code</Table.Th>
              <Table.Th>Course Name</Table.Th>
              <Table.Th>Students</Table.Th>
              <Table.Th>Attendance Rate</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.courses?.map(c => {
              const stats = data.attendanceStats?.find(s => s.courseId === c.id);
              const rate = stats?.avgAttendance || 0;
              return (
                <Table.Tr key={c.id}>
                  <Table.Td><Badge color="blue" variant="light">{c.code}</Badge></Table.Td>
                  <Table.Td>{c.name}</Table.Td>
                  <Table.Td>{data.totalStudents || 0}</Table.Td>
                  <Table.Td><Badge color={rate >= 85 ? 'green' : rate >= 75 ? 'yellow' : 'red'} variant="light">{rate}%</Badge></Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Paper>

      {/* Timetable */}
      {data.timetable && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#f39c12' }}>
            <Text color="white" fw={700} size="sm">Weekly Timetable</Text>
          </Box>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Hour</Table.Th>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(d => <Table.Th key={d} ta="center">{d}</Table.Th>)}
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
                            <Text size="xs" color="dimmed">{cell.courseName}</Text>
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
      )}
    </Stack>
  );
}
