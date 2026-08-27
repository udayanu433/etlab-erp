import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Box, Button, TextInput,
  NumberInput, Select, Modal, Alert
} from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

export default function AdminExams() {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', courseId: '', semester: '5', examDate: '', startTime: '', endTime: '', venue: '', maxMarks: '100', passingMarks: '40' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    Promise.all([apiFetch('/api/exams').then(r => r.json()), apiFetch('/api/admin/courses').then(r => r.json())])
      .then(([e, c]) => { setExams(e); setCourses(c); setLoading(false); })
      .catch(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch('/api/exams', { method: 'POST', body: JSON.stringify(form) });
    const d = await res.json();
    if (res.ok) { setMsg('Exam created!'); setShowForm(false); setForm({ name: '', courseId: '', semester: '5', examDate: '', startTime: '', endTime: '', venue: '', maxMarks: '100', passingMarks: '40' }); load(); }
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Exam Management</Title>
        <Button leftSection={<IconPlus size={16} />} radius={0} onClick={() => setShowForm(true)}>Create Exam</Button>
      </Group>

      {msg && <Alert color={msg.includes('!') ? 'green' : 'red'} radius={0} onClose={() => setMsg('')}>{msg}</Alert>}

      <Modal opened={showForm} onClose={() => setShowForm(false)} title="New Exam" size="lg" radius={0}>
        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <TextInput label="Exam Name" placeholder="e.g. End Semester Examination" value={form.name} onChange={e => setForm({ ...form, name: e.currentTarget.value })} radius={0} required />
            <Select label="Course" data={courses.map(c => ({ value: String(c.id), label: `${c.code} - ${c.name}` }))} value={form.courseId || null} onChange={v => setForm({ ...form, courseId: v })} radius={0} required searchable />
            <Group>
              <NumberInput label="Semester" value={parseInt(form.semester)} onChange={v => setForm({ ...form, semester: String(v) })} min={1} max={8} radius={0} style={{ width: 100 }} />
              <TextInput label="Exam Date" type="date" value={form.examDate} onChange={e => setForm({ ...form, examDate: e.currentTarget.value })} radius={0} />
            </Group>
            <Group>
              <TextInput label="Start Time" type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.currentTarget.value })} radius={0} />
              <TextInput label="End Time" type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.currentTarget.value })} radius={0} />
            </Group>
            <TextInput label="Venue" value={form.venue} onChange={e => setForm({ ...form, venue: e.currentTarget.value })} radius={0} />
            <Group>
              <NumberInput label="Max Marks" value={parseInt(form.maxMarks)} onChange={v => setForm({ ...form, maxMarks: String(v) })} min={1} radius={0} style={{ width: 120 }} />
              <NumberInput label="Passing Marks" value={parseInt(form.passingMarks)} onChange={v => setForm({ ...form, passingMarks: String(v) })} min={1} radius={0} style={{ width: 120 }} />
            </Group>
            <Button type="submit" loading={submitting} radius={0} color="green">Create Exam</Button>
          </Stack>
        </form>
      </Modal>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Examinations ({exams.length})</Text>
        </Box>
        {exams.length === 0 ? (
          <Text p="md" size="sm" color="dimmed">No exams created yet.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Exam</Table.Th>
                <Table.Th>Course</Table.Th>
                <Table.Th>Date</Table.Th>
                <Table.Th>Time</Table.Th>
                <Table.Th>Venue</Table.Th>
                <Table.Th>Max Marks</Table.Th>
                <Table.Th>Pass Marks</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {exams.map((e, i) => (
                <Table.Tr key={e.id}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td fw={500}>{e.name}</Table.Td>
                  <Table.Td><Badge color="blue" variant="light">{e.course?.code}</Badge></Table.Td>
                  <Table.Td size="sm">{e.examDate ? new Date(e.examDate).toLocaleDateString() : '-'}</Table.Td>
                  <Table.Td size="sm">{e.startTime && e.endTime ? `${e.startTime} - ${e.endTime}` : '-'}</Table.Td>
                  <Table.Td size="sm">{e.venue || '-'}</Table.Td>
                  <Table.Td ta="center">{e.maxMarks}</Table.Td>
                  <Table.Td ta="center">{e.passingMarks}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}


