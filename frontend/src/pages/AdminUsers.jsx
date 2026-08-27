import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Button, TextInput, Select, Modal, Alert
} from '@mantine/core';
import { IconPlus, IconUser } from '@tabler/icons-react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    apiFetch('/api/admin/users').then(r => r.json()).then(d => { setUsers(d); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch('/api/admin/users', { method: 'POST', body: JSON.stringify(form) });
    const d = await res.json();
    if (res.ok) { setMsg('User created!'); setShowForm(false); setForm({ name: '', email: '', password: '', role: 'STUDENT' }); load(); }
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>User Management</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} onClick={() => setShowForm(true)}>Add User</Button>
      </Group>

      {msg && <Alert color={msg.includes('!') ? 'green' : 'red'} radius={0} onClose={() => setMsg('')}>{msg}</Alert>}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="Create New User" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <TextInput label="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.currentTarget.value })} radius={0} required />
            <TextInput label="Email" value={form.email} onChange={e => setForm({ ...form, email: e.currentTarget.value })} radius={0} required />
            <TextInput label="Password" value={form.password} onChange={e => setForm({ ...form, password: e.currentTarget.value })} radius={0} required />
            <Select label="Role" data={['STUDENT', 'FACULTY', 'ADMIN', 'PARENT'].map(r => ({ value: r, label: r }))} value={form.role} onChange={v => setForm({ ...form, role: v })} radius={0} />
            <Button type="submit" loading={submitting} radius={0} color="green">Create User</Button>
          </Stack>
        </form>
      </Modal>

      <Paper withBorder radius={0}>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Name</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Created</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {users.map((u, i) => (
              <Table.Tr key={u.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td fw={500}>{u.name}</Table.Td>
                <Table.Td>{u.email}</Table.Td>
                <Table.Td>
                  <Badge color={u.role === 'ADMIN' ? 'orange' : u.role === 'FACULTY' ? 'teal' : u.role === 'PARENT' ? 'violet' : 'blue'} variant="light">{u.role}</Badge>
                </Table.Td>
                <Table.Td size="sm" color="dimmed">{new Date(u.createdAt).toLocaleDateString()}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
