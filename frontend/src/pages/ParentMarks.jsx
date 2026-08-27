import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import { Paper, Text, Title, Table, Badge, Group, Stack, Progress } from '@mantine/core';
import { IconAward } from '@tabler/icons-react';

export default function ParentMarks() {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/parent/marks')
      .then(r => r.json())
      .then(d => setMarks(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Text p="xl">Loading marks...</Text>;

  const grouped = {};
  marks.forEach(m => {
    if (!grouped[m.courseCode]) grouped[m.courseCode] = { name: m.courseName, exams: [] };
    grouped[m.courseCode].exams.push(m);
  });

  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Child's Internal Marks</Title>

      {Object.keys(grouped).length === 0 ? (
        <Paper withBorder radius={0} p="md" ta="center">
          <Text size="sm" color="dimmed">No marks recorded yet.</Text>
        </Paper>
      ) : (
        Object.entries(grouped).map(([code, data]) => (
          <Paper key={code} withBorder radius={0}>
            <div style={{ padding: '8px 12px', backgroundColor: '#3c8dbc' }}>
              <Group spacing="sm">
                <Text color="white" fw={700} size="sm" style={{ fontFamily: 'monospace' }}>{code}</Text>
                <Text color="white" opacity={0.8} size="sm">— {data.name}</Text>
              </Group>
            </div>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Exam</Table.Th>
                  <Table.Th ta="center">Marks</Table.Th>
                  <Table.Th ta="center">Max</Table.Th>
                  <Table.Th ta="center">Percentage</Table.Th>
                  <Table.Th w={100}>Visual</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.exams.map((m, i) => (
                  <Table.Tr key={i}>
                    <Table.Td fw={500}>{m.examName}</Table.Td>
                    <Table.Td ta="center" fw={700}>{m.marksObtained}</Table.Td>
                    <Table.Td ta="center" color="dimmed">{m.maxMarks}</Table.Td>
                    <Table.Td ta="center">
                      <Badge color={m.percentage >= 80 ? 'green' : m.percentage >= 60 ? 'yellow' : 'red'} variant="light">
                        {m.percentage}%
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Progress
                        value={m.percentage}
                        color={m.percentage >= 80 ? 'green' : m.percentage >= 60 ? 'yellow' : 'red'}
                        size="sm"
                        radius={0}
                      />
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Paper>
        ))
      )}
    </Stack>
  );
}
