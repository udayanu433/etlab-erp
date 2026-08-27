import { Paper, Text, Title, Stack, Group, Badge, Table, Box, SimpleGrid, Avatar } from '@mantine/core';
import { IconUsers, IconStar, IconCalendarEvent } from '@tabler/icons-react';

const CLUBS = [
  { id: 1, name: 'Photography Club', members: 45, role: 'Member', joined: '2025-08-15', events: 8 },
  { id: 2, name: 'Coding Club', members: 62, role: 'Coordinator', joined: '2025-07-01', events: 12 },
  { id: 3, name: 'Literary Club', members: 30, role: 'Member', joined: '2026-01-10', events: 5 },
];

const CLUB_COLORS = ['blue', 'green', 'orange', 'violet', 'teal'];

export default function StudentClubs() {
  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>My Clubs</Title>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconUsers size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{CLUBS.length}</Text>
          <Text size="xs" color="dimmed">Clubs Joined</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconStar size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">{CLUBS.filter(c => c.role === 'Coordinator').length}</Text>
          <Text size="xs" color="dimmed">Coordinator Of</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconCalendarEvent size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">{CLUBS.reduce((s, c) => s + c.events, 0)}</Text>
          <Text size="xs" color="dimmed">Events Participated</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">My Club Memberships</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Club Name</Table.Th>
              <Table.Th>Members</Table.Th>
              <Table.Th ta="center">My Role</Table.Th>
              <Table.Th ta="center">Joined</Table.Th>
              <Table.Th ta="center">Events</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {CLUBS.map((c, i) => (
              <Table.Tr key={c.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td>
                  <Group spacing="sm">
                    <Avatar size={28} radius="xl" color={CLUB_COLORS[i % CLUB_COLORS.length]}>{c.name.charAt(0)}</Avatar>
                    <Text fw={600} size="sm">{c.name}</Text>
                  </Group>
                </Table.Td>
                <Table.Td>{c.members}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={c.role === 'Coordinator' ? 'green' : 'blue'} variant="light">{c.role}</Badge>
                </Table.Td>
                <Table.Td ta="center" size="sm" color="dimmed">
                  {new Date(c.joined).toLocaleDateString('en-IN')}
                </Table.Td>
                <Table.Td ta="center">{c.events}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
