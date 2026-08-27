import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Box, SimpleGrid
} from '@mantine/core';
import { IconClock, IconSchool } from '@tabler/icons-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default function StudentTimetable() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/student/dashboard-data')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Text p="xl">Loading...</Text>;
  if (!data) return <Text p="xl" color="red">Failed to load timetable</Text>;

  const timetable = data.timetable || {};
  const slotColors = ['#3c8dbc', '#00a65a', '#f39c12', '#605ca8', '#00c0ef', '#d9534f'];

  // Count occupied slots
  let occupiedSlots = 0;
  let totalSlots = 0;
  for (let day = 1; day <= 5; day++) {
    for (let slot = 1; slot <= 6; slot++) {
      totalSlots++;
      if (timetable[day]?.[slot]) occupiedSlots++;
    }
  }

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Timetable</Title>
        <Badge size="lg" variant="filled" color="blue" style={{ color: 'white' }}>
          {occupiedSlots}/{totalSlots} Classes
        </Badge>
      </Group>

      {/* Stats */}
      <SimpleGrid cols={2}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconClock size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{occupiedSlots}</Text>
          <Text size="xs" color="dimmed">Weekly Classes</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconSchool size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">{totalSlots - occupiedSlots}</Text>
          <Text size="xs" color="dimmed">Free Periods</Text>
        </Paper>
      </SimpleGrid>

      {/* Timetable Grid */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Weekly Timetable</Text>
        </Box>
        <Box style={{ overflowX: 'auto' }}>
          <Table style={{ minWidth: 700 }}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th style={{ width: 80, backgroundColor: '#f8f9fa' }}>Hour</Table.Th>
                {DAYS.map(d => (
                  <Table.Th key={d} ta="center" style={{ backgroundColor: '#f8f9fa' }}>{d}</Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {[1, 2, 3, 4, 5, 6].map(slot => (
                <Table.Tr key={slot}>
                  <Table.Td fw={700} color="dimmed" ta="center" style={{ backgroundColor: '#f8f9fa' }}>
                    <Text size="xs" fw={700}>{slot}</Text>
                  </Table.Td>
                  {[1, 2, 3, 4, 5].map(day => {
                    const cell = timetable[day]?.[slot];
                    return (
                      <Table.Td key={day} ta="center" style={{ padding: 4 }}>
                        {cell ? (
                          <Paper
                            p={6}
                            radius={2}
                            style={{
                              backgroundColor: slotColors[(slot - 1) % slotColors.length] + '18',
                              borderLeft: `3px solid ${slotColors[(slot - 1) % slotColors.length]}`,
                              minHeight: 50,
                            }}
                          >
                            <Text fw={700} size="xs" color="blue">{cell.courseCode}</Text>
                            <Text size={10} color="dimmed" lh={1.2}>{cell.facultyName}</Text>
                          </Paper>
                        ) : (
                          <Text size="xs" color="dimmed">-</Text>
                        )}
                      </Table.Td>
                    );
                  })}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Box>
      </Paper>

      {/* Time Legend */}
      <Paper withBorder radius={0} p="sm">
        <Group spacing="md">
          {DAYS.map((d, i) => (
            <Group key={d} spacing={4}>
              <Box style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: slotColors[i % slotColors.length] }} />
              <Text size="xs" color="dimmed">{d}</Text>
            </Group>
          ))}
        </Group>
      </Paper>
    </Stack>
  );
}
