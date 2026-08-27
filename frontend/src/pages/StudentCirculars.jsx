import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, Box, TextInput, SimpleGrid
} from '@mantine/core';
import { IconSearch, IconNews, IconCalendarEvent } from '@tabler/icons-react';

export default function StudentCirculars() {
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch('/api/notices')
      .then(r => r.json())
      .then(d => {
        const items = Array.isArray(d) ? d : d.notices || [];
        setCirculars(items);
      })
      .catch(() => {
        setCirculars([
          { id: 1, title: 'Academic Calendar 2026-27', content: 'The academic calendar for the year 2026-27 has been published. Please check the detailed schedule.', createdAt: '2026-07-01', type: 'ACADEMIC' },
          { id: 2, title: 'Holiday Notice - Onam', content: 'College will remain closed from August 28 to September 2 for Onam holidays.', createdAt: '2026-08-15', type: 'HOLIDAY' },
          { id: 3, title: 'Internal Exam Schedule', content: 'Internal assessment examination will be conducted from September 10 to September 15.', createdAt: '2026-08-20', type: 'EXAM' },
          { id: 4, title: 'Library Hours Extended', content: 'Library timings have been extended to 8 PM during the examination period.', createdAt: '2026-08-22', type: 'GENERAL' },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const typeBadge = (type) => {
    const colors = {
      ACADEMIC: 'blue', HOLIDAY: 'green', EXAM: 'orange', GENERAL: 'gray',
    };
    return <Badge color={colors[type] || 'gray'} variant="light" size="sm">{type || 'GENERAL'}</Badge>;
  };

  const filtered = circulars.filter(c =>
    c.title?.toLowerCase().includes(search.toLowerCase()) ||
    c.content?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Circulars</Title>
        <TextInput
          placeholder="Search circulars..."
          leftSection={<IconSearch size={16} />}
          radius={0}
          w={300}
          value={search}
          onChange={e => setSearch(e.currentTarget.value)}
        />
      </Group>

      {/* Stats */}
      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconNews size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{circulars.length}</Text>
          <Text size="xs" color="dimmed">Total Circulars</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconCalendarEvent size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">
            {circulars.filter(c => new Date(c.createdAt) > new Date(Date.now() - 7 * 86400000)).length}
          </Text>
          <Text size="xs" color="dimmed">This Week</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconNews size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">
            {circulars.filter(c => c.type === 'EXAM').length}
          </Text>
          <Text size="xs" color="dimmed">Exam Related</Text>
        </Paper>
      </SimpleGrid>

      {/* Circulars List */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">All Circulars ({filtered.length})</Text>
        </Box>
        {filtered.length === 0 ? (
          <Text p="md" size="sm" color="dimmed" ta="center">No circulars found.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Title</Table.Th>
                <Table.Th ta="center">Type</Table.Th>
                <Table.Th ta="center">Date</Table.Th>
                <Table.Th>Content</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filtered.map((c, i) => (
                <Table.Tr key={c.id || i}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td>
                    <Text fw={600} size="sm" color="blue">{c.title}</Text>
                  </Table.Td>
                  <Table.Td ta="center">{typeBadge(c.type)}</Table.Td>
                  <Table.Td ta="center">
                    <Text size="xs" color="dimmed">
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : '-'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="xs" color="dimmed">{c.content?.substring(0, 80)}...</Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}
