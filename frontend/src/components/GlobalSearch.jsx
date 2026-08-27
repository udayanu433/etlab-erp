import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box, Text, Group, TextInput, Stack, Paper, Badge, ActionIcon, Kbd, Divider, ScrollArea
} from '@mantine/core';
import { IconSearch, IconX, IconArrowRight, IconBell, IconSchool, IconClock } from '@tabler/icons-react';

const NAV_ITEMS = [
  { to: '/student/dashboard', label: 'Dashboard', category: 'Navigation' },
  { to: '/student/profile', label: 'My Profile', category: 'Navigation' },
  { to: '/student/attendance', label: 'Attendance', category: 'Academic' },
  { to: '/student/exams', label: 'Results', category: 'Academic' },
  { to: '/student/timetable', label: 'Timetable', category: 'Academic' },
  { to: '/student/full-timetable', label: 'Full Timetable', category: 'Academic' },
  { to: '/student/assignments', label: 'Assignments', category: 'Academic' },
  { to: '/student/homework', label: 'Homeworks', category: 'Academic' },
  { to: '/student/materials', label: 'Study Materials', category: 'Resources' },
  { to: '/student/downloads', label: 'Downloads', category: 'Resources' },
  { to: '/student/laboratory', label: 'Laboratory', category: 'Academic' },
  { to: '/student/module-test', label: 'Module Test', category: 'Academic' },
  { to: '/student/weekly-test', label: 'Weekly Test', category: 'Academic' },
  { to: '/student/question-bank', label: 'Question Bank', category: 'Resources' },
  { to: '/student/video-lectures', label: 'Video Lectures', category: 'Resources' },
  { to: '/student/tutorials', label: 'Tutorials', category: 'Resources' },
  { to: '/student/online-class', label: 'Online Classes', category: 'Academic' },
  { to: '/student/registration', label: 'Course Registration', category: 'Registration' },
  { to: '/student/semester-registration', label: 'Semester Registration', category: 'Registration' },
  { to: '/student/subjects', label: 'Subjects', category: 'Academic' },
  { to: '/student/certificates', label: 'Certificates', category: 'Services' },
  { to: '/student/circulars', label: 'Circulars', category: 'Notifications' },
  { to: '/student/leave', label: 'Leave Request', category: 'Services' },
  { to: '/student/gate-pass', label: 'Gate Pass', category: 'Services' },
  { to: '/student/grievance', label: 'Grievance', category: 'Services' },
  { to: '/student/placements', label: 'Placements', category: 'Career' },
  { to: '/student/fees', label: 'Accounts', category: 'Finance' },
  { to: '/student/college-clubs', label: 'My Clubs', category: 'Activities' },
  { to: '/student/college-calendar', label: 'College Calendar', category: 'Academic' },
  { to: '/student/my-projects', label: 'Projects', category: 'Academic' },
  { to: '/student/program-outcomes', label: 'Program Outcomes', category: 'Academic' },
  { to: '/student/remarks', label: 'Remarks', category: 'Academic' },
  { to: '/student/survey', label: 'Survey', category: 'Activities' },
  { to: '/student/transport', label: 'Transport', category: 'Services' },
  { to: '/student/live', label: 'Live TV', category: 'Resources' },
  { to: '/student/messages', label: 'Messages', category: 'Communication' },
  { to: '/student/change-password', label: 'Change Password', category: 'Account' },
  { to: '/student/user-manual', label: 'User Manual', category: 'Help' },
  { to: '/student/ktu-announcements', label: 'KTU Announcements', category: 'Notifications' },
];

const CATEGORY_COLORS = {
  Navigation: 'blue',
  Academic: 'green',
  Resources: 'cyan',
  Registration: 'violet',
  Services: 'orange',
  Notifications: 'yellow',
  Career: 'teal',
  Finance: 'yellow',
  Activities: 'pink',
  Communication: 'blue',
  Account: 'gray',
  Help: 'gray',
};

