import { Paper, Text, Title, Stack, Group, Badge, Table, Box, SimpleGrid } from '@mantine/core';
import { IconWallet, IconCheck, IconClock } from '@tabler/icons-react';

const FEES = [
  { id: 1, name: 'Tuition Fee', amount: 50000, status: 'PAID', paidDate: '2026-06-15' },
  { id: 2, name: 'Hostel Fee', amount: 35000, status: 'PAID', paidDate: '2026-06-15' },
  { id: 3, name: 'Exam Fee', amount: 2500, status: 'PENDING', paidDate: null },
  { id: 4, name: 'Library Fine', amount: 200, status: 'PENDING', paidDate: null },
];

export default function StudentFees() {
  const totalPaid = FEES.filter(f => f.status === 'PAID').reduce((s, f) => s + f.amount, 0);
  const totalPending = FEES.filter(f => f.status === 'PENDING').reduce((s, f) => s + f.amount, 0);

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Accounts</Title>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconWallet size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">₹{totalPaid.toLocaleString()}</Text>
          <Text size="xs" color="dimmed">Total Paid</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconClock size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">₹{totalPending.toLocaleString()}</Text>
          <Text size="xs" color="dimmed">Pending</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconCheck size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">{FEES.filter(f => f.status === 'PAID').length}</Text>
          <Text size="xs" color="dimmed">Payments Done</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Fee Details</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Fee Type</Table.Th>
              <Table.Th ta="right">Amount</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
              <Table.Th ta="center">Paid Date</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {FEES.map((f, i) => (
              <Table.Tr key={f.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td fw={600}>{f.name}</Table.Td>
                <Table.Td ta="right">₹{f.amount.toLocaleString()}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={f.status === 'PAID' ? 'green' : 'yellow'} variant="light">{f.status}</Badge>
                </Table.Td>
                <Table.Td ta="center" size="sm" color="dimmed">
                  {f.paidDate ? new Date(f.paidDate).toLocaleDateString('en-IN') : '-'}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
