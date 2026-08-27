import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Badge, Group, Stack, Box, TextInput, Textarea,
  Select, Button, Alert, Modal
} from '@mantine/core';
import { IconAlertCircle, IconPlus } from '@tabler/icons-react';

const CATEGORIES = ['Academic', 'Infrastructure', 'Hostel', 'Transport', 'Examination', 'Other'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const STATUS_COLORS = { PENDING: 'yellow', IN_PROGRESS: 'blue', RESOLVED: 'green', CLOSED: 'gray' };
const PRIORITY_COLORS = { LOW: 'gray', MEDIUM: 'blue', HIGH: 'orange', URGENT: 'red' };

export default function StudentGrievance() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '', category: 'Academic', priority: 'MEDIUM' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch('/api/student-portal/grievances')
      .then(r => r.json())
      .then(d => setGrievances(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    const res = await apiFetch('/api/student-portal/grievances', { method: 'POST', body: JSON.stringify(form) });
    const d = await res.json();
    if (res.ok) {
      setMsg('Grievance submitted successfully!');
      setShowForm(false);
      setForm({ subject: '', description: '', category: 'Academic', priority: 'MEDIUM' });
      load();
    } else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Grievance / Complaint Portal</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} color="blue" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Grievance'}
        </Button>
      </Group>

      {msg && (
        <Alert color={msg.includes('success') ? 'green' : 'red'} radius={0}>{msg}</Alert>
      )}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="Submit New Grievance" size="md" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <Select
              label="Category"
              data={CATEGORIES.map(c => ({ value: c, label: c }))}
              value={form.category}
              onChange={v => setForm({ ...form, category: v })}
              radius={0}
              required
            />
            <Select
              label="Priority"
              data={PRIORITIES.map(p => ({ value: p, label: p }))}
              value={form.priority}
              onChange={v => setForm({ ...form, priority: v })}
              radius={0}
            />
            <TextInput
              label="Subject"
              placeholder="Brief subject of your grievance"
              value={form.subject}
              onChange={e => setForm({ ...form, subject: e.currentTarget.value })}
              radius={0}
              required
            />
            <Textarea
              label="Description"
              placeholder="Describe your grievance in detail..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.currentTarget.value })}
              rows={5}
              radius={0}
              required
            />
            <Button type="submit" loading={submitting} radius={0} color="green">
              Submit Grievance
            </Button>
          </Stack>
        </form>
      </Modal>

      {grievances.length === 0 ? (
        <Paper withBorder radius={0} p="md" ta="center">
          <Text size="sm" color="dimmed">No grievances submitted yet.</Text>
        </Paper>
      ) : (
        grievances.map(g => (
          <Paper key={g.id} withBorder radius={0}>
            <Group position="apart" p="sm" style={{ borderBottom: '1px solid #f1f3f5' }}>
              <Group spacing="sm">
                <Text fw={600} size="sm">{g.subject}</Text>
                <Badge color={STATUS_COLORS[g.status]} variant="light">{g.status}</Badge>
                <Badge color={PRIORITY_COLORS[g.priority]} variant="light">{g.priority}</Badge>
              </Group>
              <Text size="xs" color="dimmed">{new Date(g.createdAt).toLocaleDateString()}</Text>
            </Group>
            <Box p="md">
              <Badge size="xs" variant="outline" mb="xs">{g.category}</Badge>
              <Text size="sm">{g.description}</Text>
              {g.response && (
                <Paper mt="md" p="sm" radius={0} style={{ backgroundColor: '#ebf5fb', border: '1px solid #aed6f1' }}>
                  <Text size="xs" fw={700} color="blue" mb={4}>Response:</Text>
                  <Text size="sm">{g.response}</Text>
                </Paper>
              )}
            </Box>
          </Paper>
        ))
      )}
    </Stack>
  );
}
