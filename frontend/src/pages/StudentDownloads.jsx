import { Paper, Text, Title, Stack, Group, Badge, Table, Box, SimpleGrid, Button, TextInput } from '@mantine/core';
import { IconDownload, IconFileText, IconSearch } from '@tabler/icons-react';
import { useState } from 'react';

const FILES = [
  { id: 1, name: 'Data Structures Lab Manual', type: 'PDF', courseCode: 'CS301L', size: '2.4 MB', date: '2026-08-01' },
  { id: 2, name: 'DBMS Assignment Guidelines', type: 'PDF', courseCode: 'CS302', size: '156 KB', date: '2026-08-10' },
  { id: 3, name: 'OS Lab Programs', type: 'ZIP', courseCode: 'CS303L', size: '5.1 MB', date: '2026-08-15' },
  { id: 4, name: 'Java Programming Notes', type: 'PDF', courseCode: 'CS304', size: '3.8 MB', date: '2026-07-20' },
  { id: 5, name: 'Exam Schedule - Aug 2026', type: 'PDF', courseCode: 'ALL', size: '89 KB', date: '2026-08-20' },
  { id: 6, name: 'Semester Registration Form', type: 'DOC', courseCode: 'ALL', size: '245 KB', date: '2026-07-01' },
];

const TYPE_COLORS = { PDF: 'red', ZIP: 'orange', DOC: 'blue', XLS: 'green' };

export default function StudentDownloads() {
  const [search, setSearch] = useState('');
  const filtered = FILES.filter(f => f.name.toLowerCase().includes(search.toLowerCase()) || f.courseCode.toLowerCase().includes(search.toLowerCase()));

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Downloads</Title>
        <TextInput
          placeholder="Search files..."
          leftSection={<IconSearch size={16} />}
          radius={0}
          w={300}
          value={search}
          onChange={e => setSearch(e.currentTarget.value)}
        />
      </Group>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconFileText size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{FILES.length}</Text>
          <Text size="xs" color="dimmed">Total Files</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconDownload size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">{FILES.filter(f => f.type === 'PDF').length}</Text>
          <Text size="xs" color="dimmed">PDF Documents</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconFileText size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">{FILES.filter(f => f.courseCode === 'ALL').length}</Text>
          <Text size="xs" color="dimmed">General Files</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Available Downloads ({filtered.length})</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>File Name</Table.Th>
              <Table.Th ta="center">Type</Table.Th>
              <Table.Th ta="center">Course</Table.Th>
              <Table.Th ta="center">Size</Table.Th>
              <Table.Th ta="center">Date</Table.Th>
              <Table.Th ta="center">Action</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filtered.map((f, i) => (
              <Table.Tr key={f.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td fw={600} size="sm">{f.name}</Table.Td>
                <Table.Td ta="center">
                  <Badge color={TYPE_COLORS[f.type] || 'gray'} variant="light" size="sm">{f.type}</Badge>
                </Table.Td>
                <Table.Td ta="center"><Badge color="blue" variant="light" size="sm">{f.courseCode}</Badge></Table.Td>
                <Table.Td ta="center" size="sm" color="dimmed">{f.size}</Table.Td>
                <Table.Td ta="center" size="sm" color="dimmed">{new Date(f.date).toLocaleDateString('en-IN')}</Table.Td>
                <Table.Td ta="center">
                  <Button size="xs" radius={0} color="blue" variant="light" leftSection={<IconDownload size={14} />}>
                    Download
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
