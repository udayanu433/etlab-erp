import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button, TextInput, ActionIcon
} from '@mantine/core';
import { IconVideo, IconExternalLink, IconSearch, IconPlayerPlay, IconClock } from '@tabler/icons-react';

const CLASSES = [
  { id: 1, course: 'CS301 - Data Structures', faculty: 'Dr. Anand K', title: 'Advanced Tree Structures', platform: 'Google Meet', link: '#', time: '10:00 AM - 11:30 AM', date: '2026-08-24', status: 'Upcoming', duration: '1.5 hrs' },
  { id: 2, course: 'CS302 - Database Systems', faculty: 'Dr. Meera S', title: 'Normalization Techniques', platform: 'Zoom', link: '#', time: '02:00 PM - 03:30 PM', date: '2026-08-24', status: 'Upcoming', duration: '1.5 hrs' },
  { id: 3, course: 'CS303 - Computer Networks', faculty: 'Prof. Ramesh P', title: 'TCP/IP Protocol Stack', platform: 'MS Teams', link: '#', time: '10:00 AM - 11:00 AM', date: '2026-08-22', status: 'Completed', duration: '1 hr', recording: '#' },
  { id: 4, course: 'CS304 - Operating Systems', faculty: 'Dr. Suresh M', title: 'Memory Management', platform: 'Google Meet', link: '#', time: '11:30 AM - 12:30 PM', date: '2026-08-21', status: 'Completed', duration: '1 hr', recording: '#' },
  { id: 5, course: 'CS301 - Data Structures', faculty: 'Dr. Anand K', title: 'Graph Algorithms', platform: 'Zoom', link: '#', time: '03:00 PM - 04:30 PM', date: '2026-08-20', status: 'Completed', duration: '1.5 hrs', recording: '#' },
  { id: 6, course: 'CS305 - Theory of Computation', faculty: 'Prof. Lakshmi N', title: 'Finite Automata Introduction', platform: 'Google Meet', link: '#', time: '10:00 AM - 11:30 AM', date: '2026-08-26', status: 'Upcoming', duration: '1.5 hrs' },
];

const statusColor = { Upcoming: 'yellow', Live: 'green', Completed: 'blue' };

export default function StudentOnlineClass() {
  const [search, setSearch] = useState('');

  const filtered = CLASSES.filter(c =>
    c.course.toLowerCase().includes(search.toLowerCase()) ||
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const upcoming = CLASSES.filter(c => c.status === 'Upcoming');
  const completed = CLASSES.filter(c => c.status === 'Completed');

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconVideo size={28} color="white" />
          <div>
            <Title order={3} color="white">Online Video Classes</Title>
            <Text size="sm" color="white" opacity={0.8}>Join live classes and view recordings</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Today's Classes</Text>
          <Text fw={700} size="xl">{upcoming.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Recordings Available</Text>
          <Text fw={700} size="xl" color="blue">{completed.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Classes</Text>
          <Text fw={700} size="xl">{CLASSES.length}</Text>
        </Paper>
      </SimpleGrid>

      <TextInput
        placeholder="Search classes..."
        icon={<IconSearch size={16} />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: 350 }}
        radius={0}
      />

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
          <Text color="white" fw={700} size="sm">Online Classes</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Course</Table.Th>
              <Table.Th>Title</Table.Th>
              <Table.Th>Faculty</Table.Th>
              <Table.Th>Date & Time</Table.Th>
              <Table.Th>Platform</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
              <Table.Th ta="center">Action</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filtered.map(c => (
              <Table.Tr key={c.id} style={c.status === 'Live' ? { backgroundColor: '#eaffea' } : {}}>
                <Table.Td>
                  <Text fw={700} size="xs" color="blue">{c.course}</Text>
                </Table.Td>
                <Table.Td>
                  <Text fw={600} size="sm">{c.title}</Text>
                  <Text size="xs" color="dimmed">{c.duration}</Text>
                </Table.Td>
                <Table.Td>{c.faculty}</Table.Td>
                <Table.Td>
                  <Text size="sm">{c.date}</Text>
                  <Text size="xs" color="dimmed">{c.time}</Text>
                </Table.Td>
                <Table.Td>{c.platform}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={statusColor[c.status]} variant="light">
                    {c.status === 'Live' && '● '}{c.status}
                  </Badge>
                </Table.Td>
                <Table.Td ta="center">
                  {c.status === 'Completed' && c.recording ? (
                    <Button size="xs" variant="light" color="blue" leftSection={<IconPlayerPlay size={12} />} component="a" href={c.recording} target="_blank">
                      Recording
                    </Button>
                  ) : c.status === 'Upcoming' ? (
                    <Button size="xs" variant="light" color="green" leftSection={<IconExternalLink size={12} />} component="a" href={c.link} target="_blank">
                      Join
                    </Button>
                  ) : (
                    <Button size="xs" color="red" leftSection={<IconPlayerPlay size={12} />}>
                      Join Live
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
