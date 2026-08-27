import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Button, TextInput,
  Select, Textarea, Modal, Alert
} from '@mantine/core';
import { IconPlus, IconBell } from '@tabler/icons-react';

export default function AdminNotices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', priority: 'NORMAL', targetRole: 'ALL' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    apiFetch('/api/exams/notices')
      .then(r => r.json())
      .then(d => { setNotices(d); setLoading(false); })
      .catch(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch('/api/exams/notices', { method: 'POST', body: JSON.stringify(form) });
    const d = await res.json();
    if (res.ok) { setMsg('Notice published!'); setShowForm(false); setForm({ title: '', content: '', priority: 'NORMAL', targetRole: 'ALL' }); load(); }
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  const PRIORITY_COLORS = { LOW: 'gray', NORMAL: 'blue', HIGH: 'orange', URGENT: 'red' };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Notice Board</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} onClick={() => setShowForm(true)}>Post Notice</Button>
      </Group>

      {msg && <Alert color={msg.includes('!') ? 'green' : 'red'} radius={0} onClose={() => setMsg('')}>{msg}</Alert>}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="New Notice" size="lg" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <TextInput label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.currentTarget.value })} radius={0} required />
            <Textarea label="Content" value={form.content} onChange={e => setForm({ ...form, content: e.currentTarget.value })} rows={5} radius={0} required />
            <Group>
              <Select label="Priority" data={['LOW', 'NORMAL', 'HIGH', 'URGENT'].map(p => ({ value: p, label: p }))} value={form.priority} onChange={v => setForm({ ...form, priority: v })} radius={0} />
              <Select label="Target" data={['ALL', 'STUDENT', 'FACULTY', 'PARENT'].map(r => ({ value: r, label: r }))} value={form.targetRole} onChange={v => setForm({ ...form, targetRole: v })} radius={0} />
            </Group>
            <Button type="submit" loading={submitting} radius={0} color="green">Publish</Button>
          </Stack>
        </form>
      </Modal>

      {notices.length === 0 ? (
        <Paper withBorder radius={0} p="md" ta="center">
          <Text size="sm" color="dimmed">No notices yet.</Text>
        </Paper>
      ) : (
        notices.map(n => (
          <Paper key={n.id} withBorder radius={0}>
            <Group position="apart" p="sm" style={{ borderBottom: '1px solid #f1f3f5' }}>
              <Group spacing="sm">
                <IconBell size={16} color={PRIORITY_COLORS[n.priority]} />
                <Text fw={600}>{n.title}</Text>
                <Badge color={PRIORITY_COLORS[n.priority]} variant="light" size="sm">{n.priority}</Badge>
                <Badge variant="outline" size="sm">{n.targetRole}</Badge>
              </Group>
              <Text size="xs" color="dimmed">{new Date(n.createdAt).toLocaleDateString()}</Text>
            </Group>
            <Text p="md" size="sm">{n.content}</Text>
          </Paper>
        ))
      )}
    </Stack>
  );
}
