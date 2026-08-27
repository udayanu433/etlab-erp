import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button, Checkbox, Alert, Divider
} from '@mantine/core';
import { IconClipboardData, IconCheck, IconClock, IconAlertTriangle, IconSend } from '@tabler/icons-react';

const COURSES = [
  { id: 1, code: 'CS301', name: 'Data Structures', credits: 4, type: 'Theory', faculty: 'Dr. Anand K', selected: true },
  { id: 2, code: 'CS301L', name: 'Data Structures Lab', credits: 1, type: 'Lab', faculty: 'Dr. Anand K', selected: true },
  { id: 3, code: 'CS302', name: 'Database Management Systems', credits: 4, type: 'Theory', faculty: 'Dr. Meera S', selected: true },
  { id: 4, code: 'CS302L', name: 'Database Systems Lab', credits: 1, type: 'Lab', faculty: 'Dr. Meera S', selected: true },
  { id: 5, code: 'CS303', name: 'Computer Networks', credits: 3, type: 'Theory', faculty: 'Prof. Ramesh P', selected: true },
  { id: 6, code: 'CS304', name: 'Operating Systems', credits: 3, type: 'Theory', faculty: 'Dr. Suresh M', selected: true },
  { id: 7, code: 'CS305', name: 'Theory of Computation', credits: 3, type: 'Theory', faculty: 'Prof. Lakshmi N', selected: true },
  { id: 8, code: 'HS301', name: 'Professional Communication', credits: 2, type: 'Elective', faculty: 'Dr. Shalini R', selected: false },
  { id: 9, code: 'MA301', name: 'Discrete Mathematics', credits: 3, type: 'Supporting', faculty: 'Dr. Prakash V', selected: true },
];

const typeColor = { Theory: 'blue', Lab: 'green', Elective: 'violet', Supporting: 'orange' };

export default function StudentSemesterRegistration() {
  const [courses, setCourses] = useState(COURSES);
  const [submitted, setSubmitted] = useState(false);

  const totalCredits = courses.filter(c => c.selected).reduce((s, c) => s + c.credits, 0);
  const selectedCount = courses.filter(c => c.selected).length;

  const toggleCourse = (id) => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, selected: !c.selected } : c));
  };

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconClipboardData size={28} color="white" />
          <div>
            <Title order={3} color="white">Semester Registration</Title>
            <Text size="sm" color="white" opacity={0.8}>Register courses for Semester 5 — 2026</Text>
          </div>
        </Group>
      </Paper>

      {submitted && (
        <Alert color="green" title="Registration Submitted" icon={<IconCheck size={16} />}>
          Your semester registration has been submitted successfully. Total credits: {totalCredits}
        </Alert>
      )}

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Available Courses</Text>
          <Text fw={700} size="xl">{courses.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Selected Courses</Text>
          <Text fw={700} size="xl" color="blue">{selectedCount}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Credits</Text>
          <Text fw={700} size="xl" color="green">{totalCredits}</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
          <Text color="white" fw={700} size="sm">Course Selection</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th ta="center" style={{ width: 40 }}>Select</Table.Th>
              <Table.Th>Code</Table.Th>
              <Table.Th>Course Name</Table.Th>
              <Table.Th ta="center">Credits</Table.Th>
              <Table.Th ta="center">Type</Table.Th>
              <Table.Th>Faculty</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {courses.map(c => (
              <Table.Tr key={c.id} style={!c.selected ? { opacity: 0.5 } : {}}>
                <Table.Td ta="center">
                  <Checkbox checked={c.selected} onChange={() => toggleCourse(c.id)} />
                </Table.Td>
                <Table.Td>
                  <Text fw={700} size="sm" color="blue">{c.code}</Text>
                </Table.Td>
                <Table.Td>{c.name}</Table.Td>
                <Table.Td ta="center"><Badge variant="light">{c.credits}</Badge></Table.Td>
                <Table.Td ta="center">
                  <Badge color={typeColor[c.type]} variant="light">{c.type}</Badge>
                </Table.Td>
                <Table.Td>{c.faculty}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>

      <Divider />

      <Group position="right">
        <Text fw={700} size="sm">Total Credits: {totalCredits}</Text>
        <Button
          leftSection={<IconSend size={14} />}
          onClick={() => setSubmitted(true)}
          disabled={submitted}
        >
          {submitted ? 'Registered' : 'Submit Registration'}
        </Button>
      </Group>
    </Stack>
  );
}
