import { useState } from 'react';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Button, Tabs, TextInput, ActionIcon, Divider, Textarea
} from '@mantine/core';
import { IconMessage, IconInbox, IconSend, IconSearch, IconMail, IconEye, IconArrowBackUp, IconTrash } from '@tabler/icons-react';

const INBOX = [
  { id: 1, from: 'Dr. Anand K', subject: 'Data Structures Assignment Feedback', date: '2026-08-20', read: true, preview: 'Your assignment on BST implementation was well-done. Here are some suggestions...' },
  { id: 2, from: 'Exam Cell', subject: 'Series Exam Schedule Published', date: '2026-08-19', read: false, preview: 'The series examination schedule for Semester 5 has been published. Please check...' },
  { id: 3, from: 'Dr. Meera S', subject: 'Project Team Assignment', date: '2026-08-18', read: false, preview: 'You have been assigned to Group 3 for the database project. Teammates are...' },
  { id: 4, from: 'Library', subject: 'Overdue Book Reminder', date: '2026-08-15', read: true, preview: 'The book "Introduction to Algorithms" is overdue. Please return within 3 days...' },
  { id: 5, from: 'Placement Cell', subject: 'Campus Drive Notification', date: '2026-08-14', read: true, preview: 'TCS will be conducting a campus drive on September 5th. Eligibility criteria...' },
];

const SENT = [
  { id: 101, to: 'Dr. Anand K', subject: 'Re: Data Structures Assignment Feedback', date: '2026-08-21', preview: 'Thank you for the feedback. I will work on the suggested improvements.' },
  { id: 102, to: 'Exam Cell', subject: 'Exam Schedule Clarification', date: '2026-08-19', preview: 'Could you please clarify the timing for CS303 exam?' },
];

