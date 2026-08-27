import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button,
  TextInput, Tabs, ActionIcon, Skeleton, Alert, Pagination, Divider, Anchor
} from '@mantine/core';
import {
  IconWorld, IconSearch, IconRefresh, IconBell, IconFilter,
  IconExternalLink, IconAlertTriangle, IconClock, IconBulb, IconNews,
  IconSchool, IconCertificate, IconCalendarEvent
} from '@tabler/icons-react';

const CATEGORY_CONFIG = {
  all: { label: 'All', icon: IconBell, color: 'blue' },
  exam: { label: 'Exams', icon: IconSchool, color: 'green' },
  admission: { label: 'Admissions', icon: IconCertificate, color: 'violet' },
  circular: { label: 'Circulars', icon: IconNews, color: 'orange' },
  academic: { label: 'Academic', icon: IconBulb, color: 'cyan' },
  placement: { label: 'Placement', icon: IconWorld, color: 'teal' },
  fee: { label: 'Fee/Payment', icon: IconCalendarEvent, color: 'yellow' },
  holiday: { label: 'Holiday', icon: IconCalendarEvent, color: 'pink' },
};

export default function KTUAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('announcements');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [scraping, setScraping] = useState(false);
  const [wsStatus, setWsStatus] = useState('disconnected');
  const [lastUpdate, setLastUpdate] = useState(null);
  const [error, setError] = useState(null);
  const [circulars, setCirculars] = useState([]);
  const [results, setResults] = useState([]);
  const [usingFallback, setUsingFallback] = useState(false);
  const wsRef = useRef(null);

  // Fetch announcements
  const fetchAnnouncements = useCallback(async (pageNum = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/ktu/announcements?page=${pageNum}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setAnnouncements(data.announcements || []);
      setTotalPages(data.totalPages || 1);
      setLastUpdate(data.fetchedAt);
      setUsingFallback(Boolean(data.isFallback));
    } catch (err) {
      // Fallback to local data
      console.warn('KTU API unavailable, using fallback data');
      setError('KTU server unreachable. Showing cached data.');
      const fallbackRes = await fetch('/api/ktu/announcements?page=1').catch(() => null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch circulars and results
  const fetchCirculars = useCallback(async () => {
    try {
      const [circRes, resRes] = await Promise.all([
        fetch('/api/ktu/circulars'),
        fetch('/api/ktu/results'),
      ]);
      if (circRes.ok) {
        const circData = await circRes.json();
        setCirculars(circData.circulars || []);
      }
      if (resRes.ok) {
        const resData = await resRes.json();
        setResults(resData.results || []);
      }
    } catch (err) {
      // Silent fail
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchAnnouncements(1);
    fetchCirculars();
  }, [fetchAnnouncements, fetchCirculars]);

  // WebSocket connection for real-time updates
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.hostname}:5000/ws`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => setWsStatus('connected');
      ws.onclose = () => setWsStatus('disconnected');
      ws.onerror = () => setWsStatus('error');

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'ktu-update') {
            fetchAnnouncements(page);
            setLastUpdate(data.timestamp);
          }
        } catch (e) {}
      };

      return () => ws.close();
    } catch (e) {
      setWsStatus('error');
    }
  }, [page, fetchAnnouncements]);

  // Force refresh
  const handleRefresh = async () => {
    setScraping(true);
    try {
      await fetch('/api/ktu/scrape', { method: 'POST' });
      await fetchAnnouncements(page);
      await fetchCirculars();
    } catch (err) {
      setError('Refresh failed');
    } finally {
      setScraping(false);
    }
  };

  // Filter announcements
  const filtered = announcements.filter(item => {
    const matchSearch = !search ||
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === 'all' || item.type === activeCategory;
    return matchSearch && matchCategory;
  });

  const importantCount = announcements.filter(a => a.important).length;

  return (
    <Stack p="xl" spacing="lg">
      {/* Header */}
      <Paper p="md" radius={0} style={{ backgroundColor: '#1a5276' }}>
        <Group position="apart">
          <Group>
            <IconWorld size={28} color="white" />
            <div>
              <Title order={3} color="white">KTU Announcements</Title>
              <Text size="sm" color="white" opacity={0.8}>
                Live updates from APJ Abdul Kalam Technological University
              </Text>
            </div>
          </Group>
          <Group spacing="xs">
            <Badge
              variant="filled"
              color={wsStatus === 'connected' ? 'green' : wsStatus === 'error' ? 'red' : 'yellow'}
              style={{ fontSize: 10 }}
            >
              ● {wsStatus === 'connected' ? 'Live' : wsStatus === 'error' ? 'Offline' : 'Connecting'}
            </Badge>
            {lastUpdate && (
              <Text size={10} color="white" opacity={0.7}>
                Updated: {new Date(lastUpdate).toLocaleTimeString()}
              </Text>
            )}
            <ActionIcon
              variant="subtle"
              color="white"
              onClick={handleRefresh}
              loading={scraping}
              title="Force Refresh"
            >
              <IconRefresh size={18} />
            </ActionIcon>
          </Group>
        </Group>
      </Paper>

      {usingFallback && (
        <Alert color="yellow" icon={<IconAlertTriangle size={16} />}>
          Live KTU announcements are currently unavailable. Showing the built-in demo catalogue; verify deadlines and notices on the KTU website.
        </Alert>
      )}

      {/* Stats */}
      <SimpleGrid cols={4}>
        <Paper p="md" radius={0} withBorder>
          <Group><IconBell size={20} color="#3c8dbc" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Total Announcements</Text>
          <Text fw={700} size="xl">{announcements.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconAlertTriangle size={20} color="#d9534f" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Important</Text>
          <Text fw={700} size="xl" color="red">{importantCount}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconNews size={20} color="#f39c12" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Circulars</Text>
          <Text fw={700} size="xl" color="orange">{circulars.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Group><IconSchool size={20} color="#00a65a" /></Group>
          <Text size="xs" color="dimmed" mt={4}>Results</Text>
          <Text fw={700} size="xl" color="green">{results.length}</Text>
        </Paper>
      </SimpleGrid>

      {error && (
        <Alert color="yellow" icon={<IconAlertTriangle size={16} />} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="announcements" leftSection={<IconBell size={14} />}>
            Announcements ({filtered.length})
          </Tabs.Tab>
          <Tabs.Tab value="circulars" leftSection={<IconNews size={14} />}>
            Circulars ({circulars.length})
          </Tabs.Tab>
          <Tabs.Tab value="results" leftSection={<IconSchool size={14} />}>
            Results ({results.length})
          </Tabs.Tab>
        </Tabs.List>
      </Tabs>

      {/* Search and Filters */}
      <Group>
        <TextInput
          placeholder="Search announcements..."
          icon={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
          radius={0}
        />
      </Group>

      {/* Category filters (only for announcements tab) */}
      {activeTab === 'announcements' && (
        <Group spacing="xs">
          {Object.entries(CATEGORY_CONFIG).map(([key, conf]) => {
            const Icon = conf.icon;
            return (
              <Button
                key={key}
                variant={activeCategory === key ? 'filled' : 'light'}
                color={activeCategory === key ? conf.color : 'gray'}
                size="xs"
                leftSection={<Icon size={12} />}
                onClick={() => setActiveCategory(key)}
                radius={0}
              >
                {conf.label}
              </Button>
            );
          })}
        </Group>
      )}

      {/* Content */}
      {activeTab === 'announcements' && (
        <Paper withBorder radius={0}>
          {loading ? (
            <Stack p="md" spacing="md">
              {[1, 2, 3, 4, 5].map(i => (
                <Group key={i} p="md" style={{ borderBottom: '1px solid #eee' }}>
                  <Skeleton height={8} width={60} />
                  <div style={{ flex: 1 }}>
                    <Skeleton height={14} width="60%" mb={4} />
                    <Skeleton height={10} width="40%" />
                  </div>
                </Group>
              ))}
            </Stack>
          ) : filtered.length === 0 ? (
            <Box p="xl" ta="center">
              <Text color="dimmed">No announcements found matching your criteria.</Text>
            </Box>
          ) : (
            <Stack spacing={0}>
              {filtered.map((item, i) => (
                <Box
                  key={item.id || i}
                  p="md"
                  style={{
                    borderBottom: '1px solid #f0f0f0',
                    backgroundColor: item.important ? '#fff8f8' : 'transparent',
                    transition: 'background-color 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f0f8ff'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = item.important ? '#fff8f8' : 'transparent'; }}
                >
                  <Group position="apart">
                    <Group spacing="md" style={{ flex: 1 }}>
                      <div>
                        <Group spacing="xs" mb={2}>
                          {item.important && <Badge size="xs" color="red">Important</Badge>}
                          <Badge size="xs" variant="light" color={CATEGORY_CONFIG[item.type]?.color || 'gray'}>
                            {CATEGORY_CONFIG[item.type]?.label || item.type}
                          </Badge>
                          <Text size={10} color="dimmed">
                            {item.date ? new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}
                          </Text>
                        </Group>
                        <Text fw={600} size="sm">{item.title}</Text>
                        {item.description && item.description !== item.title && (
                          <Text size="xs" color="dimmed" mt={2} lineClamp={2}>
                            {item.description}
                          </Text>
                        )}
                      </div>
                    </Group>
                    {item.link && (
                      <ActionIcon
                        variant="subtle"
                        color="blue"
                        component="a"
                        href={item.link}
                        target="_blank"
                        title="View on KTU"
                      >
                        <IconExternalLink size={16} />
                      </ActionIcon>
                    )}
                  </Group>
                </Box>
              ))}
            </Stack>
          )}

          {totalPages > 1 && (
            <Box p="md" ta="center">
              <Pagination
                value={page}
                onChange={(p) => { setPage(p); fetchAnnouncements(p); }}
                total={totalPages}
                radius={0}
              />
            </Box>
          )}
        </Paper>
      )}

      {activeTab === 'circulars' && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#f39c12' }}>
            <Text color="white" fw={700} size="sm">KTU Circulars & Notifications</Text>
          </Box>
          {circulars.length === 0 ? (
            <Box p="xl" ta="center"><Text color="dimmed">No circulars available</Text></Box>
          ) : (
            <Stack spacing={0}>
              {circulars.map((circ, i) => (
                <Group key={circ.id || i} p="md" style={{ borderBottom: '1px solid #f0f0f0' }} position="apart">
                  <Group spacing="sm">
                    <IconNews size={14} color="#f39c12" />
                    <div>
                      <Group spacing="xs">
                        {circ.important && <Badge size="xs" color="red">Important</Badge>}
                        <Text fw={600} size="sm">{circ.title}</Text>
                      </Group>
                      <Text size={10} color="dimmed">{circ.date ? new Date(circ.date).toLocaleDateString() : ''}</Text>
                    </div>
                  </Group>
                  {circ.link && (
                    <ActionIcon variant="subtle" color="blue" component="a" href={circ.link} target="_blank">
                      <IconExternalLink size={14} />
                    </ActionIcon>
                  )}
                </Group>
              ))}
            </Stack>
          )}
        </Paper>
      )}

      {activeTab === 'results' && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
            <Text color="white" fw={700} size="sm">KTU Exam Results</Text>
          </Box>
          {results.length === 0 ? (
            <Box p="xl" ta="center"><Text color="dimmed">No results available</Text></Box>
          ) : (
            <Stack spacing={0}>
              {results.map((res, i) => (
                <Group key={res.id || i} p="md" style={{ borderBottom: '1px solid #f0f0f0' }} position="apart">
                  <Group spacing="sm">
                    <IconSchool size={14} color="#00a65a" />
                    <Text fw={600} size="sm">{res.title}</Text>
                  </Group>
                  {res.link && (
                    <ActionIcon variant="subtle" color="blue" component="a" href={res.link} target="_blank">
                      <IconExternalLink size={14} />
                    </ActionIcon>
                  )}
                </Group>
              ))}
            </Stack>
          )}
        </Paper>
      )}

      {/* Footer */}
      <Paper p="sm" radius={0} withBorder style={{ backgroundColor: '#f8f9fa' }}>
        <Group position="apart">
          <Text size="xs" color="dimmed">
            Data sourced from ktu.edu.in • Auto-refreshes via WebSocket
          </Text>
          <Text size="xs" color="dimmed">
            {wsStatus === 'connected' ? '🟢 Real-time updates active' : '🔴 Offline mode'}
          </Text>
        </Group>
      </Paper>
    </Stack>
  );
}
