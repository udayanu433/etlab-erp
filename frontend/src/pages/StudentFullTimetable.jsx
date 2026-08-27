import { useState } from 'react';
import {
  Paper, Text, Title, Group, Stack, SimpleGrid, Box, Badge, Button, Select
} from '@mantine/core';
import { IconClock, IconPrinter, IconRefresh } from '@tabler/icons-react';

const SCHEDULE = {
  Mon: [
    { time: '9:00-9:50', code: 'CS301', name: 'Data Structures', faculty: 'Dr. Anand', room: 'A301' },
    { time: '9:50-10:40', code: 'CS302', name: 'DBMS', faculty: 'Dr. Meera', room: 'A301' },
    { time: '10:50-11:40', code: 'CS303', name: 'Computer Networks', faculty: 'Prof. Ramesh', room: 'A302' },
    { time: '11:40-12:30', code: 'CS304', name: 'Operating Systems', faculty: 'Dr. Suresh', room: 'A302' },
    { time: '2:00-2:50', code: 'MA301', name: 'Discrete Math', faculty: 'Dr. Prakash', room: 'B201' },
    { time: '2:50-3:40', code: 'HS301', name: 'Prof. Communication', faculty: 'Dr. Shalini', room: 'B202' },
  ],
  Tue: [
    { time: '9:00-9:50', code: 'CS302', name: 'DBMS', faculty: 'Dr. Meera', room: 'A301' },
    { time: '9:50-10:40', code: 'CS301', name: 'Data Structures', faculty: 'Dr. Anand', room: 'A301' },
    { time: '10:50-11:40', code: 'CS304', name: 'Operating Systems', faculty: 'Dr. Suresh', room: 'A302' },
    { time: '11:40-12:30', code: 'CS305', name: 'Theory of Computation', faculty: 'Prof. Lakshmi', room: 'A303' },
    { time: '2:00-3:40', code: 'CS301L', name: 'DS Lab', faculty: 'Dr. Anand', room: 'Lab-1' },
  ],
  Wed: [
    { time: '9:00-9:50', code: 'CS303', name: 'Computer Networks', faculty: 'Prof. Ramesh', room: 'A302' },
    { time: '9:50-10:40', code: 'CS305', name: 'Theory of Computation', faculty: 'Prof. Lakshmi', room: 'A303' },
    { time: '10:50-11:40', code: 'CS301', name: 'Data Structures', faculty: 'Dr. Anand', room: 'A301' },
    { time: '11:40-12:30', code: 'MA301', name: 'Discrete Math', faculty: 'Dr. Prakash', room: 'B201' },
    { time: '2:00-3:40', code: 'CS302L', name: 'DBMS Lab', faculty: 'Dr. Meera', room: 'Lab-2' },
  ],
  Thu: [
    { time: '9:00-9:50', code: 'CS304', name: 'Operating Systems', faculty: 'Dr. Suresh', room: 'A302' },
    { time: '9:50-10:40', code: 'CS303', name: 'Computer Networks', faculty: 'Prof. Ramesh', room: 'A302' },
    { time: '10:50-11:40', code: 'CS302', name: 'DBMS', faculty: 'Dr. Meera', room: 'A301' },
    { time: '11:40-12:30', code: 'HS301', name: 'Prof. Communication', faculty: 'Dr. Shalini', room: 'B202' },
    { time: '2:00-2:50', code: 'CS305', name: 'Theory of Computation', faculty: 'Prof. Lakshmi', room: 'A303' },
  ],
  Fri: [
    { time: '9:00-9:50', code: 'CS301', name: 'Data Structures', faculty: 'Dr. Anand', room: 'A301' },
    { time: '9:50-10:40', code: 'CS302', name: 'DBMS', faculty: 'Dr. Meera', room: 'A301' },
    { time: '10:50-11:40', code: 'CS305', name: 'Theory of Computation', faculty: 'Prof. Lakshmi', room: 'A303' },
    { time: '11:40-12:30', code: 'CS304', name: 'Operating Systems', faculty: 'Dr. Suresh', room: 'A302' },
  ],
};

const COURSE_COLORS = {
  CS301: '#3c8dbc', CS301L: '#3c8dbc',
  CS302: '#00a65a', CS302L: '#00a65a',
  CS303: '#605ca8',
  CS304: '#f39c12',
  CS305: '#d9534f',
  MA301: '#00c0ef',
  HS301: '#d2d6de',
};

const TIME_SLOTS = ['9:00-9:50', '9:50-10:40', '10:50-11:40', '11:40-12:30', '2:00-2:50', '2:50-3:40'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

function getSlot(day, time) {
  return SCHEDULE[day]?.find(s => s.time === time) || null;
}

export default function StudentFullTimetable() {
  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group position="apart">
          <Group>
            <IconClock size={28} color="white" />
            <div>
              <Title order={3} color="white">Timetable</Title>
              <Text size="sm" color="white" opacity={0.8}>Semester 5 — Weekly Schedule</Text>
            </div>
          </Group>
          <Group>
            <Button size="xs" variant="white" color="white" leftSection={<IconPrinter size={14} />} onClick={() => window.print()}>
              Print
            </Button>
          </Group>
        </Group>
      </Paper>

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
          <Text color="white" fw={700} size="sm">Weekly Timetable</Text>
        </Box>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ backgroundColor: '#f5f5f5', padding: '8px', border: '1px solid #ddd', fontSize: 12, textAlign: 'center', width: 100 }}>Time</th>
                {DAYS.map(day => (
                  <th key={day} style={{ backgroundColor: '#3c8dbc', color: 'white', padding: '8px', border: '1px solid #ddd', fontSize: 13, textAlign: 'center' }}>{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map(slot => (
                <tr key={slot}>
                  <td style={{ backgroundColor: '#f9f9f9', padding: '8px', border: '1px solid #ddd', fontSize: 11, textAlign: 'center', fontWeight: 600, color: '#555' }}>
                    {slot}
                  </td>
                  {DAYS.map(day => {
                    const cell = getSlot(day, slot);
                    return (
                      <td key={day} style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'center', verticalAlign: 'top', height: 60 }}>
                        {cell ? (
                          <div style={{ borderLeft: `3px solid ${COURSE_COLORS[cell.code] || '#999'}`, paddingLeft: 6 }}>
                            <div style={{ fontWeight: 700, fontSize: 12, color: COURSE_COLORS[cell.code] || '#333' }}>{cell.code}</div>
                            <div style={{ fontSize: 10, color: '#666' }}>{cell.name}</div>
                            <div style={{ fontSize: 9, color: '#999', fontStyle: 'italic' }}>{cell.faculty}</div>
                            <div style={{ fontSize: 9, color: '#aaa' }}>{cell.room}</div>
                          </div>
                        ) : (
                          <span style={{ color: '#ddd' }}>—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Paper>

      {/* Legend */}
      <Paper withBorder radius={0} p="md">
        <Text fw={700} size="sm" mb={8}>Subject Legend</Text>
        <Group spacing="lg">
          {Object.entries(COURSE_COLORS).filter(([k]) => !k.includes('L')).map(([code, color]) => (
            <Group key={code} spacing={4}>
              <Box style={{ width: 12, height: 12, backgroundColor: color, borderRadius: 2 }} />
              <Text size="xs">{code}</Text>
            </Group>
          ))}
        </Group>
      </Paper>
    </Stack>
  );
}
