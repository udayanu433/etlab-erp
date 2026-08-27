import { Paper, Text, Title, Stack, Group, Badge, Table, Box, SimpleGrid, Progress } from '@mantine/core';
import { IconWorld, IconClock, IconCheck } from '@tabler/icons-react';

const PROJECTS = [
  { id: 1, title: 'Student Management System', courseCode: 'CS401', guide: 'Dr. Smith', status: 'IN_PROGRESS', progress: 65, dueDate: '2026-12-15' },
  { id: 2, title: 'IoT Weather Station', courseCode: 'CS402', guide: 'Prof. Johnson', status: 'COMPLETED', progress: 100, dueDate: '2026-06-30' },
];

const STATUS_COLORS = { IN_PROGRESS: 'yellow', COMPLETED: 'green', NOT_STARTED: 'gray', ON_HOLD: 'red' };

export default function StudentProjects() {
  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Projects</Title>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconWorld size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{PROJECTS.length}</Text>
          <Text size="xs" color="dimmed">Total Projects</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconClock size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">{PROJECTS.filter(p => p.status === 'IN_PROGRESS').length}</Text>
          <Text size="xs" color="dimmed">In Progress</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconCheck size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">{PROJECTS.filter(p => p.status === 'COMPLETED').length}</Text>
          <Text size="xs" color="dimmed">Completed</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">My Projects</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Project Title</Table.Th>
              <Table.Th>Course</Table.Th>
              <Table.Th>Guide</Table.Th>
              <Table.Th ta="center">Progress</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
              <Table.Th ta="center">Due Date</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {PROJECTS.map((p, i) => (
              <Table.Tr key={p.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td fw={600}>{p.title}</Table.Td>
                <Table.Td><Badge color="blue" variant="light" size="sm">{p.courseCode}</Badge></Table.Td>
                <Table.Td size="sm">{p.guide}</Table.Td>
                <Table.Td ta="center" style={{ width: 150 }}>
                  <Group spacing="xs">
                    <Progress value={p.progress} size="sm" style={{ flex: 1 }} radius={0} color={p.progress === 100 ? 'green' : 'blue'} />
                    <Text size="xs" fw={600}>{p.progress}%</Text>
                  </Group>
                </Table.Td>
                <Table.Td ta="center">
                  <Badge color={STATUS_COLORS[p.status]} variant="light">{p.status.replace('_', ' ')}</Badge>
                </Table.Td>
                <Table.Td ta="center" size="sm" color="dimmed">
                  {new Date(p.dueDate).toLocaleDateString('en-IN')}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
