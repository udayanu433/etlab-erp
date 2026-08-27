import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button, Tabs
} from '@mantine/core';
import { IconClipboardList, IconBook, IconVideo, IconExternalLink } from '@tabler/icons-react';

const TUTORIALS = [
  { id: 1, course: 'CS301 - Data Structures', title: 'Arrays and Strings Tutorial', type: 'PDF', faculty: 'Dr. Anand K', date: '2026-08-10', pages: 12, downloads: 45 },
  { id: 2, course: 'CS301 - Data Structures', title: 'Linked Lists Step-by-Step Guide', type: 'Video', faculty: 'Dr. Anand K', date: '2026-08-12', pages: null, downloads: 38 },
  { id: 3, course: 'CS302 - Database Systems', title: 'SQL Practice Problems Set', type: 'PDF', faculty: 'Dr. Meera S', date: '2026-08-14', pages: 8, downloads: 52 },
  { id: 4, course: 'CS303 - Computer Networks', title: 'OSI Model Illustrated', type: 'PDF', faculty: 'Prof. Ramesh P', date: '2026-08-08', pages: 15, downloads: 33 },
  { id: 5, course: 'CS304 - Operating Systems', title: 'Scheduling Algorithms Tutorial', type: 'Video', faculty: 'Dr. Suresh M', date: '2026-08-16', pages: null, downloads: 28 },
  { id: 6, course: 'CS301 - Data Structures', title: 'Tree Traversal Practice', type: 'PDF', faculty: 'Dr. Anand K', date: '2026-08-18', pages: 10, downloads: 41 },
  { id: 7, course: 'CS302 - Database Systems', title: 'Normalization Quick Reference', type: 'PDF', faculty: 'Dr. Meera S', date: '2026-08-20', pages: 6, downloads: 60 },
  { id: 8, course: 'CS303 - Computer Networks', title: 'TCP/IP Hands-On Lab Guide', type: 'Video', faculty: 'Prof. Ramesh P', date: '2026-08-22', pages: null, downloads: 22 },
];

const typeIcon = { PDF: '📄', Video: '🎬' };
const typeColor = { PDF: 'blue', Video: 'red' };

export default function StudentTutorials() {
  const [activeTab, setActiveTab] = useState('all');
  const filtered = activeTab === 'all' ? TUTORIALS : TUTORIALS.filter(t => t.type.toLowerCase() === activeTab);

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconClipboardList size={28} color="white" />
          <div>
            <Title order={3} color="white">Tutorials</Title>
            <Text size="sm" color="white" opacity={0.8}>Study tutorials and practice materials</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Tutorials</Text>
          <Text fw={700} size="xl">{TUTORIALS.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">PDF Guides</Text>
          <Text fw={700} size="xl" color="blue">{TUTORIALS.filter(t => t.type === 'PDF').length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Video Tutorials</Text>
          <Text fw={700} size="xl" color="red">{TUTORIALS.filter(t => t.type === 'Video').length}</Text>
        </Paper>
      </SimpleGrid>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="all">All</Tabs.Tab>
          <Tabs.Tab value="pdf">PDF</Tabs.Tab>
          <Tabs.Tab value="video">Video</Tabs.Tab>
        </Tabs.List>
      </Tabs>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
          <Text color="white" fw={700} size="sm">Tutorial Materials</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Course</Table.Th>
              <Table.Th>Title</Table.Th>
              <Table.Th ta="center">Type</Table.Th>
              <Table.Th>Faculty</Table.Th>
              <Table.Th>Date</Table.Th>
              <Table.Th ta="center">Downloads</Table.Th>
              <Table.Th ta="center">Action</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filtered.map(t => (
              <Table.Tr key={t.id}>
                <Table.Td><Text fw={700} size="xs" color="blue">{t.course}</Text></Table.Td>
                <Table.Td fw={500}>{t.title}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={typeColor[t.type]} variant="light" leftSection={<span>{typeIcon[t.type]}</span>}>
                    {t.type}
                  </Badge>
                </Table.Td>
                <Table.Td>{t.faculty}</Table.Td>
                <Table.Td>{t.date}</Table.Td>
                <Table.Td ta="center">{t.downloads}</Table.Td>
                <Table.Td ta="center">
                  <Button size="xs" variant="light" color="blue" leftSection={<IconExternalLink size={12} />}>
                    View
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
