import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box
} from '@mantine/core';
import { IconCalendarEvent } from '@tabler/icons-react';
import { EtlabTableSkeleton } from '../components/EtlabSpinner';

export default function StudentExams() {
  const [data, setData] = useState({ exams: [], results: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/exams/student')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Examinations</Title>
      <EtlabTableSkeleton rows={5} cols={6} />
    </Stack>
  );

  return (
    <Stack p="xl" spacing="lg">
      {/* Print Header (hidden on screen) */}
      <Box className="print-header">
        <h1>Examination Report</h1>
        <p>Govt. Engineering College | ETLab ERP</p>
      </Box>

      <Title order={3}>Examinations</Title>

      {/* Stats */}
      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="blue">{data.exams.length}</Text>
          <Text size="xs" color="dimmed">Upcoming Exams</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="green">{data.results.length}</Text>
          <Text size="xs" color="dimmed">Results Published</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="orange">
            {data.results.length > 0 ? Math.round(data.results.reduce((s, r) => s + (r.marksObtained || 0), 0) / data.results.length) : 0}%
          </Text>
          <Text size="xs" color="dimmed">Average Score</Text>
        </Paper>
      </SimpleGrid>

      {/* Exam Schedule */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Exam Schedule</Text>
        </Box>
        {data.exams.length === 0 ? (
          <Text p="md" size="sm" color="dimmed" ta="center">No exams scheduled.</Text>
        ) : (
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Exam</Table.Th>
                <Table.Th>Course</Table.Th>
                <Table.Th>Date</Table.Th>
                <Table.Th>Time</Table.Th>
                <Table.Th>Venue</Table.Th>
                <Table.Th>Max Marks</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.exams.map((e, i) => (
                <Table.Tr key={e.id}>
                  <Table.Td>{i + 1}</Table.Td>
                  <Table.Td fw={500}>{e.name}</Table.Td>
                  <Table.Td><Badge color="blue" variant="light">{e.course?.code}</Badge></Table.Td>
                  <Table.Td size="sm">{e.examDate ? new Date(e.examDate).toLocaleDateString() : '-'}</Table.Td>
                  <Table.Td size="sm">{e.startTime && e.endTime ? `${e.startTime} - ${e.endTime}` : '-'}</Table.Td>
                  <Table.Td size="sm">{e.venue || '-'}</Table.Td>
                  <Table.Td ta="center">{e.maxMarks}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>

      {/* Results */}
      {data.results.length > 0 && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
            <Text color="white" fw={700} size="sm">Results</Text>
          </Box>
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>#</Table.Th>
                <Table.Th>Exam</Table.Th>
                <Table.Th>Course</Table.Th>
                <Table.Th ta="center">Marks</Table.Th>
                <Table.Th ta="center">Max</Table.Th>
                <Table.Th ta="center">Percentage</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.results.map((r, i) => {
                const exam = r.exam;
                const pct = exam?.maxMarks ? Math.round((r.marksObtained / exam.maxMarks) * 100) : 0;
                const passed = r.marksObtained >= (exam?.passingMarks || 0);
                return (
                  <Table.Tr key={r.id}>
                    <Table.Td>{i + 1}</Table.Td>
                    <Table.Td>{exam?.name}</Table.Td>
                    <Table.Td><Badge color="blue" variant="light">{exam?.course?.code}</Badge></Table.Td>
                    <Table.Td ta="center" fw={700}>{r.marksObtained}</Table.Td>
                    <Table.Td ta="center">{exam?.maxMarks}</Table.Td>
                    <Table.Td ta="center">
                      <Badge color={pct >= 80 ? 'green' : pct >= 60 ? 'yellow' : 'red'} variant="light">{pct}%</Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={passed ? 'green' : 'red'} variant="light">{passed ? 'PASS' : 'FAIL'}</Badge>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </Paper>
      )}
      {/* Print Footer (hidden on screen) */}
      <Box className="print-footer">
        <p>Generated on {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })} | ETLab ERP v1.0</p>
      </Box>
    </Stack>
  );
}
