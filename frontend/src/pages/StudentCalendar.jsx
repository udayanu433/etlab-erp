import { useState } from 'react';
import { Paper, Text, Title, Stack, Group, Badge, Box, SimpleGrid, ActionIcon, Table } from '@mantine/core';
import { IconChevronLeft, IconChevronRight, IconCalendarEvent } from '@tabler/icons-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const EVENTS = [
  { date: '2026-08-28', title: 'Onam Holiday', type: 'HOLIDAY', color: 'red' },
  { date: '2026-09-01', title: 'Semester Starts', type: 'ACADEMIC', color: 'blue' },
  { date: '2026-09-10', title: 'Internal Exam', type: 'EXAM', color: 'orange' },
  { date: '2026-09-15', title: 'TCS Placement Drive', type: 'PLACEMENT', color: 'green' },
  { date: '2026-10-02', title: 'Gandhi Jayanti', type: 'HOLIDAY', color: 'red' },
  { date: '2026-10-15', title: 'Tech Fest', type: 'EVENT', color: 'violet' },
];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

function formatDateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function StudentCalendar() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState(null);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else setCurrentMonth(currentMonth - 1);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else setCurrentMonth(currentMonth + 1);
  };

  const getEventsForDay = (day) => {
    const key = formatDateKey(currentYear, currentMonth, day);
    return EVENTS.filter(e => e.date === key);
  };

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);

  const selectedEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>College Calendar</Title>
        <Group spacing="xs">
          {['HOLIDAY', 'ACADEMIC', 'EXAM', 'PLACEMENT', 'EVENT'].map(t => (
            <Badge key={t} variant="light" color={EVENTS.find(e => e.type === t)?.color || 'gray'} size="sm">{t}</Badge>
          ))}
        </Group>
      </Group>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="blue">{EVENTS.length}</Text>
          <Text size="xs" color="dimmed">Total Events</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="red">{EVENTS.filter(e => e.type === 'HOLIDAY').length}</Text>
          <Text size="xs" color="dimmed">Holidays</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="orange">{EVENTS.filter(e => e.type === 'EXAM').length}</Text>
          <Text size="xs" color="dimmed">Exams</Text>
        </Paper>
      </SimpleGrid>

      <SimpleGrid cols={2}>
        {/* Calendar Grid */}
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
            <Group position="apart">
              <Text color="white" fw={700} size="sm">{MONTHS[currentMonth]} {currentYear}</Text>
              <Group spacing={4}>
                <ActionIcon variant="subtle" color="white" size="sm" onClick={prevMonth}><IconChevronLeft size={16} /></ActionIcon>
                <ActionIcon variant="subtle" color="white" size="sm" onClick={nextMonth}><IconChevronRight size={16} /></ActionIcon>
              </Group>
            </Group>
          </Box>
          <Box p="xs">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {DAY_NAMES.map(d => (
                    <th key={d} style={{ padding: '6px 0', fontSize: 11, fontWeight: 600, color: '#888', textAlign: 'center' }}>{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const rows = [];
                  for (let i = 0; i < cells.length; i += 7) {
                    const rowCells = cells.slice(i, i + 7);
                    rows.push(
                      <tr key={`row-${i}`}>
                        {rowCells.map((day, j) => {
                          if (!day) return <td key={j} style={{ padding: 4, textAlign: 'center' }} />;
                          const events = getEventsForDay(day);
                          const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
                          const isSelected = day === selectedDay;
                          return (
                            <td key={j} style={{ padding: 2, textAlign: 'center' }}>
                              <div
                                onClick={() => setSelectedDay(day)}
                                style={{
                                  width: 32, height: 32, borderRadius: '50%', cursor: 'pointer',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  fontSize: 12, fontWeight: isToday || isSelected ? 700 : 400,
                                  color: isToday ? '#fff' : isSelected ? '#fff' : '#333',
                                  backgroundColor: isToday ? '#3c8dbc' : isSelected ? '#605ca8' : 'transparent',
                                  position: 'relative',
                                }}
                              >
                                {day}
                                {events.length > 0 && (
                                  <div style={{
                                    position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                                    width: 4, height: 4, borderRadius: '50%',
                                    backgroundColor: events[0]?.color || '#3c8dbc',
                                  }} />
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  }
                  return rows;
                })()}
              </tbody>
            </table>
          </Box>
        </Paper>

        {/* Events for Selected Day */}
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
            <Text color="white" fw={700} size="sm">
              {selectedDay ? `Events on ${selectedDay} ${MONTHS[currentMonth]} ${currentYear}` : 'Select a day to view events'}
            </Text>
          </Box>
          {selectedDay && selectedEvents.length === 0 ? (
            <Box p="md" ta="center">
              <Text size="sm" color="dimmed">No events on this day</Text>
            </Box>
          ) : (
            <Stack spacing={0}>
              {selectedEvents.map((e, i) => (
                <Box key={i} p="sm" style={{ borderBottom: i < selectedEvents.length - 1 ? '1px solid #eee' : 'none' }}>
                  <Group spacing="sm">
                    <Badge color={e.color} variant="filled" size="sm" style={{ color: 'white' }}>{e.type}</Badge>
                    <Text fw={600} size="sm">{e.title}</Text>
                  </Group>
                </Box>
              ))}
            </Stack>
          )}

          {/* Upcoming Events */}
          <Box p="sm" style={{ borderTop: '1px solid #eee' }}>
            <Text fw={600} size="xs" color="dimmed" mb={6}>UPCOMING EVENTS</Text>
            <Stack spacing={4}>
              {EVENTS.slice(0, 5).map((e, i) => (
                <Group key={i} spacing="sm" position="apart">
                  <Group spacing="xs">
                    <Badge color={e.color} variant="light" size="xs">{e.type}</Badge>
                    <Text size="xs">{e.title}</Text>
                  </Group>
                  <Text size={10} color="dimmed">{new Date(e.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</Text>
                </Group>
              ))}
            </Stack>
          </Box>
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}
