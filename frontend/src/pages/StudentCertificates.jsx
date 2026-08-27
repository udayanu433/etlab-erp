import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Box, TextInput, Textarea,
  NumberInput, Select, Button, Alert, Modal
} from '@mantine/core';
import { IconFileUpload, IconPlus } from '@tabler/icons-react';

const CERT_TYPES = ['Bonafide', 'CourseCompletion', 'Transfer', 'Migration', 'Character'];
const STATUS_COLORS = { PENDING: 'yellow', APPROVED: 'green', REJECTED: 'red', READY: 'blue' };

export default function StudentCertificates() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ certificateType: 'Bonafide', purpose: '', copies: 1 });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch('/api/student-portal/certificates')
      .then(r => r.json())
      .then(d => setCerts(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    const res = await apiFetch('/api/student-portal/certificates', { method: 'POST', body: JSON.stringify(form) });
    const d = await res.json();
    if (res.ok) {
      setMsg('Certificate request submitted!');
      setShowForm(false);
      setForm({ certificateType: 'Bonafide', purpose: '', copies: 1 });
      load();
    } else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Certificate Requests</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} color="blue" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Request'}
        </Button>
      </Group>

      {msg && (
        <Alert color={msg.includes('submitted') ? 'green' : 'red'} radius={0}>{msg}</Alert>
      )}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="New Certificate Request" size="md" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <Select
              label="Certificate Type"
              data={CERT_TYPES.map(t => ({ value: t, label: t }))}
              value={form.certificateType}
              onChange={v => setForm({ ...form, certificateType: v })}
              radius={0}
              required
            />
            <NumberInput
              label="Number of Copies"
              min={1} max={5}
              value={form.copies}
              onChange={v => setForm({ ...form, copies: v || 1 })}
              radius={0}
            />
            <Textarea
              label="Purpose"
              placeholder="State the purpose for requesting this certificate..."
              value={form.purpose}
              onChange={e => setForm({ ...form, purpose: e.currentTarget.value })}
              rows={3}
              radius={0}
              required
            />
            <Button type="submit" loading={submitting} radius={0} color="green">
              Submit Request
            </Button>
          </Stack>
        </form>
      </Modal>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
          <Text color="white" fw={700} size="sm">My Requests ({certs.length})</Text>
        </Box>
        {certs.length === 0 ? (
          <Text p="md" size="sm" color="dimmed" ta="center">No certificate requests yet.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th>Purpose</Table.Th>
                <Table.Th>Copies</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Remarks</Table.Th>
                <Table.Th>Date</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {certs.map((c, i) => (
                <Table.Tr key={c.id}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td fw={500}>{c.certificateType}</Table.Td>
                  <Table.Td>{c.purpose?.substring(0, 40)}{c.purpose?.length > 40 ? '...' : ''}</Table.Td>
                  <Table.Td ta="center">{c.copies}</Table.Td>
                  <Table.Td><Badge color={STATUS_COLORS[c.status] || 'gray'} variant="light">{c.status}</Badge></Table.Td>
                  <Table.Td size="sm" color="dimmed">{c.remarks || '-'}</Table.Td>
                  <Table.Td size="sm" color="dimmed">{new Date(c.createdAt).toLocaleDateString()}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}
