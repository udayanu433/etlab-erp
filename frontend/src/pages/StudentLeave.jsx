import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Box, Button, TextInput,
  Textarea, Select, Modal, Alert
} from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

const STATUS_COLORS = { PENDING: 'yellow', APPROVED: 'green', REJECTED: 'red' };

export default function StudentLeave() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fromDate: '', toDate: '', reason: '', type: 'CASUAL' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    apiFetch('/api/exams/leaves')
      .then(r => r.json())
      .then(d => { setLeaves(d); setLoading(false); })
      .catch(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch('/api/exams/leaves', { method: 'POST', body: JSON.stringify(form) });
    const d = await res.json();
    if (res.ok) { setMsg('Leave request submitted!'); setShowForm(false); setForm({ fromDate: '', toDate: '', reason: '', type: 'CASUAL' }); load(); }
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Leave Requests</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} onClick={() => setShowForm(true)}>Apply for Leave</Button>
      </Group>

      {msg && <Alert color={msg.includes('!') ? 'green' : 'red'} radius={0} onClose={() => setMsg('')}>{msg}</Alert>}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="New Leave Request" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <Select label="Leave Type" data={['CASUAL', 'MEDICAL', 'ON_DUTY'].map(t => ({ value: t, label: t }))} value={form.type} onChange={v => setForm({ ...form, type: v })} radius={0} />
            <TextInput label="From Date" type="date" value={form.fromDate} onChange={e => setForm({ ...form, fromDate: e.currentTarget.value })} radius={0} required />
            <TextInput label="To Date" type="date" value={form.toDate} onChange={e => setForm({ ...form, toDate: e.currentTarget.value })} radius={0} />
            <Textarea label="Reason" value={form.reason} onChange={e => setForm({ ...form, reason: e.currentTarget.value })} rows={4} radius={0} required />
            <Button type="submit" loading={submitting} radius={0} color="green">Submit Request</Button>
          </Stack>
        </form>
      </Modal>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">My Leave Requests ({leaves.length})</Text>
        </Box>
        {leaves.length === 0 ? (
          <Text p="md" size="sm" color="dimmed" ta="center">No leave requests yet.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th>From</Table.Th>
                <Table.Th>To</Table.Th>
                <Table.Th>Reason</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Remarks</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {leaves.map((l, i) => (
                <Table.Tr key={l.id}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td><Badge variant="light">{l.type}</Badge></Table.Td>
                  <Table.Td size="sm">{new Date(l.fromDate).toLocaleDateString()}</Table.Td>
                  <Table.Td size="sm">{new Date(l.toDate).toLocaleDateString()}</Table.Td>
                  <Table.Td size="sm">{l.reason?.substring(0, 40)}{l.reason?.length > 40 ? '...' : ''}</Table.Td>
                  <Table.Td><Badge color={STATUS_COLORS[l.status]} variant="light">{l.status}</Badge></Table.Td>
                  <Table.Td size="sm" color="dimmed">{l.remarks || '-'}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}