export default function StudentMessages() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [search, setSearch] = useState('');
  const [replyText, setReplyText] = useState('');
  const [showCompose, setShowCompose] = useState(false);
  const [composeForm, setComposeForm] = useState({ to: '', subject: '', body: '' });

  const unreadCount = INBOX.filter(m => !m.read).length;

  const filteredInbox = INBOX.filter(m =>
    m.subject.toLowerCase().includes(search.toLowerCase()) ||
    m.from.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Stack p="xl" spacing="lg">
      <Paper p="md" radius={0} style={{ backgroundColor: '#3c8dbc' }}>
        <Group position="apart">
          <Group>
            <IconMessage size={28} color="white" />
            <div>
              <Title order={3} color="white">Messages</Title>
              <Text size="sm" color="white" opacity={0.8}>Inbox and sent messages</Text>
            </div>
          </Group>
          <Button variant="white" color="white" size="sm" leftSection={<IconMail size={14} />} onClick={() => setShowCompose(!showCompose)}>
            Compose
          </Button>
        </Group>
      </Paper>

      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Inbox</Text>
          <Text fw={700} size="xl">{INBOX.length}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Unread</Text>
          <Text fw={700} size="xl" color="blue">{unreadCount}</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Text size="xs" color="dimmed">Sent</Text>
          <Text fw={700} size="xl">{SENT.length}</Text>
        </Paper>
      </SimpleGrid>

      {showCompose && (
        <Paper withBorder radius={0} p="md">
          <Text fw={700} size="sm" mb={8}>New Message</Text>
          <Stack spacing="sm">
            <TextInput label="To" placeholder="Recipient name or email" radius={0} value={composeForm.to}
              onChange={(e) => setComposeForm({ ...composeForm, to: e.target.value })} />
            <TextInput label="Subject" placeholder="Message subject" radius={0} value={composeForm.subject}
              onChange={(e) => setComposeForm({ ...composeForm, subject: e.target.value })} />
            <Textarea label="Message" placeholder="Type your message..." minRows={4} radius={0} value={composeForm.body}
              onChange={(e) => setComposeForm({ ...composeForm, body: e.target.value })} />
            <Group position="right">
              <Button variant="outline" size="sm" onClick={() => setShowCompose(false)}>Cancel</Button>
              <Button size="sm" leftSection={<IconSend size={12} />}>Send</Button>
            </Group>
          </Stack>
        </Paper>
      )}

      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tabs.List style={{ backgroundColor: 'transparent' }}>
              <Tabs.Tab value="inbox" style={{ color: 'white' }}>
                <Group spacing={4}><IconInbox size={14} /> Inbox {unreadCount > 0 && <Badge size="xs" color="red">{unreadCount}</Badge>}</Group>
              </Tabs.Tab>
              <Tabs.Tab value="sent" style={{ color: 'white' }}>
                <Group spacing={4}><IconSend size={14} /> Sent</Group>
              </Tabs.Tab>
            </Tabs.List>
          </Tabs>
        </Box>

        <TextInput
          placeholder="Search messages..."
          icon={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          radius={0}
          m="sm"
          style={{ maxWidth: 350 }}
        />

        {activeTab === 'inbox' ? (
          <Stack spacing={0}>
            {filteredInbox.map(m => (
              <Box
                key={m.id}
                p="md"
                style={{
                  borderBottom: '1px solid #eee',
                  cursor: 'pointer',
                  backgroundColor: selectedMsg?.id === m.id ? '#e8f4fc' : m.read ? '#fff' : '#f0f8ff',
                }}
                onClick={() => setSelectedMsg(m)}
              >
                <Group position="apart">
                  <Group spacing="md">
                    <ActionIcon variant="subtle" color={m.read ? 'gray' : 'blue'}>
                      {m.read ? <IconEye size={18} /> : <IconMail size={18} />}
                    </ActionIcon>
                    <div>
                      <Group spacing="xs">
                        <Text fw={m.read ? 400 : 700} size="sm">{m.from}</Text>
                        {!m.read && <Badge size="xs" color="blue">New</Badge>}
                      </Group>
                      <Text fw={m.read ? 400 : 600} size="sm">{m.subject}</Text>
                      <Text size="xs" color="dimmed" truncate>{m.preview}</Text>
                    </div>
                  </Group>
                  <Text size="xs" color="dimmed">{m.date}</Text>
                </Group>
              </Box>
            ))}
          </Stack>
        ) : (
          <Stack spacing={0}>
            {SENT.map(m => (
              <Box key={m.id} p="md" style={{ borderBottom: '1px solid #eee' }}>
                <Group position="apart">
                  <Group spacing="md">
                    <ActionIcon variant="subtle" color="gray"><IconSend size={18} /></ActionIcon>
                    <div>
                      <Text size="sm" color="dimmed">To: {m.to}</Text>
                      <Text fw={600} size="sm">{m.subject}</Text>
                      <Text size="xs" color="dimmed" truncate>{m.preview}</Text>
                    </div>
                  </Group>
                  <Text size="xs" color="dimmed">{m.date}</Text>
                </Group>
              </Box>
            ))}
          </Stack>
        )}
      </Paper>

      {selectedMsg && activeTab === 'inbox' && (
        <Paper withBorder radius={0} p="md">
          <Group position="apart" mb={8}>
            <div>
              <Text fw={700}>{selectedMsg.subject}</Text>
              <Text size="xs" color="dimmed">From: {selectedMsg.from} | {selectedMsg.date}</Text>
            </div>
            <Group>
              <Button size="xs" variant="light" leftSection={<IconArrowBackUp size={12} />} onClick={() => {}}>
                Reply
              </Button>
              <Button size="xs" variant="light" color="red" leftSection={<IconTrash size={12} />} onClick={() => setSelectedMsg(null)}>
                Delete
              </Button>
            </Group>
          </Group>
          <Divider mb="md" />
          <Text size="sm">{selectedMsg.preview}</Text>
          <Textarea
            placeholder="Type your reply..."
            minRows={3}
            mt="md"
            radius={0}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <Group position="right" mt="sm">
            <Button size="sm" leftSection={<IconSend size={12} />}>Send Reply</Button>
          </Group>
        </Paper>
      )}
    </Stack>
  );
}
