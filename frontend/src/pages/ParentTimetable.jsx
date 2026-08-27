import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Box, Stack } from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function ParentTimetable() {
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/parent/timetable')
      .then(r => r.json())
      .then(d => setTimetable(d.timetable))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Text p="xl">Loading timetable...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Child's Weekly Timetable</Title>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#f39c12' }}>
          <Text color="white" fw={700} size="sm">Class Schedule (Monday – Friday)</Text>
        </Box>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th ta="center">Hour</Table.Th>
              {DAYS.slice(1).map(d => <Table.Th key={d} ta="center">{d}</Table.Th>)}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {[1,2,3,4,5,6].map(slot => (
              <Table.Tr key={slot}>
                <Table.Td ta="center" fw={700} color="dimmed" style={{ backgroundColor: '#f8f9fa' }}>
                  Hour {slot}
                </Table.Td>
                {[1,2,3,4,5].map(day => {
                  const cell = timetable?.[day]?.[slot];
                  return (
                    <Table.Td key={day} ta="center">
                      {cell ? (
                        <Paper p="xs" radius={0} style={{ backgroundColor: '#ebf5fb', border: '1px solid #aed6f1' }}>
                          <Text fw={700} size="xs" color="blue">{cell.courseCode}</Text>
                          <Text size="xs" color="dimmed">{cell.courseName}</Text>
                          <Text size={10} color="dimmed" mt={2}>{cell.facultyName}</Text>
                        </Paper>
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
