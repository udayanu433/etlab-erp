import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Progress, Tabs
} from '@mantine/core';
import { IconSettings, IconFlask, IconCode, IconServer } from '@tabler/icons-react';

const LAB_COURSES = [
  { id: 1, code: 'CSL301', name: 'Data Structures Lab', faculty: 'Dr. Anand K', sessions: 12, completed: 8, icon: IconCode, color: '#3c8dbc',
    experiments: [
      { name: 'Array Operations', status: 'Completed', marks: 9 },
      { name: 'Linked List Implementation', status: 'Completed', marks: 8 },
      { name: 'Stack and Queue', status: 'Completed', marks: 9 },
      { name: 'Binary Tree Traversal', status: 'Completed', marks: 7 },
      { name: 'Graph BFS/DFS', status: 'Completed', marks: 8 },
      { name: 'Hash Table Implementation', status: 'Completed', marks: 9 },
      { name: 'Heap Operations', status: 'Completed', marks: 8 },
      { name: 'Sorting Algorithms', status: 'Completed', marks: 7 },
      { name: 'Searching Techniques', status: 'In Progress', marks: null },
      { name: 'AVL Tree', status: 'Pending', marks: null },
      { name: 'B-Tree Operations', status: 'Pending', marks: null },
      { name: 'Graph Shortest Path', status: 'Pending', marks: null },
    ]
  },
  { id: 2, code: 'CSL302', name: 'Database Systems Lab', faculty: 'Dr. Meera S', sessions: 10, completed: 6, icon: IconServer, color: '#00a65a',
    experiments: [
      { name: 'DDL Operations', status: 'Completed', marks: 9 },
      { name: 'DML Operations', status: 'Completed', marks: 8 },
      { name: 'Joins and Subqueries', status: 'Completed', marks: 9 },
      { name: 'Views and Indexes', status: 'Completed', marks: 7 },
      { name: 'Stored Procedures', status: 'Completed', marks: 8 },
      { name: 'Triggers', status: 'Completed', marks: 9 },
      { name: 'PL/SQL Programming', status: 'In Progress', marks: null },
      { name: 'Cursor Operations', status: 'Pending', marks: null },
      { name: 'Package Creation', status: 'Pending', marks: null },
      { name: 'Project Work', status: 'Pending', marks: null },
    ]
  },
  { id: 3, code: 'CSL303', name: 'Computer Networks Lab', faculty: 'Prof. Ramesh P', sessions: 8, completed: 4, icon: IconFlask, color: '#f39c12',
    experiments: [
      { name: 'Network Configuration', status: 'Completed', marks: 8 },
      { name: 'Socket Programming', status: 'Completed', marks: 9 },
      { name: 'HTTP Client/Server', status: 'Completed', marks: 7 },
      { name: 'FTP Operations', status: 'Completed', marks: 8 },
      { name: 'SMTP/POP3 Client', status: 'In Progress', marks: null },
      { name: 'Network Scanner', status: 'Pending', marks: null },
      { name: 'Packet Capture', status: 'Pending', marks: null },
      { name: 'Firewall Configuration', status: 'Pending', marks: null },
    ]
  },
];

export default function StudentLaboratory() {
  const [selectedLab, setSelectedLab] = useState(LAB_COURSES[0].id);
  const lab = LAB_COURSES.find(l => l.id === selectedLab);

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconSettings size={28} color="white" />
          <div>
            <Title order={3} color="white">Laboratory</Title>
            <Text size="sm" color="white" opacity={0.8}>Lab experiments, records, and viva schedules</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        {LAB_COURSES.map(c => {
          const Icon = c.icon;
          const pct = Math.round((c.completed / c.sessions) * 100);
          return (
            <Paper
              key={c.id}
              p="md"
              radius={0}
              withBorder
              style={{ cursor: 'pointer', borderLeft: selectedLab === c.id ? `3px solid ${c.color}` : undefined }}
              onClick={() => setSelectedLab(c.id)}
            >
              <Group mb={8}>
                <Box style={{ width: 36, height: 36, borderRadius: 4, backgroundColor: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={20} color="white" />
                </Box>
                <div>
                  <Text fw={700} size="sm">{c.code}</Text>
                  <Text size="xs" color="dimmed">{c.name}</Text>
                </div>
              </Group>
              <Text size="xs" color="dimmed">Faculty: {c.faculty}</Text>
              <Text size="xs" color="dimmed" mt={2}>{c.completed}/{c.sessions} experiments completed</Text>
              <Progress value={pct} size="sm" mt={6} color={c.color} />
            </Paper>
          );
        })}
      </SimpleGrid>

      {lab && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: lab.color }}>
            <Text color="white" fw={700} size="sm">{lab.code} - {lab.name} - Experiment List</Text>
          </Box>
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Experiment</Table.Th>
                <Table.Th ta="center">Status</Table.Th>
                <Table.Th ta="center">Marks</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {lab.experiments.map((exp, i) => (
                <Table.Tr key={i}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td fw={500}>{exp.name}</Table.Td>
                  <Table.Td ta="center">
                    <Badge
                      color={exp.status === 'Completed' ? 'green' : exp.status === 'In Progress' ? 'yellow' : 'gray'}
                      variant="light"
                    >
                      {exp.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td ta="center">
                    {exp.marks !== null ? <Badge variant="light">{exp.marks}/10</Badge> : <Text color="dimmed">-</Text>}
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
