import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Tabs
} from '@mantine/core';
import { IconBook2, IconBook, IconUser, IconCalendar } from '@tabler/icons-react';

const SUBJECTS = [
  { id: 1, code: 'CS301', name: 'Data Structures', credits: 4, theoryHours: 3, labHours: 2, faculty: 'Dr. Anand K', department: 'CSE', type: 'Core', syllabus: '#' },
  { id: 2, code: 'CS302', name: 'Database Management Systems', credits: 4, theoryHours: 3, labHours: 2, faculty: 'Dr. Meera S', department: 'CSE', type: 'Core', syllabus: '#' },
  { id: 3, code: 'CS303', name: 'Computer Networks', credits: 3, theoryHours: 3, labHours: 0, faculty: 'Prof. Ramesh P', department: 'CSE', type: 'Core', syllabus: '#' },
  { id: 4, code: 'CS304', name: 'Operating Systems', credits: 3, theoryHours: 3, labHours: 0, faculty: 'Dr. Suresh M', department: 'CSE', type: 'Core', syllabus: '#' },
  { id: 5, code: 'CS305', name: 'Theory of Computation', credits: 3, theoryHours: 3, labHours: 0, faculty: 'Prof. Lakshmi N', department: 'CSE', type: 'Core', syllabus: '#' },
  { id: 6, code: 'MA301', name: 'Discrete Mathematics', credits: 3, theoryHours: 3, labHours: 0, faculty: 'Dr. Prakash V', department: 'Mathematics', type: 'Supporting', syllabus: '#' },
  { id: 7, code: 'HS301', name: 'Professional Communication', credits: 2, theoryHours: 2, labHours: 0, faculty: 'Dr. Shalini R', department: 'Humanities', type: 'Open', syllabus: '#' },
];

const typeColor = { Core: 'blue', Supporting: 'orange', Open: 'violet', Elective: 'green' };

export default function StudentSubjects() {
  const [activeTab, setActiveTab] = useState('all');

  const totalCredits = SUBJECTS.reduce((s, c) => s + c.credits, 0);
  const totalTheory = SUBJECTS.reduce((s, c) => s + c.theoryHours, 0);
  const totalLab = SUBJECTS.reduce((s, c) => s + c.labHours, 0);

  const filtered = activeTab === 'all' ? SUBJECTS : SUBJECTS.filter(s => s.type.toLowerCase() === activeTab);

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconBook2 size={28} color="white" />
          <div>
            <Title order={3} color="white">Subjects</Title>
            <Text size="sm" color="white" opacity={0.8}>Current semester subjects and syllabus</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={4}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Subjects</Text>
          <Text fw={700} size="xl">{SUBJECTS.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Credits</Text>
          <Text fw={700} size="xl" color="blue">{totalCredits}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Theory Hours/Week</Text>
          <Text fw={700} size="xl">{totalTheory}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Lab Hours/Week</Text>
          <Text fw={700} size="xl" color="green">{totalLab}</Text>
        </Paper>
      </SimpleGrid>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="all">All</Tabs.Tab>
          <Tabs.Tab value="core">Core</Tabs.Tab>
          <Tabs.Tab value="supporting">Supporting</Tabs.Tab>
          <Tabs.Tab value="open">Open</Tabs.Tab>
        </Tabs.List>
      </Tabs>

      <Paper withBorder radius={0}>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Code</Table.Th>
              <Table.Th>Subject Name</Table.Th>
              <Table.Th ta="center">Credits</Table.Th>
              <Table.Th ta="center">Theory Hrs</Table.Th>
              <Table.Th ta="center">Lab Hrs</Table.Th>
              <Table.Th>Faculty</Table.Th>
              <Table.Th ta="center">Type</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filtered.map(s => (
              <Table.Tr key={s.id}>
                <Table.Td><Text fw={700} color="blue">{s.code}</Text></Table.Td>
                <Table.Td fw={500}>{s.name}</Table.Td>
                <Table.Td ta="center"><Badge variant="light">{s.credits}</Badge></Table.Td>
                <Table.Td ta="center">{s.theoryHours}</Table.Td>
                <Table.Td ta="center">{s.labHours || '-'}</Table.Td>
                <Table.Td>
                  <Group spacing="xs">
                    <IconUser size={14} color="#999" />
                    <Text size="sm">{s.faculty}</Text>
                  </Group>
                </Table.Td>
                <Table.Td ta="center">
                  <Badge color={typeColor[s.type]} variant="light">{s.type}</Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
