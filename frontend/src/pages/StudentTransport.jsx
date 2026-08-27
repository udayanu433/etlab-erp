import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button
} from '@mantine/core';
import { IconBus, IconMapPin, IconClock, IconPhone, IconRoute } from '@tabler/icons-react';

const TRANSPORTS = [
  { id: 1, route: 'Route A - City Center', vehicle: 'Bus KL-07-1234', driver: 'Suresh Kumar', phone: '9876543210', capacity: 40, occupied: 32, stops: ['City Bus Stand', 'Market Road', 'College Gate'], time: '7:30 AM', returnTime: '4:30 PM', fee: 5000 },
  { id: 2, route: 'Route B - North Town', vehicle: 'Bus KL-07-5678', driver: 'Rajan Menon', phone: '9876543211', capacity: 40, occupied: 28, stops: ['North Junction', 'Temple Road', 'Main Gate'], time: '7:45 AM', returnTime: '4:45 PM', fee: 4500 },
  { id: 3, route: 'Route C - South Area', vehicle: 'Bus KL-07-9012', driver: 'Vijay Nair', phone: '9876543212', capacity: 35, occupied: 30, stops: ['South Bus Stop', 'Hospital Road', 'Back Gate'], time: '8:00 AM', returnTime: '5:00 PM', fee: 4000 },
];

export default function StudentTransport() {
  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconBus size={28} color="white" />
          <div>
            <Title order={3} color="white">Transport</Title>
            <Text size="sm" color="white" opacity={0.8}>Bus routes, schedules, and fee details</Text>
          </div>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Active Routes</Text>
          <Text fw={700} size="xl">{TRANSPORTS.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Total Seats</Text>
          <Text fw={700} size="xl">{TRANSPORTS.reduce((s, t) => s + t.capacity, 0)}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Available Seats</Text>
          <Text fw={700} size="xl" color="green">{TRANSPORTS.reduce((s, t) => s + (t.capacity - t.occupied), 0)}</Text>
        </Paper>
      </SimpleGrid>

      {TRANSPORTS.map(t => (
        <Paper key={t.id} withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
            <Text color="white" fw={700} size="sm">{t.route}</Text>
          </Box>
          <Box p="md">
            <SimpleGrid cols={3}>
              <Stack spacing={4}>
                <Group spacing="xs"><IconBus size={14} color="#999" /><Text size="sm">Vehicle: {t.vehicle}</Text></Group>
                <Group spacing="xs"><IconPhone size={14} color="#999" /><Text size="sm">Driver: {t.driver} ({t.phone})</Text></Group>
              </Stack>
              <Stack spacing={4}>
                <Group spacing="xs"><IconClock size={14} color="#999" /><Text size="sm">Pickup: {t.time}</Text></Group>
                <Group spacing="xs"><IconClock size={14} color="#999" /><Text size="sm">Return: {t.returnTime}</Text></Group>
              </Stack>
              <Stack spacing={4}>
                <Text size="sm">Seats: {t.occupied}/{t.capacity}</Text>
                <Badge color={t.capacity - t.occupied > 5 ? 'green' : 'red'} variant="light">
                  {t.capacity - t.occupied} available
                </Badge>
                <Text size="sm" fw={600}>Annual Fee: ₹{t.fee}</Text>
              </Stack>
            </SimpleGrid>
            <Group spacing="xs" mt={8}>
              <IconMapPin size={14} color="#3c8dbc" />
              <Text size="xs" color="dimmed">Stops: {t.stops.join(' → ')}</Text>
            </Group>
          </Box>
        </Paper>
      ))}
    </Stack>
  );
}
