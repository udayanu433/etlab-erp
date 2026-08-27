import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box
} from '@mantine/core';
import { IconFilePencil, IconTrophy, IconCalendar } from '@tabler/icons-react';

const WEEKLY_TESTS = [
  { id: 1, week: 'Week 1', date: '2026-07-08', course: 'CS301 - Data Structures', topic: 'Arrays & Pointers', marks: 9, max: 10 },
  { id: 2, week: 'Week 2', date: '2026-07-15', course: 'CS302 - Database Systems', topic: 'ER Model', marks: 8, max: 10 },
  { id: 3, week: 'Week 3', date: '2026-07-22', course: 'CS303 - Computer Networks', topic: 'OSI Model', marks: 7, max: 10 },
  { id: 4, week: 'Week 4', date: '2026-07-29', course: 'CS301 - Data Structures', topic: 'Linked Lists', marks: 9, max: 10 },
  { id: 5, week: 'Week 5', date: '2026-08-05', course: 'CS304 - Operating Systems', topic: 'Process Scheduling', marks: 6, max: 10 },
  { id: 6, week: 'Week 6', date: '2026-08-12', course: 'CS302 - Database Systems', topic: 'SQL Basics', marks: 8, max: 10 },
  { id: 7, week: 'Week 7', date: '2026-08-19', course: 'CS303 - Computer Networks', topic: 'TCP/IP', marks: null, max: 10 },
  { id: 8, week: 'Week 8', date: '2026-08-26', course: 'CS301 - Data Structures', topic: 'Trees', marks: null, max: 10 },
];

export default function StudentWeeklyTest() {
  const completed = WEEKLY_TESTS.filter(t => t.marks !== null);
  const avg = completed.length > 0 ? Math.round(completed.reduce((s, t) => s + t.marks, 0) / completed.length * 10) / 10 : 0;
  const avgPct = completed.length > 0 ? Math.round(completed.reduce((s, t) => s + (t.marks / t.max) * 100, 0) / completed.length) : 0;

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconFilePencil size={28} color="white" />
          <div>
            <Title order={3} color="white">Weekly Tests</Title>
            <Text size="sm" color="white" opacity={0.8}>Weekly assessment scores and progress</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={4}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Tests</Text>
          <Text fw={700} size="xl">{WEEKLY_TESTS.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Completed</Text>
          <Text fw={700} size="xl" color="green">{completed.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Average Score</Text>
          <Text fw={700} size="xl">{avg}/{10}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Average %</Text>
          <Text fw={700} size="xl" color={avgPct >= 70 ? 'green' : 'yellow'}>{avgPct}%</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#f39c12' }}>
          <Text color="white" fw={700} size="sm">Weekly Test Scores</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Week</Table.Th>
              <Table.Th>Date</Table.Th>
              <Table.Th>Course</Table.Th>
              <Table.Th>Topic</Table.Th>
              <Table.Th ta="center">Marks</Table.Th>
              <Table.Th ta="center">Percentage</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {WEEKLY_TESTS.map(t => (
              <Table.Tr key={t.id} style={t.marks === null ? { backgroundColor: '#fffbf0' } : {}}>
                <Table.Td fw={600}>{t.week}</Table.Td>
                <Table.Td>{t.date}</Table.Td>
                <Table.Td><Text fw={700} size="xs" color="blue">{t.course}</Text></Table.Td>
                <Table.Td>{t.topic}</Table.Td>
                <Table.Td ta="center">
                  {t.marks !== null ? (
                    <Badge color={t.marks >= 8 ? 'green' : t.marks >= 6 ? 'yellow' : 'red'} variant="light">
                      {t.marks}/{t.max}
                    </Badge>
                  ) : (
                    <Badge color="gray" variant="light">Not taken</Badge>
                  )}
                </Table.Td>
                <Table.Td ta="center">
                  {t.marks !== null ? (
                    <Badge variant="light">{Math.round((t.marks / t.max) * 100)}%</Badge>
                  ) : (
                    <Text color="dimmed">-</Text>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
