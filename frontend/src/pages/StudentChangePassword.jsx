import { useState } from 'react';
import {
  Paper, Text, Title, Group, Stack, TextInput, Button, Divider, Alert, SimpleGrid
} from '@mantine/core';
import { IconLock, IconEye, IconEyeOff, IconCheck, IconAlertTriangle } from '@tabler/icons-react';

export default function StudentChangePassword() {
  const [form, setForm] = useState({ current: '', newPass: '', confirm: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');
    if (!form.current || !form.newPass || !form.confirm) {
      setError('All fields are required.');
      return;
    }
    if (form.newPass.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (form.newPass !== form.confirm) {
      setError('New password and confirmation do not match.');
      return;
    }
    setSuccess(true);
    setForm({ current: '', newPass: '', confirm: '' });
  };

  return (
    <Stack p="xl" spacing="lg" style={{ maxWidth: 600, margin: '0 auto' }}>
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group>
          <IconLock size={28} color="white" />
          <div>
            <Title order={3} color="white">Change Password</Title>
            <Text size="sm" color="white" opacity={0.8}>Update your account password</Text>
          </div>
        </Group>
      </Paper>

      {success && (
        <Alert color="green" title="Password Changed" icon={<IconCheck size={16} />} onClose={() => setSuccess(false)}>
          Your password has been updated successfully.
        </Alert>
      )}

      {error && (
        <Alert color="red" title="Error" icon={<IconAlertTriangle size={16} />} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Paper withBorder radius={0} p="xl">
        <Stack spacing="md">
          <TextInput
            label="Current Password"
            type={showCurrent ? 'text' : 'password'}
            placeholder="Enter current password"
            radius={0}
            value={form.current}
            onChange={(e) => setForm({ ...form, current: e.target.value })}
            rightSection={
              <Button variant="subtle" size="xs" onClick={() => setShowCurrent(!showCurrent)}>
                {showCurrent ? <IconEyeOff size={14} /> : <IconEye size={14} />}
              </Button>
            }
          />

          <Divider />

          <TextInput
            label="New Password"
            type={showNew ? 'text' : 'password'}
            placeholder="Enter new password (min 8 characters)"
            radius={0}
            value={form.newPass}
            onChange={(e) => setForm({ ...form, newPass: e.target.value })}
            rightSection={
              <Button variant="subtle" size="xs" onClick={() => setShowNew(!showNew)}>
                {showNew ? <IconEyeOff size={14} /> : <IconEye size={14} />}
              </Button>
            }
          />

          <TextInput
            label="Confirm New Password"
            type="password"
            placeholder="Re-enter new password"
            radius={0}
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
          />

          <Group position="right" mt="md">
            <Button variant="outline" onClick={() => setForm({ current: '', newPass: '', confirm: '' })}>
              Reset
            </Button>
            <Button leftSection={<IconLock size={14} />} onClick={handleSubmit}>
              Update Password
            </Button>
          </Group>
        </Stack>
      </Paper>

      <Paper withBorder radius={0} p="md">
        <Text fw={700} size="sm" mb={8}>Password Requirements:</Text>
        <Stack spacing={4}>
          <Text size="xs" color="dimmed">• At least 8 characters long</Text>
          <Text size="xs" color="dimmed">• Contains at least one uppercase letter</Text>
          <Text size="xs" color="dimmed">• Contains at least one number</Text>
          <Text size="xs" color="dimmed">• Contains at least one special character (!@#$%^&*)</Text>
        </Stack>
      </Paper>
    </Stack>
  );
}