export default function GlobalSearch({ opened, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Load recent searches
  useEffect(() => {
    try {
      const saved = localStorage.getItem('etlab-recent-searches');
      if (saved) setRecentSearches(JSON.parse(saved));
    } catch (e) {}
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (opened) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [opened]);

  // Search logic
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const q = query.toLowerCase();
    const matched = NAV_ITEMS
      .filter(item =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.to.toLowerCase().includes(q)
      )
      .slice(0, 10)
      .map(item => ({
        ...item,
        type: 'page',
        score: item.label.toLowerCase().startsWith(q) ? 2 : 1,
      }));

    setResults(matched.sort((a, b) => b.score - a.score));
    setSelectedIndex(0);
  }, [query]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!opened) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        handleSelect(results[selectedIndex]);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [opened, results, selectedIndex, onClose]);

  // Global keyboard shortcut (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleGlobalShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (opened) onClose();
        else onClose(); // Parent handles opening
      }
    };
    document.addEventListener('keydown', handleGlobalShortcut);
    return () => document.removeEventListener('keydown', handleGlobalShortcut);
  }, [opened, onClose]);

  const handleSelect = (item) => {
    // Save to recent searches
    const newRecent = [item.label, ...recentSearches.filter(r => r !== item.label)].slice(0, 5);
    setRecentSearches(newRecent);
    localStorage.setItem('etlab-recent-searches', JSON.stringify(newRecent));

    navigate(item.to);
    onClose();
  };

  if (!opened) return null;

  return (
    <Box
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 10000,
        display: 'flex',
        justifyContent: 'center',
        paddingTop: '10vh',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <Paper
        style={{ width: 550, maxHeight: '70vh', display: 'flex', flexDirection: 'column' }}
        shadow="xl"
        radius="md"
      >
        {/* Search Input */}
        <Group px="md" py="sm" style={{ borderBottom: '1px solid #eee' }}>
          <IconSearch size={20} color="#999" />
          <TextInput
            ref={inputRef}
            variant="unstyled"
            placeholder="Search pages, features, KTU announcements..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1 }}
            size="lg"
          />
          <Group spacing={4}>
            <Kbd size="xs">ESC</Kbd>
            <ActionIcon variant="subtle" size="sm" onClick={onClose}>
              <IconX size={16} />
            </ActionIcon>
          </Group>
        </Group>

        {/* Results */}
        <ScrollArea style={{ flex: 1 }}>
          {query.trim() === '' ? (
            <Box p="md">
              {recentSearches.length > 0 && (
                <>
                  <Text size="xs" fw={600} color="dimmed" tt="uppercase" mb={8}>Recent</Text>
                  <Stack spacing={4}>
                    {recentSearches.map((item, i) => {
                      const navItem = NAV_ITEMS.find(n => n.label === item);
                      return (
                        <Group
                          key={i}
                          p={6}
                          spacing="sm"
                          style={{ borderRadius: 4, cursor: 'pointer' }}
                          onClick={() => navItem && handleSelect(navItem)}
                          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f5f5f5'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                        >
                          <IconClock size={14} color="#999" />
                          <Text size="sm">{item}</Text>
                        </Group>
                      );
                    })}
                  </Stack>
                  <Divider my="md" />
                </>
              )}
              <Text size="xs" color="dimmed" ta="center">
                Type to search across all pages and features
              </Text>
            </Box>
          ) : results.length === 0 ? (
            <Box p="xl" ta="center">
              <Text color="dimmed">No results found for "{query}"</Text>
            </Box>
          ) : (
            <Stack spacing={0}>
              {results.map((item, i) => (
                <Group
                  key={item.to}
                  px="md"
                  py={10}
                  spacing="md"
                  style={{
                    cursor: 'pointer',
                    backgroundColor: i === selectedIndex ? '#e8f4fc' : 'transparent',
                    transition: 'background-color 0.1s',
                    borderBottom: '1px solid #f0f0f0',
                  }}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(i)}
                >
                  <Box style={{ width: 32, height: 32, borderRadius: 4, backgroundColor: `var(--mantine-color-${CATEGORY_COLORS[item.category]}-light)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <IconArrowRight size={14} color={`var(--mantine-color-${CATEGORY_COLORS[item.category]}-6)`} />
                  </Box>
                  <div style={{ flex: 1 }}>
                    <Text fw={600} size="sm">{item.label}</Text>
                    <Text size="xs" color="dimmed">{item.category} • {item.to}</Text>
                  </div>
                  {i === selectedIndex && <Kbd size="xs">↵</Kbd>}
                </Group>
              ))}
            </Stack>
          )}
        </ScrollArea>

        {/* Footer */}
        <Group px="md" py={6} style={{ borderTop: '1px solid #eee', backgroundColor: '#f8f9fa' }}>
          <Group spacing="xs">
            <Kbd size="xs">↑↓</Kbd>
            <Text size={10} color="dimmed">Navigate</Text>
          </Group>
          <Group spacing="xs">
            <Kbd size="xs">↵</Kbd>
            <Text size={10} color="dimmed">Open</Text>
          </Group>
          <Group spacing="xs">
            <Kbd size="xs">ESC</Kbd>
            <Text size={10} color="dimmed">Close</Text>
          </Group>
        </Group>
      </Paper>
    </Box>
  );
}
