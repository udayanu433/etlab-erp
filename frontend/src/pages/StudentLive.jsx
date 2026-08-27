import { Paper, Text, Title, Stack, Group, Badge, Box, SimpleGrid } from '@mantine/core';
import { IconLivePhoto, IconBroadcast } from '@tabler/icons-react';

const CHANNELS = [
  { id: 1, name: 'Channel 1 - Computer Science', status: 'OFFLINE', viewers: 0 },
  { id: 2, name: 'Channel 2 - Electronics', status: 'OFFLINE', viewers: 0 },
  { id: 3, name: 'Channel 3 - Mechanical', status: 'OFFLINE', viewers: 0 },
];

export default function StudentLive() {
  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Live TV</Title>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconLivePhoto size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{CHANNELS.length}</Text>
          <Text size="xs" color="dimmed">Channels</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconBroadcast size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">{CHANNELS.filter(c => c.status === 'LIVE').length}</Text>
          <Text size="xs" color="dimmed">Live Now</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconLivePhoto size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">{CHANNELS.filter(c => c.status === 'OFFLINE').length}</Text>
          <Text size="xs" color="dimmed">Offline</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Live Channels</Text>
        </Box>
        <Stack spacing={0}>
          {CHANNELS.map((ch, i) => (
            <Group key={ch.id} p="md" position="apart" style={{ borderBottom: i < CHANNELS.length - 1 ? '1px solid #eee' : 'none' }}>
              <Group spacing="md">
                <Box style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: ch.status === 'LIVE' ? '#00a65a' : '#ccc' }} />
                <Text fw={600} size="sm">{ch.name}</Text>
              </Group>
              <Badge color={ch.status === 'LIVE' ? 'green' : 'gray'} variant="light">{ch.status}</Badge>
            </Group>
          ))}
        </Stack>
      </Paper>
    </Stack>
  );
}
