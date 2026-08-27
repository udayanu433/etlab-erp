import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Badge, Group, Stack, Button, TextInput, Select, Modal, Alert } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', departmentId: '' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    Promise.all([apiFetch('/api/admin/courses').then(r => r.json()), apiFetch('/api/admin/departments').then(r => r.json())])
      .then(([c, d]) => { setCourses(c); setDepartments(d); setLoading(false); })
      .catch(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const body = { code: form.code, name: form.name };
    if (form.departmentId) body.departmentId = parseInt(form.departmentId);
    const res = await apiFetch('/api/admin/courses', { method: 'POST', body: JSON.stringify(body) });
    const d = await res.json();
    if (res.ok) { setMsg('Course created!'); setShowForm(false); setForm({ code: '', name: '', departmentId: '' }); load(); }
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Courses</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} onClick={() => setShowForm(true)}>Add Course</Button>
      </Group>
      {msg && <Alert color={msg.includes('!') ? 'green' : 'red'} radius={0}>{msg}</Alert>}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="New Course" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <TextInput label="Course Code" placeholder="e.g. CS301" value={form.code} onChange={e => setForm({ ...form, code: e.currentTarget.value })} radius={0} required />
            <TextInput label="Course Name" value={form.name} onChange={e => setForm({ ...form, name: e.currentTarget.value })} radius={0} required />
            <Select label="Department" placeholder="Optional" data={departments.map(d => ({ value: String(d.id), label: `${d.code} - ${d.name}` }))} value={form.departmentId || null} onChange={v => setForm({ ...form, departmentId: v })} radius={0} clearable />
            <Button type="submit" loading={submitting} radius={0} color="green">Create</Button>
          </Stack>
        </form>
      </Modal>

      <Paper withBorder radius={0}>
        <Table striped>
          <Table.Thead><Table.Tr><Table.Th>#</Table.Th><Table.Th>Code</Table.Th><Table.Th>Name</Table.Th><Table.Th>Department</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {courses.map((c, i) => (
              <Table.Tr key={c.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td><Badge color="blue" variant="light">{c.code}</Badge></Table.Td>
                <Table.Td fw={500}>{c.name}</Table.Td>
                <Table.Td><Badge variant="outline">{c.department?.code || 'General'}</Badge></Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
