import { Paper, Text, Title, Stack, Group, Badge, Table, Box, SimpleGrid } from '@mantine/core';
import { IconTarget, IconBuilding } from '@tabler/icons-react';

const PLACEHOLDER = [
  { id: 1, company: 'TCS', role: 'Software Engineer', package: '3.36 LPA', date: '2026-09-15', status: 'Upcoming' },
  { id: 2, company: 'Infosys', role: 'Systems Engineer', package: '3.6 LPA', date: '2026-09-22', status: 'Upcoming' },
  { id: 3, company: 'Wipro', role: 'Project Engineer', package: '3.5 LPA', date: '2026-10-01', status: 'Upcoming' },
];

export default function StudentPlacements() {
  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Placements</Title>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconTarget size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{PLACEHOLDER.length}</Text>
          <Text size="xs" color="dimmed">Upcoming Drives</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconBuilding size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">0</Text>
          <Text size="xs" color="dimmed">Applied</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconTarget size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">0</Text>
          <Text size="xs" color="dimmed">Selected</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Upcoming Placement Drives</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Company</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Package</Table.Th>
              <Table.Th ta="center">Date</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {PLACEHOLDER.map((p, i) => (
              <Table.Tr key={p.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td fw={600}>{p.company}</Table.Td>
                <Table.Td>{p.role}</Table.Td>
                <Table.Td><Badge color="green" variant="light">{p.package}</Badge></Table.Td>
                <Table.Td ta="center">{new Date(p.date).toLocaleDateString('en-IN')}</Table.Td>
                <Table.Td ta="center"><Badge color="blue" variant="light">{p.status}</Badge></Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
