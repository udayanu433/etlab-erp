import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Badge, Group, Stack, Box, TextInput, Select, Anchor
} from '@mantine/core';
import { IconDownload, IconFile, IconLink, IconSearch } from '@tabler/icons-react';

const FILE_ICONS = {
  pdf: { color: 'red', label: 'PDF' },
  doc: { color: 'blue', label: 'DOC' },
  ppt: { color: 'orange', label: 'PPT' },
  link: { color: 'green', label: 'LINK' },
};

export default function StudentMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch('/api/student-portal/materials')
      .then(r => r.json())
      .then(d => setMaterials(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = materials.filter(m => {
    if (filter !== 'ALL' && m.fileType !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.title.toLowerCase().includes(q) || m.course?.code.toLowerCase().includes(q) || m.course?.name.toLowerCase().includes(q);
    }
    return true;
  });

  const grouped = {};
  filtered.forEach(m => {
    const key = m.course?.code || 'Other';
    if (!grouped[key]) grouped[key] = { name: m.course?.name || 'Other', items: [] };
    grouped[key].items.push(m);
  });

  if (loading) return <Text p="xl">Loading materials...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Study Materials</Title>

      <Group spacing="md">
        <TextInput
          placeholder="Search materials..."
          icon={<IconSearch size={16} />}
          value={search}
          onChange={e => setSearch(e.currentTarget.value)}
          radius={0}
          style={{ flex: 1 }}
        />
        <Select
          data={[
            { value: 'ALL', label: 'All Types' },
            { value: 'pdf', label: 'PDF' },
            { value: 'doc', label: 'Document' },
            { value: 'ppt', label: 'Presentation' },
            { value: 'link', label: 'Link' },
          ]}
          value={filter}
          onChange={v => setFilter(v || 'ALL')}
          radius={0}
          style={{ width: 160 }}
        />
      </Group>

      {Object.keys(grouped).length === 0 ? (
        <Paper withBorder radius={0} p="md" ta="center">
          <Text size="sm" color="dimmed">No study materials available.</Text>
        </Paper>
      ) : (
        Object.entries(grouped).map(([code, data]) => (
          <Paper key={code} withBorder radius={0}>
            <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
              <Group position="apart">
                <Group spacing="sm">
                  <Text color="white" fw={700} size="sm" style={{ fontFamily: 'monospace' }}>{code}</Text>
                  <Text color="white" opacity={0.8} size="sm">— {data.name}</Text>
                </Group>
                <Badge variant="light" color="white" size="sm">{data.items.length} files</Badge>
              </Group>
            </Box>
            <Stack spacing={0}>
              {data.items.map(m => {
                const ft = FILE_ICONS[m.fileType] || FILE_ICONS.pdf;
                return (
                  <Group key={m.id} p="sm" position="apart" style={{ borderBottom: '1px solid #f1f3f5' }}>
                    <Group spacing="md">
                      <Badge color={ft.color} variant="light" size="lg" style={{ width: 48, textAlign: 'center' }}>
                        {ft.label}
                      </Badge>
                      <div>
                        <Text fw={500} size="sm">{m.title}</Text>
                        {m.description && <Text size="xs" color="dimmed">{m.description?.substring(0, 60)}</Text>}
                        <Group spacing="xs" mt={2}>
                          <Text size="xs" color="dimmed">by {m.uploadedByUser?.name || 'Faculty'}</Text>
                          <Text size="xs" color="dimmed">·</Text>
                          <Text size="xs" color="dimmed">{new Date(m.createdAt).toLocaleDateString()}</Text>
                        </Group>
                      </div>
                    </Group>
                    <Anchor href={m.fileUrl} target="_blank" size="sm" fw={500}>
                      {m.fileType === 'link' ? 'Open' : 'Download'}
                    </Anchor>
                  </Group>
                );
              })}
            </Stack>
          </Paper>
        ))
      )}
    </Stack>
  );
}
