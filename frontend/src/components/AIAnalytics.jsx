import { useState, useEffect } from 'react';
import {
  Paper, Text, Title, Group, Stack, Box, SimpleGrid, Badge,
  Table, Progress, ActionIcon, Tooltip, Divider, ScrollArea, Tabs
} from '@mantine/core';
import {
  IconBrain, IconChartBar, IconTrendingUp, IconClock,
  IconMessageCircle, IconSearch, IconRefresh, IconDownload,
  IconSchool, IconClipboardCheck, IconHelpCircle, IconWorld
} from '@tabler/icons-react';

// Mock analytics data (in production, this would come from the backend)
const MOCK_ANALYTICS = {
  overview: {
    totalQueries: 1247,
    todayQueries: 42,
    avgResponseTime: 1.8,
    successRate: 94.2,
    uniqueUsers: 89,
    avgSessionLength: 8.5,
  },
  intentDistribution: [
    { intent: 'rag_query', count: 523, percentage: 41.9, color: 'blue', label: 'Policy/RAG Queries' },
    { intent: 'erp_action', count: 312, percentage: 25.0, color: 'green', label: 'ERP Actions' },
    { intent: 'general', count: 287, percentage: 23.0, color: 'orange', label: 'General Chat' },
    { intent: 'greeting', count: 125, percentage: 10.0, color: 'violet', label: 'Greetings' },
  ],
  topTopics: [
    { topic: 'Attendance Policy', count: 186, trend: '+12%', icon: IconClipboardCheck },
    { topic: 'Grading System', count: 142, trend: '+8%', icon: IconSchool },
    { topic: 'Exam Schedule', count: 98, trend: '+15%', icon: IconClock },
    { topic: 'Revaluation Rules', count: 76, trend: '-3%', icon: IconHelpCircle },
    { topic: 'Fee Structure', count: 65, trend: '+5%', icon: IconWorld },
    { topic: 'Internal Assessment', count: 54, trend: '+22%', icon: IconClipboardCheck },
    { topic: 'Campus Placement', count: 48, trend: '+31%', icon: IconTrendingUp },
    { topic: 'Lab Rules', count: 38, trend: '-7%', icon: IconSchool },
  ],
  recentQueries: [
    { query: 'What is the KTU attendance policy?', intent: 'rag_query', time: '2 min ago', responseTime: 1.2, confidence: 0.92 },
    { query: 'Mark roll 12, 14, 15 absent for CS301', intent: 'erp_action', time: '5 min ago', responseTime: 0.8, confidence: 0.98 },
    { query: 'How does the grading system work?', intent: 'rag_query', time: '8 min ago', responseTime: 2.1, confidence: 0.88 },
    { query: 'Show my timetable for Monday', intent: 'erp_action', time: '12 min ago', responseTime: 0.5, confidence: 0.95 },
    { query: 'What are the revaluation rules?', intent: 'rag_query', time: '15 min ago', responseTime: 1.9, confidence: 0.85 },
    { query: 'Tell me about campus placements', intent: 'rag_query', time: '18 min ago', responseTime: 2.3, confidence: 0.78 },
  ],
  hourlyDistribution: [
    { hour: '9 AM', count: 8 },
    { hour: '10 AM', count: 12 },
    { hour: '11 AM', count: 15 },
    { hour: '12 PM', count: 6 },
    { hour: '2 PM', count: 18 },
    { hour: '3 PM', count: 14 },
    { hour: '4 PM', count: 10 },
    { hour: '5 PM', count: 5 },
  ],
  knowledgeBaseStats: {
    totalDocuments: 12,
    totalChunks: 342,
    lastUpdated: '2026-08-23',
    avgQueryAccuracy: 87.5,
  },
};

const INTENT_COLORS = {
  rag_query: 'blue',
  erp_action: 'green',
  general: 'orange',
  greeting: 'violet',
};

