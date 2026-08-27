import { useState, useEffect, useRef, useCallback } from 'react';
import { Paper, Text, Box, Group, Badge, ScrollArea, ActionIcon, Modal, Divider } from '@mantine/core';
import { IconBell, IconX, IconChevronUp, IconChevronDown, IconPlayerPlay, IconPlayerPause } from '@tabler/icons-react';
import { apiFetch } from '../utils/auth';

const FALLBACK_NOTICES = [
  { id: 1, title: 'Welcome to ETLab ERP', content: 'Welcome to the new academic year. Please check your profile and update your details. All students are requested to complete their profile within the first week.', type: 'info', createdAt: '2026-08-20' },
  { id: 2, title: 'Exam Schedule Published', content: 'End semester examination schedule has been published. Check the Exams section for detailed timetable and venue information.', type: 'exam', createdAt: '2026-08-19' },
  { id: 3, title: 'Assignment Deadline Extended', content: 'The deadline for CS301 Data Structures assignment has been extended to August 28th. Submit before the new deadline.', type: 'deadline', createdAt: '2026-08-18' },
  { id: 4, title: 'Campus Drive - TCS', content: 'TCS will be conducting campus recruitment on September 5th. Eligible students (CGPA >= 6.0) should register in the Placements section.', type: 'event', createdAt: '2026-08-17' },
  { id: 5, title: 'Library Book Return Reminder', content: 'Several library books are overdue. Please return them within 3 days to avoid fine. Check the library portal for details.', type: 'warning', createdAt: '2026-08-16' },
  { id: 6, title: 'Holiday Notice - Onam', content: 'College will remain closed on September 15th on account of Onam festival. Classes will resume on September 16th.', type: 'holiday', createdAt: '2026-08-15' },
  { id: 7, title: 'Sports Day Announcement', content: 'Annual sports day will be held on September 20th. All students are encouraged to participate. Register through the Activities section.', type: 'event', createdAt: '2026-08-14' },
];

const TYPE_CONFIG = {
  info: { color: 'blue', icon: '📢' },
  exam: { color: 'green', icon: '📝' },
  deadline: { color: 'red', icon: '⏰' },
  event: { color: 'violet', icon: '🎉' },
  warning: { color: 'yellow', icon: '⚠️' },
  holiday: { color: 'cyan', icon: '🏖️' },
};

