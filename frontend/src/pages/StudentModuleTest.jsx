import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Progress, Button
} from '@mantine/core';
import { IconFilePencil, IconTrophy, IconCalendar, IconClock } from '@tabler/icons-react';

const MODULE_TESTS = [
  { id: 1, course: 'CS301 - Data Structures', module: 'Module 1', date: '2026-07-15', marks: 18, max: 25, status: 'Completed', topics: 'Arrays, Linked Lists, Stacks, Queues' },
  { id: 2, course: 'CS301 - Data Structures', module: 'Module 2', date: '2026-08-01', marks: 22, max: 25, status: 'Completed', topics: 'Trees, Binary Trees, BST' },
  { id: 3, course: 'CS302 - Database Systems', module: 'Module 1', date: '2026-07-18', marks: 20, max: 25, status: 'Completed', topics: 'ER Model, Relational Model, SQL Basics' },
  { id: 4, course: 'CS302 - Database Systems', module: 'Module 2', date: '2026-08-05', marks: null, max: 25, status: 'Upcoming', topics: 'Normalization, Transaction Management' },
  { id: 5, course: 'CS303 - Computer Networks', module: 'Module 1', date: '2026-08-25', marks: null, max: 25, status: 'Upcoming', topics: 'OSI Model, TCP/IP, Network Devices' },
  { id: 6, course: 'CS304 - Operating Systems', module: 'Module 1', date: '2026-07-20', marks: 16, max: 25, status: 'Completed', topics: 'Process Management, CPU Scheduling' },
  { id: 7, course: 'CS304 - Operating Systems', module: 'Module 2', date: '2026-08-10', marks: 19, max: 25, status: 'Completed', topics: 'Memory Management, Virtual Memory' },
  { id: 8, course: 'CS305 - Theory of Computation', module: 'Module 1', date: '2026-08-30', marks: null, max: 25, status: 'Upcoming', topics: 'Finite Automata, Regular Languages' },
];

const statusColor = { Completed: 'green', Upcoming: 'yellow', Missed: 'red' };

export default function StudentModuleTest() {
  const completed = MODULE_TESTS.filter(t => t.status === 'Completed');
  const avg = completed.length > 0 ? Math.round(completed.reduce((s, t) => s + (t.marks / t.max) * 100, 0) / completed.length) : 0;

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconFilePencil size={28} color="white" />
          <div>
            <Title order={3} color="white">Module Tests</Title>
            <Text size="sm" color="white" opacity={0.8}>View module test schedules and results</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Group><IconFilePencil size={20} color="#3c8dbc" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Total Tests</Text>
          <Text fw={700} size="xl">{MODULE_TESTS.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconTrophy size={20} color="#00a65a" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Average Score</Text>
          <Text fw={700} size="xl" color="green">{avg}%</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconClock size={20} color="#f39c12" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Upcoming</Text>
          <Text fw={700} size="xl" color="yellow">{MODULE_TESTS.filter(t => t.status === 'Upcoming').length}</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
          <Text color="white" fw={700} size="sm">Module Test Results</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Course</Table.Th>
              <Table.Th>Module</Table.Th>
              <Table.Th>Topics</Table.Th>
              <Table.Th>Date</Table.Th>
              <Table.Th ta="center">Marks</Table.Th>
              <Table.Th ta="center">Percentage</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {MODULE_TESTS.map(t => (
              <Table.Tr key={t.id}>
                <Table.Td>
                  <Text fw={700} size="sm" color="blue">{t.course}</Text>
                </Table.Td>
                <Table.Td>{t.module}</Table.Td>
                <Table.Td><Text size="xs" color="dimmed">{t.topics}</Text></Table.Td>
                <Table.Td>{t.date}</Table.Td>
                <Table.Td ta="center">
                  {t.marks !== null ? (
                    <Badge variant="light">{t.marks}/{t.max}</Badge>
                  ) : (
                    <Text color="dimmed">-</Text>
                  )}
                </Table.Td>
                <Table.Td ta="center">
                  {t.marks !== null ? (
                    <Badge color={t.marks / t.max >= 0.8 ? 'green' : t.marks / t.max >= 0.6 ? 'yellow' : 'red'} variant="light">
                      {Math.round((t.marks / t.max) * 100)}%
                    </Badge>
                  ) : (
                    <Text color="dimmed">-</Text>
                  )}
                </Table.Td>
                <Table.Td ta="center">
                  <Badge color={statusColor[t.status]} variant="light">{t.status}</Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