function StatCard({ icon: Icon, label, value, color, trend }) {
  return (
    <Paper p="md" radius="md" withBorder>
      <Group position="apart">
        <Group spacing="sm">
          <Box style={{
            width: 40, height: 40, borderRadius: 8,
            backgroundColor: `var(--mantine-color-${color}-light)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={20} color={`var(--mantine-color-${color}-6)`} />
          </Box>
          <div>
            <Text size="xs" color="dimmed">{label}</Text>
            <Text fw={700} size="xl">{value}</Text>
          </div>
        </Group>
        {trend && (
          <Badge variant="light" color={trend.startsWith('+') ? 'green' : 'red'} size="sm">
            {trend}
          </Badge>
        )}
      </Group>
    </Paper>
  );
}

export default function AIAnalytics({ visible, onClose }) {
  const [analytics, setAnalytics] = useState(MOCK_ANALYTICS);
  const [activeTab, setActiveTab] = useState('overview');

  if (!visible) return null;

  const maxHourlyCount = Math.max(...analytics.hourlyDistribution.map(h => h.count));

  return (
    <Box
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 10001,
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        padding: 20,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <Paper
        style={{ width: '90vw', maxWidth: 1000, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        shadow="xl"
        radius="md"
      >
        {/* Header */}
        <Box p="md" style={{ background: 'linear-gradient(135deg, #3c8dbc 0%, #2874a6 100%)', flexShrink: 0 }}>
          <Group position="apart">
            <Group spacing="sm">
              <IconBrain size={24} color="white" />
              <div>
                <Text fw={800} size="lg" color="white">AI Analytics Dashboard</Text>
                <Text size="xs" color="white" opacity={0.8}>Query patterns, usage stats, and performance metrics</Text>
              </div>
            </Group>
            <ActionIcon variant="subtle" color="white" onClick={onClose}>
              <IconDownload size={20} />
            </ActionIcon>
          </Group>
        </Box>

        {/* Tabs */}
        <Tabs value={activeTab} onChange={setActiveTab} variant="pills" p="xs" style={{ borderBottom: '1px solid #eee' }}>
          <Tabs.List grow>
            <Tabs.Tab value="overview" leftSection={<IconChartBar size={14} />}>Overview</Tabs.Tab>
            <Tabs.Tab value="topics" leftSection={<IconTrendingUp size={14} />}>Topics</Tabs.Tab>
            <Tabs.Tab value="recent" leftSection={<IconMessageCircle size={14} />}>Recent</Tabs.Tab>
            <Tabs.Tab value="knowledge" leftSection={<IconWorld size={14} />}>Knowledge Base</Tabs.Tab>
          </Tabs.List>
        </Tabs>

        {/* Content */}
        <ScrollArea style={{ flex: 1 }} p="md">
          {activeTab === 'overview' && (
            <Stack spacing="lg">
              {/* Stats Grid */}
              <SimpleGrid cols={3}>
                <StatCard icon={IconMessageCircle} label="Total Queries" value={analytics.overview.totalQueries.toLocaleString()} color="blue" />
                <StatCard icon={IconTrendingUp} label="Today's Queries" value={analytics.overview.todayQueries} color="green" trend="+18%" />
                <StatCard icon={IconClock} label="Avg Response Time" value={`${analytics.overview.avgResponseTime}s`} color="orange" />
                <StatCard icon={IconBrain} label="Success Rate" value={`${analytics.overview.successRate}%`} color="violet" />
                <StatCard icon={IconSearch} label="Unique Users" value={analytics.overview.uniqueUsers} color="teal" />
                <StatCard icon={IconClock} label="Avg Session" value={`${analytics.overview.avgSessionLength}m`} color="cyan" />
              </SimpleGrid>

              {/* Intent Distribution */}
              <Paper p="md" radius="md" withBorder>
                <Text fw={700} size="sm" mb="md">Intent Distribution</Text>
                <Stack spacing="sm">
                  {analytics.intentDistribution.map((item) => (
                    <Group key={item.intent} spacing="md">
                      <Badge color={item.color} variant="light" style={{ minWidth: 120 }}>{item.label}</Badge>
                      <Progress
                        value={item.percentage}
                        color={item.color}
                        size="lg"
                        radius="sm"
                        style={{ flex: 1 }}
                      />
                      <Text size="sm" fw={600} style={{ minWidth: 50 }}>{item.count}</Text>
                      <Text size="xs" color="dimmed" style={{ minWidth: 40 }}>{item.percentage}%</Text>
                    </Group>
                  ))}
                </Stack>
              </Paper>

              {/* Hourly Distribution */}
              <Paper p="md" radius="md" withBorder>
                <Text fw={700} size="sm" mb="md">Query Distribution by Hour</Text>
                <Group spacing="xs" align="flex-end" style={{ height: 120 }}>
                  {analytics.hourlyDistribution.map((item, i) => (
                    <Stack key={i} spacing={2} align="center" style={{ flex: 1 }}>
                      <Text size={9} color="dimmed">{item.count}</Text>
                      <Box
                        style={{
                          width: '100%',
                          height: `${(item.count / maxHourlyCount) * 80}px`,
                          backgroundColor: item.count === Math.max(...analytics.hourlyDistribution.map(h => h.count))
                            ? '#3c8dbc' : '#e9ecef',
                          borderRadius: '4px 4px 0 0',
                          minHeight: 4,
                        }}
                      />
                      <Text size={8} color="dimmed">{item.hour}</Text>
                    </Stack>
                  ))}
                </Group>
              </Paper>
            </Stack>
          )}

          {activeTab === 'topics' && (
            <Stack spacing="md">
              <Paper p="md" radius="md" withBorder>
                <Text fw={700} size="sm" mb="md">Top Query Topics</Text>
                <Table striped>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Topic</Table.Th>
                      <Table.Th ta="center">Queries</Table.Th>
                      <Table.Th ta="center">Trend</Table.Th>
                      <Table.Th ta="center">Share</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {analytics.topTopics.map((topic, i) => {
                      const Icon = topic.icon;
                      const maxCount = analytics.topTopics[0].count;
                      return (
                        <Table.Tr key={i}>
                          <Table.Td>
                            <Group spacing="sm">
                              <Text fw={700} color="dimmed" size="sm">#{i + 1}</Text>
                              <Icon size={16} color="#3c8dbc" />
                              <Text fw={600} size="sm">{topic.topic}</Text>
                            </Group>
                          </Table.Td>
                          <Table.Td ta="center">{topic.count}</Table.Td>
                          <Table.Td ta="center">
                            <Badge
                              color={topic.trend.startsWith('+') ? 'green' : 'red'}
                              variant="light"
                              size="sm"
                            >
                              {topic.trend}
                            </Badge>
                          </Table.Td>
                          <Table.Td ta="center" style={{ width: 200 }}>
                            <Progress
                              value={(topic.count / maxCount) * 100}
                              size="sm"
                              color="blue"
                              radius="sm"
                            />
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </Paper>
            </Stack>
          )}

          {activeTab === 'recent' && (
            <Stack spacing="md">
              <Paper p="md" radius="md" withBorder>
                <Text fw={700} size="sm" mb="md">Recent Queries</Text>
                <Table striped>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Query</Table.Th>
                      <Table.Th ta="center">Intent</Table.Th>
                      <Table.Th ta="center">Time</Table.Th>
                      <Table.Th ta="center">Response</Table.Th>
                      <Table.Th ta="center">Confidence</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {analytics.recentQueries.map((q, i) => (
                      <Table.Tr key={i}>
                        <Table.Td>
                          <Text fw={500} size="sm" lineClamp={1}>{q.query}</Text>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Badge color={INTENT_COLORS[q.intent]} variant="light" size="xs">
                            {q.intent.replace('_', ' ')}
                          </Badge>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Text size="xs" color="dimmed">{q.time}</Text>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Text size="xs" color="dimmed">{q.responseTime}s</Text>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Group spacing={4} position="center">
                            <Box style={{
                              width: 40, height: 6, borderRadius: 3,
                              backgroundColor: '#e9ecef', overflow: 'hidden',
                            }}>
                              <Box style={{
                                width: `${q.confidence * 100}%`, height: '100%',
                                backgroundColor: q.confidence >= 0.8 ? '#00a65a' : q.confidence >= 0.6 ? '#f39c12' : '#d9534f',
                                borderRadius: 3,
                              }} />
                            </Box>
                            <Text size={9} color="dimmed">{Math.round(q.confidence * 100)}%</Text>
                          </Group>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Paper>
            </Stack>
          )}

          {activeTab === 'knowledge' && (
            <Stack spacing="md">
              <SimpleGrid cols={2}>
                <Paper p="md" radius="md" withBorder>
                  <Group spacing="sm" mb="md">
                    <IconWorld size={20} color="#3c8dbc" />
                    <Text fw={700} size="sm">Knowledge Base Stats</Text>
                  </Group>
                  <Stack spacing="xs">
                    <Group position="apart">
                      <Text size="sm" color="dimmed">Documents</Text>
                      <Text fw={600}>{analytics.knowledgeBaseStats.totalDocuments}</Text>
                    </Group>
                    <Group position="apart">
                      <Text size="sm" color="dimmed">Total Chunks</Text>
                      <Text fw={600}>{analytics.knowledgeBaseStats.totalChunks}</Text>
                    </Group>
                    <Group position="apart">
                      <Text size="sm" color="dimmed">Last Updated</Text>
                      <Text fw={600}>{analytics.knowledgeBaseStats.lastUpdated}</Text>
                    </Group>
                    <Group position="apart">
                      <Text size="sm" color="dimmed">Avg Accuracy</Text>
                      <Text fw={600} color="green">{analytics.knowledgeBaseStats.avgQueryAccuracy}%</Text>
                    </Group>
                  </Stack>
                </Paper>

                <Paper p="md" radius="md" withBorder>
                  <Group spacing="sm" mb="md">
                    <IconBrain size={20} color="#605ca8" />
                    <Text fw={700} size="sm">Query Performance</Text>
                  </Group>
                  <Stack spacing="xs">
                    <Group position="apart">
                      <Text size="sm" color="dimmed">Avg Confidence</Text>
                      <Text fw={600}>87.5%</Text>
                    </Group>
                    <Group position="apart">
                      <Text size="sm" color="dimmed">Query Rewrites</Text>
                      <Text fw={600}>34%</Text>
                    </Group>
                    <Group position="apart">
                      <Text size="sm" color="dimmed">Fallback Rate</Text>
                      <Text fw={600} color="yellow">12%</Text>
                    </Group>
                    <Group position="apart">
                      <Text size="sm" color="dimmed">Cache Hit Rate</Text>
                      <Text fw={600} color="green">68%</Text>
                    </Group>
                  </Stack>
                </Paper>
              </SimpleGrid>

              <Paper p="md" radius="md" withBorder>
                <Group spacing="sm" mb="md">
                  <IconRefresh size={16} color="#3c8dbc" />
                  <Text fw={700} size="sm">Top Knowledge Sources</Text>
                </Group>
                <Table>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Document</Table.Th>
                      <Table.Th ta="center">Chunks</Table.Th>
                      <Table.Th ta="center">Queries Served</Table.Th>
                      <Table.Th ta="center">Accuracy</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {[
                      { name: 'ktu_attendance_policy.txt', chunks: 28, queries: 342, accuracy: 92 },
                      { name: 'ktu_grading_system.txt', chunks: 45, queries: 256, accuracy: 89 },
                      { name: 'ktu_student_handbook.md', chunks: 62, queries: 198, accuracy: 85 },
                      { name: 'ktu_ordinance_1.md', chunks: 35, queries: 124, accuracy: 88 },
                    ].map((doc, i) => (
                      <Table.Tr key={i}>
                        <Table.Td><Text fw={500} size="sm">{doc.name}</Text></Table.Td>
                        <Table.Td ta="center">{doc.chunks}</Table.Td>
                        <Table.Td ta="center">{doc.queries}</Table.Td>
                        <Table.Td ta="center">
                          <Badge color={doc.accuracy >= 90 ? 'green' : doc.accuracy >= 80 ? 'yellow' : 'red'} variant="light">
                            {doc.accuracy}%
                          </Badge>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Paper>
            </Stack>
          )}
        </ScrollArea>
      </Paper>
    </Box>
  );
}
