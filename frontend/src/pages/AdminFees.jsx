import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button, TextInput,
  NumberInput, Select, Textarea, Modal, Alert, Progress
} from '@mantine/core';
import { IconPlus, IconCoin } from '@tabler/icons-react';

export default function AdminFees() {
  const [data, setData] = useState(null);
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', amount: '', semester: '', description: '', dueDate: '' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    Promise.all([
      apiFetch('/api/fees/overview').then(r => r.json()),
      apiFetch('/api/fees/structures').then(r => r.json())
    ]).then(([o, s]) => { setData(o); setStructures(s); setLoading(false); })
      .catch(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch('/api/fees/structures', {
      method: 'POST',
      body: JSON.stringify({ ...form, amount: parseFloat(form.amount), semester: form.semester ? parseInt(form.semester) : null })
    });
    const d = await res.json();
    if (res.ok) { setMsg('Fee structure created!'); setShowForm(false); setForm({ name: '', amount: '', semester: '', description: '', dueDate: '' }); load(); }
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Fee Management</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} onClick={() => setShowForm(true)}>Add Fee Structure</Button>
      </Group>

      {msg && <Alert color={msg.includes('!') ? 'green' : 'red'} radius={0} onClose={() => setMsg('')}>{msg}</Alert>}

      {/* Stats */}
      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="green">₹{data?.totalCollected?.toLocaleString() || 0}</Text>
          <Text size="xs" color="dimmed">Total Collected</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="red">₹{data?.totalDue?.toLocaleString() || 0}</Text>
          <Text size="xs" color="dimmed">Total Due</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="blue">{data?.totalStudents || 0}</Text>
          <Text size="xs" color="dimmed">Students</Text>
        </Paper>
      </SimpleGrid>

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="New Fee Structure" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <TextInput label="Fee Name" placeholder="e.g. Tuition Fee S5" value={form.name} onChange={e => setForm({ ...form, name: e.currentTarget.value })} radius={0} required />
            <NumberInput label="Amount (₹)" value={form.amount ? parseFloat(form.amount) : undefined} onChange={v => setForm({ ...form, amount: v })} radius={0} required min={0} />
            <NumberInput label="Semester" value={form.semester ? parseInt(form.semester) : undefined} onChange={v => setForm({ ...form, semester: v })} radius={0} min={1} max={8} />
            <TextInput label="Due Date" type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.currentTarget.value })} radius={0} />
            <Textarea label="Description" value={form.description} onChange={e => setForm({ ...form, description: e.currentTarget.value })} radius={0} rows={2} />
            <Button type="submit" loading={submitting} radius={0} color="green">Create</Button>
          </Stack>
        </form>
      </Modal>

      {/* Fee Structures */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Fee Structures ({structures.length})</Text>
        </Box>
        {structures.length === 0 ? (
          <Text p="md" size="sm" color="dimmed">No fee structures created yet.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Name</Table.Th>
                <Table.Th>Amount</Table.Th>
                <Table.Th>Semester</Table.Th>
                <Table.Th>Due Date</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {structures.map((s, i) => (
                <Table.Tr key={s.id}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td fw={500}>{s.name}</Table.Td>
                  <Table.Td><Badge color="green" variant="light">₹{s.amount.toLocaleString()}</Badge></Table.Td>
                  <Table.Td>{s.semester || 'All'}</Table.Td>
                  <Table.Td size="sm" color="dimmed">{s.dueDate ? new Date(s.dueDate).toLocaleDateString() : '-'}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>

      {/* Student Fee Overview */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
          <Text color="white" fw={700} size="sm">Student Fee Overview</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Name</Table.Th>
              <Table.Th>Roll Number</Table.Th>
              <Table.Th>Department</Table.Th>
              <Table.Th ta="center">Paid</Table.Th>
              <Table.Th ta="center">Due</Table.Th>
              <Table.Th>Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data?.overview?.map((s, i) => (
              <Table.Tr key={s.studentId}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td fw={500}>{s.name}</Table.Td>
                <Table.Td><Badge variant="light">{s.rollNumber}</Badge></Table.Td>
                <Table.Td><Badge variant="outline">{s.department}</Badge></Table.Td>
                <Table.Td ta="center" color="green">₹{s.totalPaid.toLocaleString()}</Table.Td>
                <Table.Td ta="center" color={s.totalDue > 0 ? 'red' : 'green'}>₹{s.totalDue.toLocaleString()}</Table.Td>
                <Table.Td>
                  <Badge color={s.totalDue > 0 ? 'red' : 'green'} variant="light">
                    {s.totalDue > 0 ? 'DUE' : 'CLEARED'}
                  </Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}

