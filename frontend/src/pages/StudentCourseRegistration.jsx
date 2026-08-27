import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Badge, Group, Stack, Button, Alert, Box } from '@mantine/core';
import { IconClipboardList, IconCheck, IconX } from '@tabler/icons-react';

export default function StudentCourseRegistration() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    apiFetch('/api/student-portal/registrations')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const registeredIds = new Set(data?.registrations?.filter(r => r.status === 'REGISTERED').map(r => r.courseId) || []);

  const handleRegister = async (courseId) => {
    setMsg('');
    const res = await apiFetch('/api/student-portal/registrations', { method: 'POST', body: JSON.stringify({ courseId }) });
    const d = await res.json();
    if (res.ok) { setMsg('Course registered successfully!'); load(); }
    else setMsg(d.message || 'Failed');
  };

  const handleDrop = async (regId) => {
    if (!confirm('Are you sure you want to drop this course?')) return;
    setMsg('');
    const res = await apiFetch(`/api/student-portal/registrations/${regId}`, { method: 'DELETE' });
    const d = await res.json();
    if (res.ok) { setMsg('Course dropped.'); load(); }
    else setMsg(d.message || 'Failed');
  };

  if (loading) return <Text p="xl">Loading...</Text>;

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Course Registration — Semester {data?.semester || '-'}</Title>

      {msg && (
        <Alert color={msg.includes('success') || msg.includes('dropped') ? 'green' : 'red'} radius={0}>
          {msg}
        </Alert>
      )}

      {/* Registered */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Registered Courses ({data?.registrations?.length || 0})</Text>
        </Box>
        {(!data?.registrations || data.registrations.length === 0) ? (
          <Text p="md" size="sm" color="dimmed">No courses registered yet.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Code</Table.Th>
                <Table.Th>Course Name</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Registered On</Table.Th>
                <Table.Th>Action</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.registrations.map((r, i) => (
                <Table.Tr key={r.id}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td><Badge variant="light" color="blue">{r.course?.code}</Badge></Table.Td>
                  <Table.Td>{r.course?.name}</Table.Td>
                  <Table.Td>
                    <Badge color={r.status === 'REGISTERED' ? 'green' : r.status === 'DROPPED' ? 'red' : 'blue'} variant="light">
                      {r.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td size="sm" color="dimmed">{new Date(r.registeredAt).toLocaleDateString()}</Table.Td>
                  <Table.Td>
                    {r.status === 'REGISTERED' && (
                      <Badge color="red" variant="light" style={{ cursor: 'pointer' }} onClick={() => handleDrop(r.id)}>
                        Drop
                      </Badge>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>

      {/* Available */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
          <Text color="white" fw={700} size="sm">Available Courses</Text>
        </Box>
        {(!data?.availableCourses || data.availableCourses.length === 0) ? (
          <Text p="md" size="sm" color="dimmed">No courses available.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Code</Table.Th>
                <Table.Th>Course Name</Table.Th>
                <Table.Th>Action</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.availableCourses.map((c, i) => (
                <Table.Tr key={c.id}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td><Badge variant="light" color="blue">{c.code}</Badge></Table.Td>
                  <Table.Td>{c.name}</Table.Td>
                  <Table.Td>
                    {registeredIds.has(c.id) ? (
                      <Badge color="green" variant="light"><IconCheck size={12} /> Registered</Badge>
                    ) : (
                      <Button size="xs" radius={0} color="blue" onClick={() => handleRegister(c.id)}>
                        Register
                      </Button>
                    )}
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


