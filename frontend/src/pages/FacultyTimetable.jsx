import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Box, Stack, Skeleton } from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DAY_SHORT = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default function FacultyTimetable() {
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/faculty/timetable')
      .then(r => r.json())
      .then(d => { setTimetable(d.timetable); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Stack p="xl"><Skeleton height={40} width={300} /><Skeleton height={200} /></Stack>;

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>My Timetable</Title>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#f39c12' }}>
          <Text color="white" fw={700} size="sm">Weekly Schedule</Text>
        </Box>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Hour</Table.Th>
              {DAY_SHORT.slice(1).map(d => <Table.Th key={d} ta="center">{d}</Table.Th>)}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {[1,2,3,4,5,6].map(slot => (
              <Table.Tr key={slot}>
                <Table.Td fw={700} color="dimmed">{slot}</Table.Td>
                {[1,2,3,4,5].map(day => {
                  const cell = timetable?.[day]?.[slot];
                  return (
                    <Table.Td key={day} ta="center">
                      {cell ? (
                        <div style={{ backgroundColor: '#ebf5fb', padding: 6, borderRadius: 3 }}>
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
    </Stack>
  );
}
