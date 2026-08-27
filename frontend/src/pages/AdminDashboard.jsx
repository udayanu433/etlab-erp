import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Skeleton
} from '@mantine/core';
import { IconUsers, IconSchool, IconBook, IconBuilding, IconClipboardCheck } from '@tabler/icons-react';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/admin/dashboard-data')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Stack p="xl"><Skeleton height={40} width={300} /><SimpleGrid cols={4}>{[1,2,3,4].map(i => <Skeleton key={i} height={80} />)}</SimpleGrid></Stack>;
  if (!data) return <Text p="xl" color="red">Failed to load</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconClipboardCheck size={28} color="white" />
          <div>
            <Title order={3} color="white">Admin Dashboard</Title>
            <Text size="sm" color="white" opacity={0.8}>System Overview</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={4}>
        <Paper p="md" radius={0} withBorder>
          <Group><IconUsers size={20} color="#3c8dbc" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Total Users</Text>
          <Text fw={700} size="xl">{data.stats?.totalUsers || 0}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconSchool size={20} color="#00a65a" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Students</Text>
          <Text fw={700} size="xl">{data.stats?.totalStudents || 0}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconBook size={20} color="#f39c12" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Courses</Text>
          <Text fw={700} size="xl">{data.stats?.totalCourses || 0}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconBuilding size={20} color="#605ca8" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Departments</Text>
          <Text fw={700} size="xl">{data.stats?.totalDepartments || 0}</Text>
        </Paper>
      </SimpleGrid>

      {/* Recent Users */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Recent Users</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Joined</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.recentUsers?.map(u => (
              <Table.Tr key={u.id}>
                <Table.Td fw={500}>{u.name}</Table.Td>
                <Table.Td size="sm">{u.email}</Table.Td>
                <Table.Td>
                  <Badge color={u.role === 'ADMIN' ? 'orange' : u.role === 'FACULTY' ? 'teal' : u.role === 'PARENT' ? 'violet' : 'blue'} variant="light">
                    {u.role}
                  </Badge>
                </Table.Td>
                <Table.Td size="sm" color="dimmed">{new Date(u.createdAt).toLocaleDateString()}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
}
