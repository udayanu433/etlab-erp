import { Paper, Text, Title, Stack, Group, Badge, Table, Box, SimpleGrid, Button, Progress } from '@mantine/core';
import { IconSpeakerphone, IconClock, IconCheck } from '@tabler/icons-react';

const SURVEYS = [
  { id: 1, title: 'Student Satisfaction Survey 2026', status: 'PENDING', deadline: '2026-09-30', questions: 20 },
  { id: 2, title: 'Library Feedback', status: 'COMPLETED', deadline: '2026-08-15', questions: 10 },
  { id: 3, title: 'Faculty Evaluation - Semester 4', status: 'PENDING', deadline: '2026-09-15', questions: 25 },
];

const STATUS_COLORS = { PENDING: 'yellow', COMPLETED: 'green', EXPIRED: 'red' };

export default function StudentSurvey() {
  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Surveys</Title>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconSpeakerphone size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{SURVEYS.length}</Text>
          <Text size="xs" color="dimmed">Total Surveys</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconClock size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">{SURVEYS.filter(s => s.status === 'PENDING').length}</Text>
          <Text size="xs" color="dimmed">Pending</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconCheck size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">{SURVEYS.filter(s => s.status === 'COMPLETED').length}</Text>
          <Text size="xs" color="dimmed">Completed</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Available Surveys</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Survey Title</Table.Th>
              <Table.Th ta="center">Questions</Table.Th>
              <Table.Th ta="center">Deadline</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
              <Table.Th ta="center">Action</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {SURVEYS.map((s, i) => (
              <Table.Tr key={s.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td fw={600}>{s.title}</Table.Td>
                <Table.Td ta="center">{s.questions}</Table.Td>
                <Table.Td ta="center" size="sm" color="dimmed">
                  {new Date(s.deadline).toLocaleDateString('en-IN')}
                </Table.Td>
                <Table.Td ta="center">
                  <Badge color={STATUS_COLORS[s.status]} variant="light">{s.status}</Badge>
                </Table.Td>
                <Table.Td ta="center">
                  {s.status === 'PENDING' && (
                    <Button size="xs" radius={0} color="blue" variant="light">Take Survey</Button>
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
