import { Paper, Text, Title, Stack, Group, Badge, Box, SimpleGrid } from '@mantine/core';
import { IconBook2, IconTarget, IconCheck } from '@tabler/icons-react';

const OUTCOMES = [
  { id: 1, code: 'PO1', title: 'Engineering Knowledge', description: 'Apply knowledge of mathematics, science, engineering fundamentals, and engineering specialization to the solution of complex engineering problems.' },
  { id: 2, code: 'PO2', title: 'Problem Analysis', description: 'Identify, formulate, research literature, and analyze complex engineering problems reaching substantiated conclusions using first principles of mathematics, natural sciences, and engineering sciences.' },
  { id: 3, code: 'PO3', title: 'Design/Development of Solutions', description: 'Design solutions for complex engineering problems and design system components or processes that meet the specified needs with appropriate consideration for public health and safety.' },
  { id: 4, code: 'PO4', title: 'Conduct Investigations of Complex Problems', description: 'Use research-based knowledge and research methods including design of experiments, analysis and interpretation of data, and synthesis of information to provide valid conclusions.' },
  { id: 5, code: 'PO5', title: 'Modern Tool Usage', description: 'Create, select, and apply appropriate techniques, resources, and modern engineering and IT tools including prediction and modeling to complex engineering activities.' },
  { id: 6, code: 'PO6', title: 'The Engineer and Society', description: 'Apply reasoning informed by the contextual knowledge to assess societal, health, safety, legal and cultural issues and the consequent responsibilities relevant to the professional engineering practice.' },
  { id: 7, code: 'PO7', title: 'Environment and Sustainability', description: 'Understand the impact of the professional engineering solutions in societal and environmental contexts, and demonstrate the knowledge of, and need for sustainable development.' },
  { id: 8, code: 'PO8', title: 'Ethics', description: 'Apply ethical principles and commit to professional ethics and responsibilities and norms of the engineering practice.' },
  { id: 9, code: 'PO9', title: 'Individual and Team Work', description: 'Function effectively as an individual, and as a member or leader in diverse teams, and in multidisciplinary settings.' },
  { id: 10, code: 'PO10', title: 'Communication', description: 'Communicate effectively on complex engineering activities with the engineering community and with society at large.' },
  { id: 11, code: 'PO11', title: 'Project Management and Finance', description: 'Demonstrate knowledge and understanding of the engineering and management principles and apply these to one\'s own work, as a member and leader in a team.' },
  { id: 12, code: 'PO12', title: 'Life-long Learning', description: 'Recognize the need for, and have the preparation and ability to engage in independent and life-long learning in the broadest context of technological change.' },
];

const PO_COLORS = ['#3c8dbc', '#00a65a', '#f39c12', '#605ca8', '#00c0ef', '#d9534f', '#3c8dbc', '#00a65a', '#f39c12', '#605ca8', '#00c0ef', '#d9534f'];

export default function StudentOutcomes() {
  return (
    <Stack p="xl" spacing="lg">
      <Title order={3}>Program Outcomes</Title>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconBook2 size={20} color="#3c8dbc" /></Group>
          <Text fw={700} size="xl" color="blue">{OUTCOMES.length}</Text>
          <Text size="xs" color="dimmed">Program Outcomes</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconTarget size={20} color="#00a65a" /></Group>
          <Text fw={700} size="xl" color="green">6</Text>
          <Text size="xs" color="dimmed">Program Specific Outcomes</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Group position="center"><IconCheck size={20} color="#f39c12" /></Group>
          <Text fw={700} size="xl" color="orange">3</Text>
          <Text size="xs" color="dimmed">Course Outcomes</Text>
        </Paper>
      </SimpleGrid>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Program Outcomes (POs)</Text>
        </Box>
        <Stack spacing={0}>
          {OUTCOMES.map((po, i) => (
            <Box key={po.id} p="md" style={{ borderBottom: i < OUTCOMES.length - 1 ? '1px solid #eee' : 'none' }}>
              <Group spacing="md" align="flex-start">
                <Badge
                  size="lg"
                  variant="filled"
                  color={PO_COLORS[i % PO_COLORS.length]}
                  style={{ color: 'white', minWidth: 50, flexShrink: 0 }}
                >
                  {po.code}
                </Badge>
                <div>
                  <Text fw={700} size="sm" mb={2}>{po.title}</Text>
                  <Text size="xs" color="dimmed" lh={1.5}>{po.description}</Text>
                </div>
              </Group>
            </Box>
          ))}
        </Stack>
      </Paper>
    </Stack>
  );
}
