import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Badge, Group, Stack, Button, TextInput, Select, Modal, Alert } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

export default function AdminBatches() {
  const [batches, setBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', departmentId: '' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    Promise.all([apiFetch('/api/admin/batches').then(r => r.json()), apiFetch('/api/admin/departments').then(r => r.json())])
      .then(([b, d]) => { setBatches(b); setDepartments(d); setLoading(false); })
      .catch(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch('/api/admin/batches', { method: 'POST', body: JSON.stringify({ ...form, departmentId: parseInt(form.departmentId) }) });
    const d = await res.json();
    if (res.ok) { setMsg('Batch created!'); setShowForm(false); setForm({ name: '', departmentId: '' }); load(); }
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Batches</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} onClick={() => setShowForm(true)}>Add Batch</Button>
      </Group>
      {msg && <Alert color={msg.includes('!') ? 'green' : 'red'} radius={0}>{msg}</Alert>}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="New Batch" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <TextInput label="Batch Name" placeholder="e.g. 2022-2026" value={form.name} onChange={e => setForm({ ...form, name: e.currentTarget.value })} radius={0} required />
            <Select label="Department" data={departments.map(d => ({ value: String(d.id), label: `${d.code} - ${d.name}` }))} value={form.departmentId || null} onChange={v => setForm({ ...form, departmentId: v })} radius={0} required />
            <Button type="submit" loading={submitting} radius={0} color="green">Create</Button>
          </Stack>
        </form>
      </Modal>

      <Paper withBorder radius={0}>
        <Table striped>
          <Table.Thead><Table.Tr><Table.Th>#</Table.Th><Table.Th>Name</Table.Th><Table.Th>Department</Table.Th><Table.Th>Students</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {batches.map((b, i) => (
              <Table.Tr key={b.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td fw={500}>{b.name}</Table.Td>
                <Table.Td><Badge color="blue" variant="light">{b.department?.code || '-'}</Badge></Table.Td>
                <Table.Td>{b._count?.students || 0}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
