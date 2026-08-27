import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Box, Select, NumberInput, Button, Alert
} from '@mantine/core';
import { IconChartBar } from '@tabler/icons-react';

export default function FacultyMarks() {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [examName, setExamName] = useState('Series 1');
  const [maxMarks, setMaxMarks] = useState(50);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const EXAM_TYPES = ['Series 1', 'Series 2', 'Assignment 1', 'Assignment 2'];

  useEffect(() => {
    apiFetch('/api/faculty/courses')
      .then(r => r.json())
      .then(d => { setCourses(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const loadStudents = async (courseId) => {
    setSelectedCourse(courseId);
    setMsg('');
    if (!courseId) { setStudents([]); return; }
    const res = await apiFetch(`/api/faculty/students?courseId=${courseId}`);
    const d = await res.json();
    setStudents(d);
    const initial = {};
    d.forEach(s => { initial[s.studentId] = 0; });
    setMarks(initial);
  };

  const submitMarks = async () => {
    setSubmitting(true);
    setMsg('');
    const records = Object.entries(marks).map(([studentId, obtained]) => ({
      studentId: parseInt(studentId),
      courseId: parseInt(selectedCourse),
      examName,
      marksObtained: parseFloat(obtained),
      maxMarks: parseFloat(maxMarks)
    }));
    const res = await apiFetch('/api/faculty/marks', {
      method: 'POST',
      body: JSON.stringify({ records })
    });
    const d = await res.json();
    if (res.ok) setMsg('Marks submitted successfully!');
    else setMsg(d.message || 'Failed');
    setSubmitting(false);
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Marks Entry</Title>

      {msg && <Alert color={msg.includes('success') ? 'green' : 'red'} radius={0}>{msg}</Alert>}

      <Paper p="md" withBorder radius={0}>
        <Group spacing="md">
          <Select
            label="Select Course"
            placeholder="Choose a course"
            data={courses.map(c => ({ value: String(c.courseId), label: `${c.courseCode} - ${c.courseName}` }))}
            value={selectedCourse ? String(selectedCourse) : null}
            onChange={v => loadStudents(v)}
            radius={0}
            style={{ flex: 1 }}
          />
          <Select
            label="Exam Type"
            data={EXAM_TYPES.map(e => ({ value: e, label: e }))}
            value={examName}
            onChange={v => setExamName(v)}
            radius={0}
          />
          <NumberInput
            label="Max Marks"
            value={maxMarks}
            onChange={v => setMaxMarks(v || 50)}
            min={1}
            radius={0}
            style={{ width: 100 }}
          />
        </Group>
      </Paper>

      {students.length > 0 && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
            <Group position="apart">
              <Text color="white" fw={700} size="sm">Enter Marks for {examName} (Max: {maxMarks})</Text>
              <Button size="xs" radius={0} color="green" loading={submitting} onClick={submitMarks}>
                Submit Marks
              </Button>
            </Group>
          </Box>
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Roll Number</Table.Th>
                <Table.Th>Name</Table.Th>
                <Table.Th ta="center">Marks Obtained</Table.Th>
                <Table.Th ta="center">Percentage</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {students.map((s, i) => {
                const pct = maxMarks > 0 ? Math.round((marks[s.studentId] / maxMarks) * 100) : 0;
                return (
                  <Table.Tr key={s.studentId}>
                    <Table.Td>{i + 1}</Table.Td>
                    <Table.Td><Badge variant="light">{s.rollNumber}</Badge></Table.Td>
                    <Table.Td>{s.name}</Table.Td>
                    <Table.Td ta="center">
                      <NumberInput
                        value={marks[s.studentId] || 0}
                        onChange={v => setMarks(prev => ({ ...prev, [s.studentId]: v || 0 }))}
                        min={0}
                        max={maxMarks}
                        radius={0}
                        size="xs"
                        style={{ width: 100, margin: '0 auto' }}
                      />
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color={pct >= 80 ? 'green' : pct >= 60 ? 'yellow' : 'red'} variant="light">
                        {pct}%
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </Paper>
      )}
    </Stack>
  );
}
