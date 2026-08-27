import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Badge, Group, Stack, Progress, Box } from '@mantine/core';
import { IconCheckbox } from '@tabler/icons-react';

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function ParentAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/parent/attendance')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Text p="xl">Loading attendance...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Child's Attendance</Title>

      {/* Course-wise */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Course-wise Attendance</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Course</Table.Th>
              <Table.Th ta="center">Present</Table.Th>
              <Table.Th ta="center">Total</Table.Th>
              <Table.Th ta="center">Percentage</Table.Th>
              <Table.Th w={120}>Progress</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data?.summary?.map((s, i) => (
              <Table.Tr key={i}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td>
                  <Text fw={700} size="sm" color="blue">{s.courseCode}</Text>
                  <Text size="xs" color="dimmed">{s.courseName}</Text>
                </Table.Td>
                <Table.Td ta="center">{s.present}</Table.Td>
                <Table.Td ta="center">{s.total}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={s.percentage >= 85 ? 'green' : s.percentage >= 75 ? 'yellow' : 'red'} variant="light">
                    {s.percentage}%
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Progress
                    value={s.percentage}
                    color={s.percentage >= 85 ? 'green' : s.percentage >= 75 ? 'yellow' : 'red'}
                    size="sm"
                    radius={0}
                  />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>

      {/* Recent Log */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
          <Text color="white" fw={700} size="sm">Recent Attendance Log</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Date</Table.Th>
              <Table.Th>Course</Table.Th>
              <Table.Th>Slot</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data?.recent?.map((r, i) => (
              <Table.Tr key={i}>
                <Table.Td size="sm">{new Date(r.date).toLocaleDateString()}</Table.Td>
                <Table.Td><Badge variant="light" color="blue">{r.courseCode}</Badge></Table.Td>
                <Table.Td size="sm" color="dimmed">{r.slot || '-'}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={r.status === 'PRESENT' ? 'green' : 'red'} variant="light">{r.status}</Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}

