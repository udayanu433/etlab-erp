import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Badge, Group, Stack, Button, TextInput, Modal, Alert } from '@mantine/core';
import { IconPlus, IconBuilding } from '@tabler/icons-react';

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', name: '' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => { apiFetch('/api/admin/departments').then(r => r.json()).then(d => { setDepartments(d); setLoading(false); }).catch(() => setLoading(false)); };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch('/api/admin/departments', { method: 'POST', body: JSON.stringify(form) });
    const d = await res.json();
    if (res.ok) { setMsg('Department created!'); setShowForm(false); setForm({ code: '', name: '' }); load(); }
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Departments</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} onClick={() => setShowForm(true)}>Add Department</Button>
      </Group>
      {msg && <Alert color={msg.includes('!') ? 'green' : 'red'} radius={0}>{msg}</Alert>}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="New Department" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <TextInput label="Department Code" placeholder="e.g. CSE" value={form.code} onChange={e => setForm({ ...form, code: e.currentTarget.value })} radius={0} required />
            <TextInput label="Department Name" value={form.name} onChange={e => setForm({ ...form, name: e.currentTarget.value })} radius={0} required />
            <Button type="submit" loading={submitting} radius={0} color="green">Create</Button>
          </Stack>
        </form>
      </Modal>

      <Paper withBorder radius={0}>
        <Table striped>
          <Table.Thead><Table.Tr><Table.Th>#</Table.Th><Table.Th>Code</Table.Th><Table.Th>Name</Table.Th><Table.Th>Batches</Table.Th><Table.Th>Students</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {departments.map((d, i) => (
              <Table.Tr key={d.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td><Badge color="blue" variant="light">{d.code}</Badge></Table.Td>
                <Table.Td fw={500}>{d.name}</Table.Td>
                <Table.Td>{d._count?.batches || 0}</Table.Td>
                <Table.Td>{d._count?.students || 0}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
