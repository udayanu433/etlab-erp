import { useState, useEffect } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, ActionIcon, Progress, TextInput, Select
} from '@mantine/core';
import { IconClipboardList, IconCheck, IconClock, IconSearch, IconFilter } from '@tabler/icons-react';

const MOCK_HOMEWORK = [
  { id: 1, course: 'CS301 - Data Structures', title: 'Implement Binary Search Tree', dueDate: '2026-08-25', status: 'Pending', priority: 'High', description: 'Write a C program to implement BST with insert, delete, and traversal operations.' },
  { id: 2, course: 'CS302 - Database Systems', title: 'ER Diagram for Library System', dueDate: '2026-08-27', status: 'Pending', priority: 'Medium', description: 'Design an ER diagram for a university library management system.' },
  { id: 3, course: 'CS303 - Computer Networks', title: 'TCP/IP Analysis Report', dueDate: '2026-08-22', status: 'Completed', priority: 'Low', description: 'Analyze TCP/IP protocol stack and write a comparison report.' },
  { id: 4, course: 'CS301 - Data Structures', title: 'Graph Traversal Implementation', dueDate: '2026-08-30', status: 'Pending', priority: 'Medium', description: 'Implement BFS and DFS algorithms for graph traversal.' },
  { id: 5, course: 'CS304 - Operating Systems', title: 'Process Scheduling Report', dueDate: '2026-08-20', status: 'Overdue', priority: 'High', description: 'Compare FCFS, SJF, and Round Robin scheduling algorithms.' },
  { id: 6, course: 'CS302 - Database Systems', title: 'SQL Queries Practice', dueDate: '2026-09-01', status: 'Pending', priority: 'Low', description: 'Solve 20 SQL queries on joins, subqueries, and aggregation.' },
];

const statusColor = { Pending: 'yellow', Completed: 'green', Overdue: 'red' };
const priorityColor = { High: 'red', Medium: 'yellow', Low: 'blue' };

export default function StudentHomework() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = MOCK_HOMEWORK.filter(h => {
    const matchSearch = h.title.toLowerCase().includes(search.toLowerCase()) || h.course.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || h.status === filter;
    return matchSearch && matchFilter;
  });

  const pending = MOCK_HOMEWORK.filter(h => h.status === 'Pending').length;
  const overdue = MOCK_HOMEWORK.filter(h => h.status === 'Overdue').length;
  const completed = MOCK_HOMEWORK.filter(h => h.status === 'Completed').length;
  const completionRate = Math.round((completed / MOCK_HOMEWORK.length) * 100);

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconClipboardList size={28} color="white" />
          <div>
            <Title order={3} color="white">Homeworks</Title>
            <Text size="sm" color="white" opacity={0.8}>Track and manage your homework assignments</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={4}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total</Text>
          <Text fw={700} size="xl">{MOCK_HOMEWORK.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Pending</Text>
          <Text fw={700} size="xl" color="yellow">{pending}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Overdue</Text>
          <Text fw={700} size="xl" color="red">{overdue}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Completion</Text>
          <Text fw={700} size="xl" color="green">{completionRate}%</Text>
          <Progress value={completionRate} size="sm" mt={4} color="green" />
        </Paper>
      </SimpleGrid>

      <Group position="apart">
        <TextInput
          placeholder="Search homework..."
          icon={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 300 }}
          radius={0}
        />
        <Select
          data={['All', 'Pending', 'Completed', 'Overdue']}
          value={filter}
          onChange={setFilter}
          style={{ width: 150 }}
          radius={0}
        />
      </Group>

      <Paper withBorder radius={0}>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Course</Table.Th>
              <Table.Th>Title</Table.Th>
              <Table.Th>Due Date</Table.Th>
              <Table.Th ta="center">Priority</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filtered.map(h => (
              <Table.Tr key={h.id} style={h.status === 'Overdue' ? { backgroundColor: '#fff5f5' } : {}}>
                <Table.Td>
                  <Text fw={700} size="xs" color="blue">{h.course}</Text>
                </Table.Td>
                <Table.Td>
                  <Text fw={600} size="sm">{h.title}</Text>
                  <Text size="xs" color="dimmed">{h.description}</Text>
                </Table.Td>
                <Table.Td>{h.dueDate}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={priorityColor[h.priority]} variant="light">{h.priority}</Badge>
                </Table.Td>
                <Table.Td ta="center">
                  <Badge color={statusColor[h.status]} variant="light">{h.status}</Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
