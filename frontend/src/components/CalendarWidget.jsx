import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Box, Text, Group, ActionIcon, Paper, Badge, Stack, Divider,
  Modal, TextInput, Textarea, Select, Button, SimpleGrid, Notification
} from '@mantine/core';
import { IconChevronLeft, IconChevronRight, IconCalendar, IconClock, IconPlus, IconTrash, IconCheck } from '@tabler/icons-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const INITIAL_EVENTS = {
  '2026-08-25': [{ id: 1, title: 'Assignment Due - Data Structures', time: '11:59 PM', type: 'deadline', description: 'BST implementation assignment' }],
  '2026-08-26': [
    { id: 2, title: 'Online Class - TOC', time: '10:00 AM', type: 'class', description: 'Finite Automata lecture' },
    { id: 3, title: 'Lab Session', time: '2:00 PM', type: 'lab', description: 'DBMS Lab - Stored Procedures' },
  ],
  '2026-08-27': [{ id: 4, title: 'Assignment Due - DBMS', time: '5:00 PM', type: 'deadline', description: 'ER Diagram assignment' }],
  '2026-08-30': [{ id: 5, title: 'Weekly Test - CS301', time: '10:00 AM', type: 'exam', description: 'Graph Traversal & Shortest Path' }],
  '2026-09-01': [{ id: 6, title: 'Assignment Due - SQL', time: '11:59 PM', type: 'deadline', description: 'SQL queries practice set' }],
  '2026-09-05': [{ id: 7, title: 'Campus Drive - TCS', time: '9:00 AM', type: 'event', description: 'TCS campus recruitment drive' }],
  '2026-09-10': [{ id: 8, title: 'Mid Semester Exams Begin', time: '9:00 AM', type: 'exam', description: 'Mid-sem exams start' }],
  '2026-09-15': [{ id: 9, title: 'Holiday - Onam', time: 'All Day', type: 'holiday', description: 'College closed for Onam festival' }],
  '2026-09-20': [{ id: 10, title: 'Project Review 1', time: '2:00 PM', type: 'event', description: 'First project progress review' }],
  '2026-09-25': [{ id: 11, title: 'Assignment Due - Networks', time: '11:59 PM', type: 'deadline', description: 'TCP/IP analysis report' }],
};

const EVENT_COLORS = {
  deadline: { bg: '#ffe0e0', dot: '#d9534f', label: 'Deadline' },
  class: { bg: '#e0f0ff', dot: '#3c8dbc', label: 'Class' },
  lab: { bg: '#e0ffe0', dot: '#00a65a', label: 'Lab' },
  exam: { bg: '#fff3e0', dot: '#f39c12', label: 'Exam' },
  event: { bg: '#f0e0ff', dot: '#605ca8', label: 'Event' },
  holiday: { bg: '#e0f0ff', dot: '#00c0ef', label: 'Holiday' },
  personal: { bg: '#fff0e0', dot: '#e67e22', label: 'Personal' },
};

const TYPE_OPTIONS = Object.entries(EVENT_COLORS).map(([value, conf]) => ({
  value,
  label: conf.label,
}));

function formatDateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

