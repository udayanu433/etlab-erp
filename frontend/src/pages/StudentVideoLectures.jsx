import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button, TextInput
} from '@mantine/core';
import { IconVideo, IconSearch, IconPlayerPlay, IconDownload, IconClock } from '@tabler/icons-react';

const LECTURES = [
  { id: 1, course: 'CS301 - Data Structures', title: 'Binary Tree Traversal Methods', faculty: 'Dr. Anand K', duration: '45:30', date: '2026-08-20', views: 42, type: 'Recorded', thumbnail: null },
  { id: 2, course: 'CS301 - Data Structures', title: 'Hash Table Implementation', faculty: 'Dr. Anand K', duration: '38:15', date: '2026-08-18', views: 38, type: 'Recorded', thumbnail: null },
  { id: 3, course: 'CS302 - Database Systems', title: 'Normalization Forms Explained', faculty: 'Dr. Meera S', duration: '52:00', date: '2026-08-19', views: 55, type: 'Recorded', thumbnail: null },
  { id: 4, course: 'CS303 - Computer Networks', title: 'TCP/IP Protocol Deep Dive', faculty: 'Prof. Ramesh P', duration: '41:20', date: '2026-08-17', views: 31, type: 'Recorded', thumbnail: null },
  { id: 5, course: 'CS304 - Operating Systems', title: 'Memory Management Strategies', faculty: 'Dr. Suresh M', duration: '48:45', date: '2026-08-16', views: 29, type: 'Recorded', thumbnail: null },
  { id: 6, course: 'CS305 - Theory of Computation', title: 'Finite Automata Introduction', faculty: 'Prof. Lakshmi N', duration: '50:10', date: '2026-08-15', views: 25, type: 'Recorded', thumbnail: null },
  { id: 7, course: 'CS301 - Data Structures', title: 'Graph Algorithms Lecture', faculty: 'Dr. Anand K', duration: '55:00', date: '2026-08-22', views: 0, type: 'Upcoming', thumbnail: null },
];

const typeColor = { Recorded: 'green', Upcoming: 'yellow', Live: 'red' };

export default function StudentVideoLectures() {
  const [search, setSearch] = useState('');

  const filtered = LECTURES.filter(l =>
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.course.toLowerCase().includes(search.toLowerCase())
  );

  const totalDuration = LECTURES.filter(l => l.type === 'Recorded').reduce((s, l) => {
    const [m, sec] = l.duration.split(':').map(Number);
    return s + m * 60 + sec;
  }, 0);
  const totalHours = Math.floor(totalDuration / 3600);
  const totalMins = Math.floor((totalDuration % 3600) / 60);

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconVideo size={28} color="white" />
          <div>
            <Title order={3} color="white">Video Lectures</Title>
            <Text size="sm" color="white" opacity={0.8}>Recorded lectures and study videos</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Videos</Text>
          <Text fw={700} size="xl">{LECTURES.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Duration</Text>
          <Text fw={700} size="xl">{totalHours}h {totalMins}m</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Views</Text>
          <Text fw={700} size="xl">{LECTURES.reduce((s, l) => s + l.views, 0)}</Text>
        </Paper>
      </SimpleGrid>

      <TextInput
        placeholder="Search video lectures..."
        icon={<IconSearch size={16} />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: 350 }}
        radius={0}
      />

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#d9534f' }}>
          <Text color="white" fw={700} size="sm">Video Lectures</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Course</Table.Th>
              <Table.Th>Title</Table.Th>
              <Table.Th>Faculty</Table.Th>
              <Table.Th ta="center">Duration</Table.Th>
              <Table.Th ta="center">Views</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
              <Table.Th ta="center">Action</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filtered.map(l => (
              <Table.Tr key={l.id}>
                <Table.Td><Text fw={700} size="xs" color="blue">{l.course}</Text></Table.Td>
                <Table.Td fw={500}>{l.title}</Table.Td>
                <Table.Td>{l.faculty}</Table.Td>
                <Table.Td ta="center">
                  <Group spacing={2} position="center">
                    <IconClock size={12} color="#999" />
                    <Text size="sm">{l.duration}</Text>
                  </Group>
                </Table.Td>
                <Table.Td ta="center">{l.views}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={typeColor[l.type]} variant="light">{l.type}</Badge>
                </Table.Td>
                <Table.Td ta="center">
                  {l.type === 'Recorded' ? (
                    <Button size="xs" variant="light" color="blue" leftSection={<IconPlayerPlay size={12} />}>
                      Watch
                    </Button>
                  ) : (
                    <Button size="xs" variant="light" color="yellow" disabled>
                      Coming Soon
                    </Button>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
