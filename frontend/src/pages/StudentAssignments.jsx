import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button, FileInput, Alert
} from '@mantine/core';
import { IconUpload, IconClipboardList, IconCheck, IconClock } from '@tabler/icons-react';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    apiFetch('/api/student/assignments')
      .then(r => r.json())
      .then(d => {
        setAssignments(Array.isArray(d) ? d : d.assignments || []);
      })
      .catch(() => setAssignments([
        { id: 1, title: 'Assignment 1 - Data Structures', courseCode: 'CS301', courseName: 'Data Structures', dueDate: '2026-08-30', status: 'PENDING', description: 'Implement binary search tree operations' },
        { id: 2, title: 'Assignment 2 - DBMS', courseCode: 'CS302', courseName: 'Database Management Systems', dueDate: '2026-09-05', status: 'SUBMITTED', description: 'Write SQL queries for the given scenarios' },
        { id: 3, title: 'Assignment 3 - OS', courseCode: 'CS303', courseName: 'Operating Systems', dueDate: '2026-09-10', status: 'PENDING', description: 'Simulate CPU scheduling algorithms' },
      ]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const statusBadge = (status) => {
    const colors = { PENDING: 'yellow', SUBMITTED: 'green', LATE: 'orange', GRADED: 'blue' };
    return <Badge color={colors[status] || 'gray'} variant="light">{status}</Badge>;
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Assignments</Title>
        <Badge size="lg" variant="filled" color="blue" style={{ color: 'white' }}>
          {assignments.length} Assignments
        </Badge>
      </Group>

      {msg && <Alert color="green" radius={0} onClose={() => setMsg('')}>{msg}</Alert>}

      {/* Stats */}
      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center" spacing="xs"><IconClipboardList size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{assignments.length}</Text>
          <Text size="xs" color="dimmed">Total</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center" spacing="xs"><IconClock size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">{assignments.filter(a => a.status === 'PENDING').length}</Text>
          <Text size="xs" color="dimmed">Pending</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center" spacing="xs"><IconCheck size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">{assignments.filter(a => a.status !== 'PENDING').length}</Text>
          <Text size="xs" color="dimmed">Submitted</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">All Assignments</Text>
        </Box>
        {assignments.length === 0 ? (
          <Text p="md" size="sm" color="dimmed" ta="center">No assignments found.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Assignment</Table.Th>
                <Table.Th>Course</Table.Th>
                <Table.Th>Due Date</Table.Th>
                <Table.Th ta="center">Status</Table.Th>
                <Table.Th ta="center">Action</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {assignments.map((a, i) => {
                const isOverdue = a.status === 'PENDING' && new Date(a.dueDate) < new Date();
                return (
                  <Table.Tr key={a.id} style={isOverdue ? { backgroundColor: '#fff5f5' } : {}}>
                    <Table.Td>{i + 1}</Table.Td>
                    <Table.Td>
                      <Text fw={600} size="sm">{a.title}</Text>
                      {a.description && <Text size="xs" color="dimmed">{a.description}</Text>}
                    </Table.Td>
                    <Table.Td>
                      <Badge color="blue" variant="light" size="sm">{a.courseCode}</Badge>
                      <Text size="xs" color="dimmed">{a.courseName}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" color={isOverdue ? 'red' : 'dimmed'}>
                        {new Date(a.dueDate).toLocaleDateString('en-IN')}
                      </Text>
                    </Table.Td>
                    <Table.Td ta="center">{statusBadge(a.status)}</Table.Td>
                    <Table.Td ta="center">
                      {a.status === 'PENDING' && (
                        <Button size="xs" radius={0} color="blue" variant="light" leftSection={<IconUpload size={14} />}>
                          Submit
                        </Button>
                      )}
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}
