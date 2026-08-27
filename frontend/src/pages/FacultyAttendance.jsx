import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Box, Select, Button, Alert
} from '@mantine/core';
import { IconClipboardCheck } from '@tabler/icons-react';

export default function FacultyAttendance() {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiFetch('/api/faculty/dashboard-data')
      .then(r => r.json())
      .then(d => { setCourses(d.courses || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const loadStudents = async (courseId) => {
    setSelectedCourse(courseId);
    setMsg('');
    if (!courseId) { setStudents([]); return; }
    const res = await apiFetch(`/api/faculty/course/${courseId}/students`);
    const payload = await res.json();
    const d = (payload.students || []).map(student => ({ ...student, studentId: student.id }));
    setStudents(d);
    const initial = {};
    d.forEach(s => { initial[s.studentId] = 'PRESENT'; });
    setAttendance(initial);
  };

  const toggle = (studentId) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'PRESENT' ? 'ABSENT' : 'PRESENT'
    }));
  };

  const submitAttendance = async () => {
    setSubmitting(true);
    setMsg('');
    const records = Object.entries(attendance).map(([studentId, status]) => ({
      studentId: parseInt(studentId),
      courseId: parseInt(selectedCourse),
      date,
      status
    }));
    const res = await apiFetch('/api/faculty/attendance/mark', {
      method: 'POST',
      body: JSON.stringify({ records })
    });
    const d = await res.json();
    if (res.ok) setMsg('Attendance submitted successfully!');
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Mark Attendance</Title>

      {msg && <Alert color={msg.includes('success') ? 'green' : 'red'} radius={0}>{msg}</Alert>}

      <Paper p="md" withBorder radius={0}>
        <Group spacing="md">
          <Select
            label="Select Course"
            placeholder="Choose a course"
            data={courses.map(c => ({ value: String(c.id), label: `${c.code} - ${c.name}` }))}
            value={selectedCourse ? String(selectedCourse) : null}
            onChange={v => loadStudents(v)}
            radius={0}
            style={{ flex: 1 }}
          />
          <div>
            <Text size="xs" fw={500} mb={4}>Date</Text>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              style={{ border: '1px solid #ced4da', borderRadius: 3, padding: '6px 10px', fontSize: 13 }}
            />
          </div>
        </Group>
      </Paper>

      {students.length > 0 && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
            <Group position="apart">
              <Text color="white" fw={700} size="sm">Students ({students.length})</Text>
              <Button size="xs" radius={0} color="green" loading={submitting} onClick={submitAttendance}>
                Submit Attendance
              </Button>
            </Group>
          </Box>
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Roll Number</Table.Th>
                <Table.Th>Name</Table.Th>
                <Table.Th ta="center">Status</Table.Th>
                <Table.Th ta="center">Action</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {students.map((s, i) => (
                <Table.Tr key={s.studentId}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td><Badge variant="light">{s.rollNumber}</Badge></Table.Td>
                  <Table.Td>{s.name}</Table.Td>
                  <Table.Td ta="center">
                    <Badge color={attendance[s.studentId] === 'PRESENT' ? 'green' : 'red'} variant="light">
                      {attendance[s.studentId]}
                    </Badge>
                  </Table.Td>
                  <Table.Td ta="center">
                    <Button
                      size="xs"
                      radius={0}
                      variant="light"
                      color={attendance[s.studentId] === 'PRESENT' ? 'red' : 'green'}
                      onClick={() => toggle(s.studentId)}
                    >
                      Toggle
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      )}
    </Stack>
  );
}
