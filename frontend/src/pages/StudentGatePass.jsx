import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Button, TextInput,
  Textarea, Select, Modal, Box, SimpleGrid, ActionIcon, Alert
} from '@mantine/core';
import { IconRoute, IconPlus, IconCheck, IconClock, IconX, IconSend } from '@tabler/icons-react';

const MOCK_REQUESTS = [
  { id: 1, date: '2026-08-20', reason: 'Medical appointment', status: 'Approved', outTime: '10:00 AM', inTime: '02:00 PM', guardian: 'Mr. Rajesh' },
  { id: 2, date: '2026-08-18', reason: 'Home visit', status: 'Pending', outTime: '04:00 PM', inTime: 'Next day 08:00 AM', guardian: 'Mrs. Priya' },
  { id: 3, date: '2026-08-15', reason: 'Bank work', status: 'Rejected', outTime: '11:00 AM', inTime: '01:00 PM', guardian: 'Mr. Rajesh' },
];

const statusColor = { Approved: 'green', Pending: 'yellow', Rejected: 'red' };
const statusIcon = { Approved: IconCheck, Pending: IconClock, Rejected: IconX };

export default function StudentGatePass() {
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ reason: '', outTime: '', expectedIn: '', guardian: '', type: 'Day Pass' });

  const handleSubmit = () => {
    const newReq = {
      id: requests.length + 1,
      date: new Date().toISOString().split('T')[0],
      reason: form.reason,
      status: 'Pending',
      outTime: form.outTime,
      inTime: form.expectedIn,
      guardian: form.guardian,
    };
    setRequests([newReq, ...requests]);
    setModalOpen(false);
    setForm({ reason: '', outTime: '', expectedIn: '', guardian: '', type: 'Day Pass' });
  };

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconRoute size={28} color="white" />
          <div>
            <Title order={3} color="white">Gate Pass</Title>
            <Text size="sm" color="white" opacity={0.8}>Request gate passes for hostel/college exit</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Requests</Text>
          <Text fw={700} size="xl">{requests.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Approved</Text>
          <Text fw={700} size="xl" color="green">{requests.filter(r => r.status === 'Approved').length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Pending</Text>
          <Text fw={700} size="xl" color="yellow">{requests.filter(r => r.status === 'Pending').length}</Text>
        </Paper>
      </SimpleGrid>

      <Group position="apart">
        <Text fw={700}>Gate Pass Requests</Text>
        <Button leftSection={<IconPlus size={16} />} size="sm" onClick={() => setModalOpen(true)}>
          New Request
        </Button>
      </Group>

      <Paper withBorder radius={0}>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Date</Table.Th>
              <Table.Th>Reason</Table.Th>
              <Table.Th>Out Time</Table.Th>
              <Table.Th>Expected In</Table.Th>
              <Table.Th>Guardian</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {requests.map(r => {
              const StatusIcon = statusIcon[r.status];
              return (
                <Table.Tr key={r.id}>
                  <Table.Td>{r.date}</Table.Td>
                  <Table.Td>{r.reason}</Table.Td>
                  <Table.Td>{r.outTime}</Table.Td>
                  <Table.Td>{r.inTime}</Table.Td>
                  <Table.Td>{r.guardian}</Table.Td>
                  <Table.Td ta="center">
                    <Badge color={statusColor[r.status]} variant="light" leftSection={<StatusIcon size={12} />}>
                      {r.status}
                    </Badge>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Paper>

      <Modal opened={modalOpen} onClose={() => setModalOpen(false)} title="New Gate Pass Request" size="md">
        <Stack spacing="md">
          <Select
            label="Pass Type"
            data={['Day Pass', 'Night Pass', 'Weekend Pass']}
            value={form.type}
            onChange={(v) => setForm({ ...form, type: v })}
          />
          <TextInput
            label="Reason"
            placeholder="Enter reason for gate pass"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
          <SimpleGrid cols={2}>
            <TextInput
              label="Out Time"
              placeholder="e.g., 10:00 AM"
              value={form.outTime}
              onChange={(e) => setForm({ ...form, outTime: e.target.value })}
            />
            <TextInput
              label="Expected In Time"
              placeholder="e.g., 02:00 PM"
              value={form.expectedIn}
              onChange={(e) => setForm({ ...form, expectedIn: e.target.value })}
            />
          </SimpleGrid>
          <TextInput
            label="Guardian Contact"
            placeholder="Guardian name and phone"
            value={form.guardian}
            onChange={(e) => setForm({ ...form, guardian: e.target.value })}
          />
          <Group position="right">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button leftSection={<IconSend size={14} />} onClick={handleSubmit}>Submit Request</Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
