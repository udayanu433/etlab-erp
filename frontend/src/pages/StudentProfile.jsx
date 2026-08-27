import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Avatar, Divider
} from '@mantine/core';
import { IconUser, IconMail, IconPhone, IconSchool } from '@tabler/icons-react';

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiFetch('/api/student-portal/profile')
      .then(r => r.json())
      .then(d => { setProfile(d); setPhone(d.phone || ''); setAddress(d.address || ''); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const res = await apiFetch('/api/student-portal/profile', {
        method: 'PUT',
        body: JSON.stringify({ phone, address })
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(p => ({ ...p, ...updated }));
        setEditing(false);
        setMsg('Profile updated successfully!');
      } else {
        const d = await res.json();
        setMsg(d.message || 'Update failed');
      }
    } catch { setMsg('Network error'); }
    setSaving(false);
  };

  if (loading) return <Text p="xl">Loading profile...</Text>;
  if (!profile) return <Text p="xl" color="red">Profile not found</Text>;

  const InfoRow = ({ label, value }) => (
    <Group position="apart" py={8} style={{ borderBottom: '1px solid #f1f3f5' }}>
      <Text size="sm" color="dimmed" fw={500}>{label}</Text>
      <Text size="sm">{value || '-'}</Text>
    </Group>
  );

  return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Student Profile</Title>
        {!editing && (
          <Badge color="blue" variant="light" size="lg" style={{ cursor: 'pointer' }} onClick={() => setEditing(true)}>
            Edit Profile
          </Badge>
        )}
      </Group>

      {msg && (
        <Paper p="sm" radius={0} style={{ backgroundColor: msg.includes('success') ? '#d4edda' : '#f8d7da' }}>
          <Text size="sm" color={msg.includes('success') ? 'green' : 'red'}>{msg}</Text>
        </Paper>
      )}

      {/* Personal Info */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Group><IconUser size={16} color="white" /><Text color="white" fw={700} size="sm">Personal Information</Text></Group>
        </Box>
        <Box p="md">
          <InfoRow label="Full Name" value={profile.user?.name} />
          <InfoRow label="Email" value={profile.user?.email} />
          <InfoRow label="Roll Number" value={profile.rollNumber} />
          <InfoRow label="Admission Number" value={profile.admissionNumber} />
          <InfoRow label="Department" value={profile.department?.name} />
          <InfoRow label="Batch" value={profile.batch?.name} />
          <InfoRow label="Current Semester" value={profile.semester} />
          <InfoRow label="Blood Group" value={profile.bloodGroup} />
          {editing ? (
            <>
              <Group py={8} style={{ borderBottom: '1px solid #f1f3f5' }}>
                <Text size="sm" color="dimmed" fw={500} w={160}>Phone</Text>
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  style={{ flex: 1, border: '1px solid #ced4da', borderRadius: 3, padding: '4px 8px', fontSize: 13 }}
                />
              </Group>
              <Group py={8}>
                <Text size="sm" color="dimmed" fw={500} w={160}>Address</Text>
                <textarea
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  rows={3}
                  style={{ flex: 1, border: '1px solid #ced4da', borderRadius: 3, padding: '4px 8px', fontSize: 13, resize: 'vertical' }}
                />
              </Group>
              <Group mt="sm">
                <Badge color="green" variant="filled" size="lg" style={{ cursor: 'pointer' }} onClick={handleSave}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Badge>
                <Badge color="gray" variant="filled" size="lg" style={{ cursor: 'pointer' }} onClick={() => { setEditing(false); setPhone(profile.phone || ''); setAddress(profile.address || ''); }}>
                  Cancel
                </Badge>
              </Group>
            </>
          ) : (
            <>
              <InfoRow label="Phone" value={profile.phone} />
              <InfoRow label="Address" value={profile.address} />
            </>
          )}
        </Box>
      </Paper>

      {/* Academic Summary */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#00a65a' }}>
          <Group><IconSchool size={16} color="white" /><Text color="white" fw={700} size="sm">Academic Summary</Text></Group>
        </Box>
        <Box p="md">
          <SimpleGrid cols={3}>
            <Paper p="md" radius={0} style={{ backgroundColor: '#f8f9fa', textAlign: 'center' }}>
              <Text fw={700} size="xl" color="blue">{profile.attendancePercentage || 100}%</Text>
              <Text size="xs" color="dimmed">Attendance</Text>
            </Paper>
            <Paper p="md" radius={0} style={{ backgroundColor: '#f8f9fa', textAlign: 'center' }}>
              <Text fw={700} size="xl" color="green">{profile.totalClasses || 0}</Text>
              <Text size="xs" color="dimmed">Total Classes</Text>
            </Paper>
            <Paper p="md" radius={0} style={{ backgroundColor: '#f8f9fa', textAlign: 'center' }}>
              <Text fw={700} size="xl" color="yellow">{profile.registrations?.length || 0}</Text>
              <Text size="xs" color="dimmed">Registered Courses</Text>
            </Paper>
          </SimpleGrid>
        </Box>
      </Paper>

      {/* Parents */}
      {profile.parents && profile.parents.length > 0 && (
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#605ca8' }}>
            <Group><IconUser size={16} color="white" /><Text color="white" fw={700} size="sm">Parent / Guardian</Text></Group>
          </Box>
          <Box p="md">
            {profile.parents.map((p, i) => (
              <div key={i}>
                <InfoRow label="Name" value={p.user?.name} />
                <InfoRow label="Email" value={p.user?.email} />
              </div>
            ))}
          </Box>
        </Paper>
      )}
    </Stack>
  );
}