export default function NoticeBoard() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [expandedNotice, setExpandedNotice] = useState(null);
  const tickerRef = useRef(null);
  const intervalRef = useRef(null);
  const scrollPosRef = useRef(0);
  const itemHeightRef = useRef(70);

  useEffect(() => {
    apiFetch('/api/notices')
      .then((r) => r.json())
      .then((data) => {
        const items = Array.isArray(data) ? data : data.notices || [];
        setNotices(items.length > 0 ? items : FALLBACK_NOTICES);
      })
      .catch(() => {
        setNotices(FALLBACK_NOTICES);
      })
      .finally(() => setLoading(false));
  }, []);

  // Auto-scroll ticker (etlab's slideUp + appendTo pattern)
  useEffect(() => {
    if (notices.length <= 1 || isPaused) return;

    intervalRef.current = setInterval(() => {
      if (!tickerRef.current) return;

      const container = tickerRef.current;
      const items = container.querySelectorAll('.ticker-item');
      if (!items.length) return;

      const itemH = items[0].offsetHeight || 70;
      itemHeightRef.current = itemH;
      scrollPosRef.current += itemH;

      // Smooth scroll down
      container.scrollTo({
        top: scrollPosRef.current,
        behavior: 'smooth',
      });

      // When we've scrolled past all items, reset to top
      if (scrollPosRef.current >= (items.length * itemH) - container.clientHeight) {
        setTimeout(() => {
          scrollPosRef.current = 0;
          container.scrollTo({ top: 0, behavior: 'smooth' });
        }, 2500);
      }
    }, 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [notices, isPaused]);

  // Manual scroll controls
  const scrollUp = useCallback(() => {
    if (!tickerRef.current) return;
    const itemH = itemHeightRef.current;
    scrollPosRef.current = Math.max(0, scrollPosRef.current - itemH);
    tickerRef.current.scrollTo({ top: scrollPosRef.current, behavior: 'smooth' });
  }, []);

  const scrollDown = useCallback(() => {
    if (!tickerRef.current) return;
    const itemH = itemHeightRef.current;
    const maxScroll = tickerRef.current.scrollHeight - tickerRef.current.clientHeight;
    scrollPosRef.current = Math.min(maxScroll, scrollPosRef.current + itemH);
    tickerRef.current.scrollTo({ top: scrollPosRef.current, behavior: 'smooth' });
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <>
      <Paper withBorder radius={0}>
        {/* Header */}
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Group position="apart">
            <Group spacing="xs">
              <IconBell size={16} color="white" />
              <Text color="white" fw={700} size="sm">Notice Board</Text>
            </Group>
            <Group spacing="xs">
              <Badge size="sm" variant="filled" color="red" style={{ color: 'white' }}>
                {notices.length}
              </Badge>
            </Group>
          </Group>
        </Box>

        {/* Ticker Controls */}
        <Group position="apart" px="sm" py={4} style={{ borderBottom: '1px solid #eee', backgroundColor: '#f8f9fa' }}>
          <Group spacing={4}>
            <ActionIcon
              variant="subtle"
              size="sm"
              onClick={() => setIsPaused(!isPaused)}
              color={isPaused ? 'red' : 'blue'}
              title={isPaused ? 'Resume auto-scroll' : 'Pause auto-scroll'}
            >
              {isPaused ? <IconPlayerPlay size={14} /> : <IconPlayerPause size={14} />}
            </ActionIcon>
            <Text size={10} color="dimmed">
              {isPaused ? 'Paused' : 'Auto-scrolling'}
            </Text>
          </Group>
          <Group spacing={2}>
            <ActionIcon variant="subtle" size="sm" onClick={scrollUp} title="Scroll up">
              <IconChevronUp size={14} />
            </ActionIcon>
            <ActionIcon variant="subtle" size="sm" onClick={scrollDown} title="Scroll down">
              <IconChevronDown size={14} />
            </ActionIcon>
          </Group>
        </Group>

        {/* News Ticker Content */}
        {loading ? (
          <Box p="md" ta="center">
            <Text size="sm" color="dimmed">Loading notices...</Text>
          </Box>
        ) : notices.length === 0 ? (
          <Box p="md" ta="center">
            <Text size="sm" color="dimmed">No notices available</Text>
          </Box>
        ) : (
          <Box
            ref={tickerRef}
            style={{
              height: 280,
              overflow: 'auto',
              scrollBehavior: 'smooth',
            }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {notices.map((notice, i) => {
              const typeConf = TYPE_CONFIG[notice.type] || TYPE_CONFIG.info;
              const isExpanded = expandedNotice === notice.id;
              return (
                <Box
                  key={notice.id || i}
                  className="ticker-item"
                  p="sm"
                  style={{
                    borderBottom: '1px solid #f0f0f0',
                    transition: 'all 0.2s',
                    cursor: 'pointer',
                    backgroundColor: isExpanded ? '#f0f8ff' : 'transparent',
                  }}
                  onClick={() => setExpandedNotice(isExpanded ? null : notice.id)}
                  onMouseEnter={(e) => {
                    if (!isExpanded) e.currentTarget.style.backgroundColor = '#f8f9fa';
                  }}
                  onMouseLeave={(e) => {
                    if (!isExpanded) e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Group spacing="xs" mb={2}>
                    <span style={{ fontSize: 12 }}>{typeConf.icon}</span>
                    <Badge size="xs" variant="light" color={typeConf.color}>
                      {notice.type || 'info'}
                    </Badge>
                    <Text size={10} color="dimmed" ml="auto">
                      {formatDate(notice.createdAt)}
                    </Text>
                  </Group>
                  <Text fw={700} size="xs" color="#333" mb={2}>
                    {notice.title || 'Notice'}
                  </Text>
                  <Text size="xs" color="dimmed" lh={1.4}>
                    {isExpanded
                      ? notice.content
                      : notice.content?.substring(0, 100) + (notice.content?.length > 100 ? '...' : '')}
                  </Text>
                  {!isExpanded && notice.content?.length > 100 && (
                    <Text size={10} color="blue" mt={2}>Click to read more</Text>
                  )}
                </Box>
              );
            })}
          </Box>
        )}

        {/* Footer ticker bar (etlab-style scrolling text) */}
        {notices.length > 0 && (
          <Box
            p={4}
            style={{
              borderTop: '1px solid #3c8dbc',
              backgroundColor: '#f0f8ff',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{
              display: 'inline-block',
              animation: isPaused ? 'none' : 'ticker-scroll 20s linear infinite',
              fontSize: 11,
              color: '#3c8dbc',
              fontWeight: 600,
            }}>
              📢 {notices.map(n => n.title).join('  •  ')}
            </div>
          </Box>
        )}
      </Paper>

      {/* Expanded notice modal */}
      <Modal
        opened={expandedNotice !== null}
        onClose={() => setExpandedNotice(null)}
        title="Notice Details"
        size="md"
      >
        {expandedNotice !== null && (() => {
          const notice = notices.find(n => n.id === expandedNotice);
          if (!notice) return null;
          const typeConf = TYPE_CONFIG[notice.type] || TYPE_CONFIG.info;
          return (
            <Box>
              <Group spacing="xs" mb="md">
                <span style={{ fontSize: 16 }}>{typeConf.icon}</span>
                <Badge color={typeConf.color} variant="light">{notice.type}</Badge>
                <Text size="xs" color="dimmed">{formatDate(notice.createdAt)}</Text>
              </Group>
              <Text fw={700} size="lg" mb="md">{notice.title}</Text>
              <Divider mb="md" />
              <Text size="sm" lh={1.8}>{notice.content}</Text>
            </Box>
          );
        })()}
      </Modal>

      {/* CSS for ticker scroll animation */}
      <style>{`
        @keyframes ticker-scroll {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </>
  );
}
