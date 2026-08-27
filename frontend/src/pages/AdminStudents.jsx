import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Badge, Group, Stack, TextInput, Select, Avatar } from '@mantine/core';
import { IconSearch, IconSchool } from '@tabler/icons-react';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  useEffect(() => {
    Promise.all([apiFetch('/api/admin/students').then(r => r.json()), apiFetch('/api/admin/departments').then(r => r.json())])
      .then(([s, d]) => { setStudents(s); setDepartments(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = students.filter(s => {
    if (deptFilter !== 'ALL' && String(s.departmentId) !== deptFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return s.user?.name?.toLowerCase().includes(q) || s.rollNumber?.toLowerCase().includes(q) || s.user?.email?.toLowerCase().includes(q);
    }
    return true;
  });

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Students</Title>

      <Group spacing="md">
        <TextInput
          placeholder="Search by name, roll, or email..."
          icon={<IconSearch size={16} />}
          value={search}
          onChange={e => setSearch(e.currentTarget.value)}
          radius={0}
          style={{ flex: 1 }}
        />
        <Select
          data={[{ value: 'ALL', label: 'All Departments' }, ...departments.map(d => ({ value: String(d.id), label: d.code }))]}
          value={deptFilter}
          onChange={v => setDeptFilter(v || 'ALL')}
          radius={0}
          style={{ width: 180 }}
        />
      </Group>

      <Paper withBorder radius={0}>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>#</Table.Th>
              <Table.Th>Student</Table.Th>
              <Table.Th>Roll Number</Table.Th>
              <Table.Th>Department</Table.Th>
              <Table.Th>Sem</Table.Th>
              <Table.Th>Batch</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filtered.map((s, i) => (
              <Table.Tr key={s.id}>
                <Table.Td>{i + 1}</Table.Td>
                <Table.Td>
                  <Group spacing="sm">
                    <Avatar size={28} radius="xl" color="blue">{s.user?.name?.charAt(0)}</Avatar>
                    <div>
                      <Text fw={500} size="sm">{s.user?.name}</Text>
                      <Text size="xs" color="dimmed">{s.user?.email}</Text>
                    </div>
                  </Group>
                </Table.Td>
                <Table.Td><Badge variant="light">{s.rollNumber}</Badge></Table.Td>
                <Table.Td><Badge variant="outline">{s.department?.code}</Badge></Table.Td>
                <Table.Td ta="center">{s.semester}</Table.Td>
                <Table.Td size="sm">{s.batch?.name}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
        {filtered.length === 0 && <Text p="md" size="sm" color="dimmed" ta="center">No students found.</Text>}
      </Paper>
    </Stack>
  );
}
