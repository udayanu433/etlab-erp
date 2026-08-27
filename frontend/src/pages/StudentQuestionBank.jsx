import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button, TextInput, Select, ActionIcon, Collapse
} from '@mantine/core';
import { IconList, IconSearch, IconDownload, IconChevronDown, IconChevronUp, IconFileText } from '@tabler/icons-react';

const QUESTIONS = [
  { id: 1, course: 'CS301 - Data Structures', module: 'Module 1', type: 'Short Answer', question: 'Explain the difference between array and linked list with examples.', marks: 5, difficulty: 'Easy' },
  { id: 2, course: 'CS301 - Data Structures', module: 'Module 1', type: 'Long Answer', question: 'Discuss the various operations on singly linked lists with algorithmic analysis.', marks: 10, difficulty: 'Medium' },
  { id: 3, course: 'CS301 - Data Structures', module: 'Module 2', type: 'Short Answer', question: 'What is a Binary Search Tree? Write its properties.', marks: 5, difficulty: 'Easy' },
  { id: 4, course: 'CS301 - Data Structures', module: 'Module 2', type: 'Long Answer', question: 'Explain AVL tree rotations with diagrams. Show insertion and deletion examples.', marks: 10, difficulty: 'Hard' },
  { id: 5, course: 'CS302 - Database Systems', module: 'Module 1', type: 'Short Answer', question: 'Define normalization. Explain 1NF, 2NF, and 3NF with examples.', marks: 5, difficulty: 'Medium' },
  { id: 6, course: 'CS302 - Database Systems', module: 'Module 2', type: 'Short Answer', question: 'What is a transaction? Explain ACID properties.', marks: 5, difficulty: 'Easy' },
  { id: 7, course: 'CS302 - Database Systems', module: 'Module 1', type: 'Long Answer', question: 'Compare ER model and relational model. Design an ER diagram for hospital management.', marks: 10, difficulty: 'Hard' },
  { id: 8, course: 'CS303 - Computer Networks', module: 'Module 1', type: 'Short Answer', question: 'Explain the OSI reference model with all seven layers.', marks: 5, difficulty: 'Medium' },
  { id: 9, course: 'CS303 - Computer Networks', module: 'Module 1', type: 'Long Answer', question: 'Compare TCP and UDP. Discuss TCP connection establishment and teardown.', marks: 10, difficulty: 'Medium' },
  { id: 10, course: 'CS304 - Operating Systems', module: 'Module 1', type: 'Short Answer', question: 'Explain FCFS, SJF, and Round Robin CPU scheduling algorithms.', marks: 5, difficulty: 'Medium' },
];

const difficultyColor = { Easy: 'green', Medium: 'yellow', Hard: 'red' };

export default function StudentQuestionBank() {
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [expanded, setExpanded] = useState({});

  const courses = ['All', ...new Set(QUESTIONS.map(q => q.course))];
  const modules = ['All', ...new Set(QUESTIONS.map(q => q.module))];

  const filtered = QUESTIONS.filter(q => {
    const matchSearch = q.question.toLowerCase().includes(search.toLowerCase());
    const matchCourse = courseFilter === 'All' || q.course === courseFilter;
    const matchModule = moduleFilter === 'All' || q.module === moduleFilter;
    return matchSearch && matchCourse && matchModule;
  });

  const toggleExpand = (id) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconList size={28} color="white" />
          <div>
            <Title order={3} color="white">Question Bank</Title>
            <Text size="sm" color="white" opacity={0.8}>Previous year questions and practice questions</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Questions</Text>
          <Text fw={700} size="xl">{QUESTIONS.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Courses</Text>
          <Text fw={700} size="xl">{courses.length - 1}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Marks</Text>
          <Text fw={700} size="xl">{QUESTIONS.reduce((s, q) => s + q.marks, 0)}</Text>
        </Paper>
      </SimpleGrid>

      <Group>
        <TextInput
          placeholder="Search questions..."
          icon={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
          radius={0}
        />
        <Select data={courses} value={courseFilter} onChange={setCourseFilter} style={{ width: 250 }} radius={0} />
        <Select data={modules} value={moduleFilter} onChange={setModuleFilter} style={{ width: 150 }} radius={0} />
      </Group>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#d2d6de' }}>
          <Text fw={700} size="sm" color="#444">Questions ({filtered.length})</Text>
        </Box>
        <Stack spacing={0}>
          {filtered.map((q, i) => (
            <Box key={q.id} p="md" style={{ borderBottom: '1px solid #eee', cursor: 'pointer' }} onClick={() => toggleExpand(q.id)}>
              <Group position="apart">
                <Group spacing="md">
                  <Badge color="gray" variant="filled" size="lg">{i + 1}</Badge>
                  <div>
                    <Group spacing="xs">
                      <Text fw={700} size="sm" color="blue">{q.course}</Text>
                      <Text size="xs" color="dimmed">|</Text>
                      <Text size="xs" color="dimmed">{q.module}</Text>
                      <Text size="xs" color="dimmed">|</Text>
                      <Text size="xs" color="dimmed">{q.type}</Text>
                    </Group>
                    <Text size="sm" mt={2}>{q.question}</Text>
                  </div>
                </Group>
                <Group spacing="xs">
                  <Badge variant="light">{q.marks} marks</Badge>
                  <Badge color={difficultyColor[q.difficulty]} variant="light">{q.difficulty}</Badge>
                  {expanded[q.id] ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
                </Group>
              </Group>
              <Collapse in={expanded[q.id]}>
                <Box mt="md" p="md" style={{ backgroundColor: '#f8f9fa', borderRadius: 4 }}>
                  <Text size="sm" fw={600} mb={4}>Answer Guidelines:</Text>
                  <Text size="xs" color="dimmed">
                    This question is typically answered in {q.marks <= 5 ? '3-4 points' : '8-10 points with diagrams'}. 
                    Focus on {q.difficulty === 'Hard' ? 'detailed analysis and examples' : q.difficulty === 'Medium' ? 'clear explanations with examples' : 'definitions and basic concepts'}.
                  </Text>
                </Box>
              </Collapse>
            </Box>
          ))}
        </Stack>
      </Paper>
    </Stack>
  );
}
