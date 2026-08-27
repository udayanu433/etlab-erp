import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box
} from '@mantine/core';
import { IconEditCircle, IconMessageCircle, IconAlertTriangle, IconStar } from '@tabler/icons-react';

const REMARKS = [
  { id: 1, date: '2026-08-18', faculty: 'Dr. Anand K', course: 'CS301 - Data Structures', type: 'Positive', remark: 'Excellent performance in the recent lab assessment. Keep up the good work!', category: 'Academic' },
  { id: 2, date: '2026-08-15', faculty: 'Prof. Ramesh P', course: 'CS303 - Computer Networks', type: 'Warning', remark: 'Attendance has been irregular in the last two weeks. Please ensure consistent attendance.', category: 'Attendance' },
  { id: 3, date: '2026-08-10', faculty: 'Dr. Meera S', course: 'CS302 - Database Systems', type: 'Positive', remark: 'Outstanding project submission. The ER diagram and SQL queries were well-structured.', category: 'Project' },
  { id: 4, date: '2026-08-05', faculty: 'Dr. Suresh M', course: 'CS304 - Operating Systems', type: 'Neutral', remark: 'Suggested to participate more actively in class discussions and group activities.', category: 'General' },
  { id: 5, date: '2026-07-28', faculty: 'Prof. Lakshmi N', course: 'CS305 - Theory of Computation', type: 'Positive', remark: 'Good analytical skills shown in the midterm examination.', category: 'Academic' },
  { id: 6, date: '2026-07-20', faculty: 'Dr. Anand K', course: 'CS301 - Data Structures', type: 'Warning', remark: 'Assignment submissions have been late for the past two deadlines.', category: 'Assignment' },
];

const typeConfig = {
  Positive: { color: 'green', icon: IconStar },
  Warning: { color: 'yellow', icon: IconAlertTriangle },
  Neutral: { color: 'blue', icon: IconMessageCircle },
};

export default function StudentRemarks() {
  const positive = REMARKS.filter(r => r.type === 'Positive').length;
  const warnings = REMARKS.filter(r => r.type === 'Warning').length;

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconEditCircle size={28} color="white" />
          <div>
            <Title order={3} color="white">Remarks</Title>
            <Text size="sm" color="white" opacity={0.8}>Faculty remarks and observations about your performance</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Group><IconEditCircle size={20} color="#3c8dbc" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Total Remarks</Text>
          <Text fw={700} size="xl">{REMARKS.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconStar size={20} color="#00a65a" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Positive</Text>
          <Text fw={700} size="xl" color="green">{positive}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconAlertTriangle size={20} color="#f39c12" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Warnings</Text>
          <Text fw={700} size="xl" color="yellow">{warnings}</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Faculty Remarks</Text>
        </Box>
        <Stack spacing={0}>
          {REMARKS.map(r => {
            const config = typeConfig[r.type];
            const Icon = config.icon;
            return (
              <Box key={r.id} p="md" style={{ borderBottom: '1px solid #eee' }}>
                <Group position="apart" mb={4}>
                  <Group spacing="sm">
                    <Badge color={config.color} variant="light" leftSection={<Icon size={12} />}>{r.type}</Badge>
                    <Text size="xs" color="dimmed">{r.date}</Text>
                  </Group>
                  <Badge variant="outline" size="sm">{r.category}</Badge>
                </Group>
                <Text size="xs" color="blue" fw={600}>{r.faculty} — {r.course}</Text>
                <Text size="sm" mt={4}>{r.remark}</Text>
              </Box>
            );
          })}
        </Stack>
      </Paper>
    </Stack>
  );
}