export default function CalendarWidget() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState(null);
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [notification, setNotification] = useState(null);
  const [form, setForm] = useState({ title: '', time: '', type: 'personal', description: '' });
  const tickerRef = useRef(null);

  const daysInMonth = useMemo(() => getDaysInMonth(currentYear, currentMonth), [currentYear, currentMonth]);
  const firstDay = useMemo(() => getFirstDayOfMonth(currentYear, currentMonth), [currentYear, currentMonth]);

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else { setCurrentMonth(currentMonth - 1); }
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else { setCurrentMonth(currentMonth + 1); }
    setSelectedDay(null);
  };

  const goToToday = () => {
    setCurrentMonth(today.getMonth());
    setCurrentYear(today.getFullYear());
    setSelectedDay(null);
  };

  const handleDayClick = (day) => {
    const key = formatDateKey(currentYear, currentMonth, day);
    setSelectedDay(selectedDay === key ? null : key);
  };

  const handleAddEvent = () => {
    if (!form.title.trim()) return;
    const dateKey = selectedDay || formatDateKey(currentYear, currentMonth, today.getDate());
    const newEvent = {
      id: Date.now(),
      title: form.title,
      time: form.time || '12:00 PM',
      type: form.type,
      description: form.description,
    };

    setEvents(prev => ({
      ...prev,
      [dateKey]: [...(prev[dateKey] || []), newEvent],
    }));

    setForm({ title: '', time: '', type: 'personal', description: '' });
    setCreateModalOpen(false);
    setSelectedDay(dateKey);
    showNotification('Event created successfully!', 'green');
  };

  const handleEditEvent = (dateKey, event) => {
    setEditEvent({ dateKey, event });
    setForm({
      title: event.title,
      time: event.time,
      type: event.type,
      description: event.description,
    });
    setCreateModalOpen(true);
  };

  const handleUpdateEvent = () => {
    if (!editEvent || !form.title.trim()) return;
    const { dateKey, event } = editEvent;

    setEvents(prev => ({
      ...prev,
      [dateKey]: (prev[dateKey] || []).map(e =>
        e.id === event.id ? { ...e, title: form.title, time: form.time, type: form.type, description: form.description } : e
      ),
    }));

    setForm({ title: '', time: '', type: 'personal', description: '' });
    setEditEvent(null);
    setCreateModalOpen(false);
    showNotification('Event updated successfully!', 'blue');
  };

  const handleDeleteEvent = (dateKey, eventId) => {
    setEvents(prev => ({
      ...prev,
      [dateKey]: (prev[dateKey] || []).filter(e => e.id !== eventId),
    }));
    // Clean up empty arrays
    setEvents(prev => {
      const cleaned = { ...prev };
      if (cleaned[dateKey] && cleaned[dateKey].length === 0) {
        delete cleaned[dateKey];
      }
      return cleaned;
    });
    showNotification('Event deleted', 'red');
  };

  const openCreateModal = () => {
    setEditEvent(null);
    setForm({ title: '', time: '', type: 'personal', description: '' });
    setCreateModalOpen(true);
  };

  const showNotification = (message, color) => {
    setNotification({ message, color });
    setTimeout(() => setNotification(null), 2500);
  };

  // Build calendar cells
  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push(<td key={`empty-${i}`} style={cellStyle} />);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
    const dateKey = formatDateKey(currentYear, currentMonth, day);
    const dayEvents = events[dateKey];
    const hasEvent = !!dayEvents && dayEvents.length > 0;
    const isSelected = selectedDay === dateKey;

    cells.push(
      <td key={day} style={cellStyle}>
        <div
          onClick={() => handleDayClick(day)}
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            fontWeight: isToday ? 700 : 400,
            color: isToday || isSelected ? '#fff' : hasEvent ? '#333' : '#999',
            backgroundColor: isToday ? '#3c8dbc' : isSelected ? '#605ca8' : 'transparent',
            cursor: 'pointer',
            margin: '0 auto',
            position: 'relative',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            if (!isToday && !isSelected) e.currentTarget.style.backgroundColor = '#e8f4fc';
          }}
          onMouseLeave={(e) => {
            if (!isToday && !isSelected) e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <span>{day}</span>
          {hasEvent && !isToday && (
            <div style={{ position: 'absolute', bottom: 2, display: 'flex', gap: 2 }}>
              {dayEvents.slice(0, 3).map((evt, i) => (
                <div key={i} style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: EVENT_COLORS[evt.type]?.dot || '#999' }} />
              ))}
            </div>
          )}
        </div>
      </td>
    );
  }

  const selectedEvents = selectedDay ? (events[selectedDay] || []) : [];

  // Upcoming events
  const todayKey = formatDateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const upcoming = Object.entries(events)
    .filter(([key]) => key >= todayKey)
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([key, evts]) => evts.map(e => ({ ...e, dateKey: key })))
    .slice(0, 5);

  return (
    <>
      <Paper withBorder radius={0}>
        {/* Header */}
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Group position="apart">
            <Group spacing="xs">
              <IconCalendar size={16} color="white" />
              <Text color="white" fw={700} size="sm">{MONTHS[currentMonth]} {currentYear}</Text>
            </Group>
            <Group spacing={4}>
              <ActionIcon variant="subtle" color="white" size="sm" onClick={openCreateModal} title="Add Event">
                <IconPlus size={14} />
              </ActionIcon>
              <ActionIcon variant="subtle" color="white" size="sm" onClick={goToToday} title="Today">
                <Text size={10} color="white" fw={700}>T</Text>
              </ActionIcon>
              <ActionIcon variant="subtle" color="white" size="sm" onClick={prevMonth}>
                <IconChevronLeft size={16} />
              </ActionIcon>
              <ActionIcon variant="subtle" color="white" size="sm" onClick={nextMonth}>
                <IconChevronRight size={16} />
              </ActionIcon>
            </Group>
          </Group>
        </Box>

        {/* Calendar grid */}
        <Box p="xs">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {DAY_NAMES.map((d) => (
                  <th key={d} style={{ ...cellStyle, fontWeight: 600, fontSize: 10, color: '#888', textTransform: 'uppercase', paddingBottom: 6 }}>
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(() => {
                const rows = [];
                for (let i = 0; i < cells.length; i += 7) {
                  rows.push(<tr key={`row-${i}`}>{cells.slice(i, i + 7)}</tr>);
                }
                const lastRow = rows[rows.length - 1];
                if (lastRow) {
                  const childCount = Array.isArray(lastRow.props.children) ? lastRow.props.children.length : 1;
                  if (childCount < 7) {
                    const extraCells = [];
                    for (let i = 0; i < 7 - childCount; i++) {
                      extraCells.push(<td key={`fill-${i}`} style={cellStyle} />);
                    }
                    rows[rows.length - 1] = <tr key={lastRow.key}>{lastRow.props.children}{extraCells}</tr>;
                  }
                }
                return rows;
              })()}
            </tbody>
          </table>
        </Box>

        {/* Legend */}
        <Box px="xs" pb="xs">
          <Group spacing="xs" position="center">
            {Object.entries(EVENT_COLORS).slice(0, 6).map(([type, conf]) => (
              <Group key={type} spacing={3}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: conf.dot }} />
                <Text size={9} color="dimmed">{conf.label}</Text>
              </Group>
            ))}
          </Group>
        </Box>

        {/* Selected day events */}
        {selectedDay && (
          <Box p="sm" style={{ borderTop: '1px solid #eee', backgroundColor: '#f5f8fc' }}>
            <Group position="apart" mb={6}>
              <Text fw={700} size="xs" color="#333">
                {new Date(selectedDay + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </Text>
              <ActionIcon variant="subtle" size="sm" onClick={openCreateModal} color="blue" title="Add event">
                <IconPlus size={14} />
              </ActionIcon>
            </Group>
            {selectedEvents.length === 0 ? (
              <Text size="xs" color="dimmed">No events. Click + to add one.</Text>
            ) : (
              <Stack spacing={4}>
                {selectedEvents.map((evt) => {
                  const colors = EVENT_COLORS[evt.type] || EVENT_COLORS.event;
                  return (
                    <Group key={evt.id} spacing="xs" p={4} style={{ backgroundColor: colors.bg, borderRadius: 4, borderLeft: `3px solid ${colors.dot}` }}>
                      <div style={{ flex: 1 }}>
                        <Text fw={600} size="xs">{evt.title}</Text>
                        <Group spacing={4}>
                          <IconClock size={10} color="#999" />
                          <Text size={10} color="dimmed">{evt.time}</Text>
                          <Badge size="xs" variant="light" color={colors.dot === '#d9534f' ? 'red' : colors.dot === '#3c8dbc' ? 'blue' : colors.dot === '#00a65a' ? 'green' : colors.dot === '#f39c12' ? 'yellow' : 'violet'}>
                            {colors.label}
                          </Badge>
                        </Group>
                      </div>
                      <ActionIcon variant="subtle" size="xs" onClick={() => handleEditEvent(selectedDay, evt)} title="Edit">
                        <Text size={12}>✏️</Text>
                      </ActionIcon>
                      <ActionIcon variant="subtle" size="xs" color="red" onClick={() => handleDeleteEvent(selectedDay, evt.id)} title="Delete">
                        <IconTrash size={12} />
                      </ActionIcon>
                    </Group>
                  );
                })}
              </Stack>
            )}
          </Box>
        )}

        {/* Upcoming events */}
        <Box p="sm" style={{ borderTop: '1px solid #eee' }}>
          <Text fw={700} size="xs" color="dimmed" mb={4}>UPCOMING</Text>
          <Stack spacing={4}>
            {upcoming.map((evt) => {
              const colors = EVENT_COLORS[evt.type] || EVENT_COLORS.event;
              return (
                <Group key={evt.id} spacing="xs">
                  <div style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: colors.dot, flexShrink: 0 }} />
                  <Text size={10} color="dimmed" style={{ minWidth: 50 }}>
                    {new Date(evt.dateKey + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Text>
                  <Text size="xs" fw={500} truncate>{evt.title}</Text>
                </Group>
              );
            })}
          </Stack>
        </Box>
      </Paper>

      {/* Create/Edit Event Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => { setCreateModalOpen(false); setEditEvent(null); }}
        title={editEvent ? 'Edit Event' : 'Add New Event'}
        size="sm"
      >
        <Stack spacing="md">
          <TextInput
            label="Event Title"
            placeholder="e.g., Assignment Due, Meeting"
            radius={0}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <SimpleGrid cols={2}>
            <TextInput
              label="Time"
              placeholder="e.g., 10:00 AM"
              radius={0}
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
            <Select
              label="Type"
              data={TYPE_OPTIONS}
              radius={0}
              value={form.type}
              onChange={(v) => setForm({ ...form, type: v })}
            />
          </SimpleGrid>
          <Textarea
            label="Description"
            placeholder="Add details about this event..."
            minRows={2}
            radius={0}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Text size="xs" color="dimmed">
            Date: {selectedDay
              ? new Date(selectedDay + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
              : `${MONTHS[currentMonth]} ${today.getDate()}, ${currentYear}`}
          </Text>
          <Group position="right">
            <Button variant="outline" size="sm" onClick={() => { setCreateModalOpen(false); setEditEvent(null); }}>Cancel</Button>
            <Button size="sm" leftSection={editEvent ? <IconCheck size={14} /> : <IconPlus size={14} />} onClick={editEvent ? handleUpdateEvent : handleAddEvent}>
              {editEvent ? 'Update Event' : 'Add Event'}
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Notification toast */}
      {notification && (
        <Box style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 9999 }}>
          <Notification
            color={notification.color}
            title={notification.message}
            onClose={() => setNotification(null)}
            style={{ minWidth: 250 }}
          />
        </Box>
      )}
    </>
  );
}

const cellStyle = {
  width: 36,
  height: 34,
  textAlign: 'center',
  verticalAlign: 'middle',
  padding: 0,
};
