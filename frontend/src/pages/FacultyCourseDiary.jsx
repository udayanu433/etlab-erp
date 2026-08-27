import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Box, Select, TextInput, Textarea, Button, Alert
} from '@mantine/core';
import { IconFileText, IconPlus } from '@tabler/icons-react';

export default function FacultyCourseDiary() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ topic: '', hoursTaken: 1, remarks: '' });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiFetch('/api/faculty/courses')
      .then(r => r.json())
      .then(d => { setCourses(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const loadEntries = async (courseId) => {
    setSelectedCourse(courseId);
    if (!courseId) { setEntries([]); return; }
    const res = await apiFetch(`/api/faculty/course-diary?courseId=${courseId}`);
    const d = await res.json();
    setEntries(d);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    const res = await apiFetch('/api/faculty/course-diary', {
      method: 'POST',
      body: JSON.stringify({ courseId: parseInt(selectedCourse), ...form })
    });
    const d = await res.json();
    if (res.ok) {
      setMsg('Entry added!');
      setShowForm(false);
      setForm({ topic: '', hoursTaken: 1, remarks: '' });
      loadEntries(selectedCourse);
    } else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Course Diary</Title>
        {selectedCourse && (
          <Button leftSection={<IconPlus size={16} />} radius={0} size="sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Add Entry'}
          </Button>
        )}
      </Group>

      {msg && <Alert color={msg.includes('success') ? 'green' : 'red'} radius={0}>{msg}</Alert>}

      <Paper p="md" withBorder radius={0}>
        <Select
          label="Select Course"
          placeholder="Choose a course"
          data={courses.map(c => ({ value: String(c.courseId), label: `${c.courseCode} - ${c.courseName}` }))}
          value={selectedCourse ? String(selectedCourse) : null}
          onChange={v => loadEntries(v)}
          radius={0}
        />
      </Paper>

      {showForm && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
            <Text color="white" fw={700} size="sm">New Entry</Text>
          </Box>
          <form onSubmit={handleSubmit} style={{ padding: 16 }}>
            <Stack spacing="md">
              <TextInput
                label="Topic Covered"
                value={form.topic}
                onChange={e => setForm({ ...form, topic: e.currentTarget.value })}
                radius={0}
                required
              />
              <Group>
                <div>
                  <Text size="xs" fw={500} mb={4}>Hours Taken</Text>
                  <input
                    type="number"
                    min={1}
                    value={form.hoursTaken}
                    onChange={e => setForm({ ...form, hoursTaken: parseInt(e.target.value) || 1 })}
                    style={{ border: '1px solid #ced4da', borderRadius: 3, padding: '6px 10px', fontSize: 13, width: 80 }}
                  />
                </div>
              </Group>
              <Textarea
                label="Remarks"
                value={form.remarks}
                onChange={e => setForm({ ...form, remarks: e.currentTarget.value })}
                rows={3}
                radius={0}
              />
              <Button type="submit" loading={submitting} radius={0} color="green" size="sm">
                Add Entry
              </Button>
            </Stack>
          </form>
        </Paper>
      )}

      {entries.length > 0 && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
            <Text color="white" fw={700} size="sm">Course Diary Entries ({entries.length})</Text>
          </Box>
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Date</Table.Th>
                <Table.Th>Topic</Table.Th>
                <Table.Th ta="center">Hours</Table.Th>
                <Table.Th>Remarks</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {entries.map((e, i) => (
                <Table.Tr key={e.id}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td size="sm" color="dimmed">{new Date(e.date).toLocaleDateString()}</Table.Td>
                  <Table.Td fw={500}>{e.topic}</Table.Td>
                  <Table.Td ta="center"><Badge variant="light">{e.hoursTaken}h</Badge></Table.Td>
                  <Table.Td size="sm" color="dimmed">{e.remarks || '-'}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      )}

      {selectedCourse && entries.length === 0 && !showForm && (
        <Paper withBorder radius={0} p="md" ta="center">
          <Text size="sm" color="dimmed">No entries yet. Start by adding one.</Text>
        </Paper>
      )}
    </Stack>
  );
}
