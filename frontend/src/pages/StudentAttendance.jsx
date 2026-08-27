import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/auth';
import {
  Paper, Text, Title, Table, Badge, Group, Stack, SimpleGrid, Box, Progress,
  Button, TextInput, Textarea, Modal, Alert, Select, Center
} from '@mantine/core';
import { IconCheckbox, IconSend, IconX, IconDownload, IconPrinter } from '@tabler/icons-react';
import { exportAttendancePDF, exportAttendanceCSV } from '../utils/pdfExport';
import { EtlabSpinnerOverlay, EtlabInlineSpinner, EtlabTableSkeleton } from '../components/EtlabSpinner';

export default function StudentAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRequest, setShowRequest] = useState(false);
  const [requestForm, setRequestForm] = useState({ date: '', reason: '', courseId: '' });
  const [requestMsg, setRequestMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestHtml, setRequestHtml] = useState('');
  const [requestError, setRequestError] = useState('');

  useEffect(() => {
    apiFetch('/api/student/dashboard-data')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // AJAX-load attendance request form (etlab-style)
  const openRequestModal = async () => {
    setShowRequest(true);
    setRequestLoading(true);
    setRequestError('');
    setRequestHtml('');
    setRequestMsg('');

    try {
      const res = await apiFetch('/api/student/attendance/request');
      if (res.ok) {
        const data = await res.json();
        setRequestHtml(data.html || data.form || '');
      } else {
        // Fallback: show our own form
        setRequestHtml('');
      }
    } catch {
      setRequestHtml('');
    } finally {
      setRequestLoading(false);
    }
  };

  // AJAX submit attendance request (etlab-style)
  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setRequestMsg('');
    setRequestError('');

    try {
      const formData = new FormData();
      formData.append('date', requestForm.date);
      formData.append('reason', requestForm.reason);
      formData.append('courseId', requestForm.courseId);
      formData.append('ajax', '1');

      const res = await fetch('/api/student/attendance/request', {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Authorization': `Bearer ${localStorage.getItem('etlab_token') || ''}`,
        },
        body: formData,
      });

      const responseText = await res.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        data = null;
      }

      if (data && (data.status === 'success' || data.success)) {
        setRequestMsg(data.message || 'Request submitted successfully.');
        setTimeout(() => {
          setShowRequest(false);
          setRequestMsg('');
          setRequestForm({ date: '', reason: '', courseId: '' });
        }, 1500);
      } else if (data && (data.status === 'error' || data.error)) {
        setRequestError(data.message || data.error || 'Failed to process request.');
      } else {
        // Server returned HTML or unknown response
        setRequestMsg('Request submitted. Please wait for approval.');
        setTimeout(() => {
          setShowRequest(false);
          setRequestMsg('');
        }, 2000);
      }
    } catch (err) {
      setRequestError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <Stack p="xl" spacing="lg">
      <Group position="apart">
        <Title order={3}>Attendance</Title>
      </Group>
      <EtlabTableSkeleton rows={4} cols={5} />
    </Stack>
  );
  if (!data) return <Text p="xl" color="red">Failed to load attendance data</Text>;

  const attendance = data.attendance || [];
  const overallPresent = attendance.reduce((s, a) => s + (a.present || 0), 0);
  const overallTotal = attendance.reduce((s, a) => s + (a.total || 0), 0);
  const overallPct = overallTotal > 0 ? Math.round((overallPresent / overallTotal) * 100) : 0;

  const attdColor = (pct) => pct >= 85 ? 'green' : pct >= 75 ? 'yellow' : 'red';

  const courseOptions = attendance.map(a => ({
    value: String(a.courseId),
    label: `${a.courseCode} - ${a.courseName}`,
  }));

  return (
    <Stack p="xl" spacing="lg">
      {/* Print Header (hidden on screen) */}
      <Box className="print-header">
        <h1>Attendance Report</h1>
        <p>Govt. Engineering College | {data.studentDetails?.name || 'Student'} | {data.studentDetails?.rollNumber || ''}</p>
      </Box>

      <Group position="apart">
        <Title order={3}>Attendance</Title>
        <Group spacing="xs">
          <Button leftSection={<IconPrinter size={14} />} radius={0} variant="light" color="blue"
            onClick={() => exportAttendancePDF(data?.attendance || [], data?.studentDetails)}>
            Export PDF
          </Button>
          <Button leftSection={<IconDownload size={14} />} radius={0} variant="light" color="green"
            onClick={() => exportAttendanceCSV(data?.attendance || [])}>
            Export CSV
          </Button>
          <Button leftSection={<IconSend size={16} />} radius={0} variant="outline" onClick={openRequestModal}>
            Send Attendance Request
          </Button>
        </Group>
      </Group>

      {/* Overall Stats */}
      <SimpleGrid cols={3}>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color={attdColor(overallPct)}>{overallPct}%</Text>
          <Text size="xs" color="dimmed">Overall Attendance</Text>
          <Progress value={overallPct} color={attdColor(overallPct)} mt={4} size="sm" radius={0} />
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="blue">{overallPresent}</Text>
          <Text size="xs" color="dimmed">Classes Attended</Text>
        </Paper>
        <Paper p="md" radius={0} withBorder ta="center">
          <Text fw={700} size="xl" color="dimmed">{overallTotal}</Text>
          <Text size="xs" color="dimmed">Total Classes</Text>
        </Paper>
      </SimpleGrid>

      {/* Course-wise Attendance */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Text color="white" fw={700} size="sm">Course-wise Attendance</Text>
        </Box>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Course</Table.Th>
              <Table.Th ta="center">Present</Table.Th>
              <Table.Th ta="center">Absent</Table.Th>
              <Table.Th ta="center">Total</Table.Th>
              <Table.Th ta="center">Percentage</Table.Th>
              <Table.Th ta="center">Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {attendance.map(a => (
              <Table.Tr key={a.courseId}>
                <Table.Td>
                  <Text fw={700} size="sm" color="blue">{a.courseCode}</Text>
                  <Text size="xs" color="dimmed">{a.courseName}</Text>
                </Table.Td>
                <Table.Td ta="center">{a.present}</Table.Td>
                <Table.Td ta="center">{(a.total || 0) - (a.present || 0)}</Table.Td>
                <Table.Td ta="center">{a.total}</Table.Td>
                <Table.Td ta="center" style={{ width: 200 }}>
                  <Group spacing="xs">
                    <Progress value={a.percentage} color={attdColor(a.percentage)} size="sm" style={{ flex: 1 }} radius={0} />
                    <Text size="xs" fw={700} color={attdColor(a.percentage)}>{a.percentage}%</Text>
                  </Group>
                </Table.Td>
                <Table.Td ta="center">
                  <Badge color={attdColor(a.percentage)} variant="light">
                    {a.percentage >= 85 ? 'Good' : a.percentage >= 75 ? 'Low' : 'Critical'}
                  </Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>

      {/* Print Footer (hidden on screen) */}
      <Box className="print-footer">
        <p>Generated on {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })} | ETLab ERP v1.0</p>
      </Box>

      {/* AJAX Loading Overlay */}
      <EtlabSpinnerOverlay visible={submitting} message="Submitting request..." />

      {/* Attendance Request Modal (etlab-style AJAX) */}
      <Modal
        opened={showRequest}
        onClose={() => { setShowRequest(false); setRequestMsg(''); setRequestError(''); }}
        title="Send Attendance Request"
        radius={0}
        size="md"
        styles={{ header: { backgroundColor: '#f5f5f5', borderBottom: '1px solid #eee' } }}
      >
        {requestLoading ? (
          <Center p="xl">
            <Stack align="center" spacing="md">
              <Loader color="blue" />
              <Text size="sm" color="dimmed">Loading request form...</Text>
            </Stack>
          </Center>
        ) : requestHtml ? (
          // AJAX-loaded form content from server (etlab-style)
          <Box
            dangerouslySetInnerHTML={{ __html: requestHtml }}
            style={{ fontSize: 13 }}
          />
        ) : (
          // Fallback: built-in form
          <form onSubmit={handleSubmitRequest}>
            <Stack spacing="md">
              {requestMsg && (
                <Alert color="green" radius={0} icon={<IconCheckbox size={16} />}>
                  {requestMsg}
                </Alert>
              )}
              {requestError && (
                <Alert color="red" radius={0} icon={<IconX size={16} />}>
                  {requestError}
                </Alert>
              )}

              <Select
                label="Course"
                placeholder="Select course"
                data={courseOptions}
                radius={0}
                value={requestForm.courseId}
                onChange={(v) => setRequestForm({ ...requestForm, courseId: v })}
                required
              />

              <TextInput
                label="Date"
                type="date"
                radius={0}
                value={requestForm.date}
                onChange={(e) => setRequestForm({ ...requestForm, date: e.currentTarget.value })}
                required
              />

              <Textarea
                label="Reason"
                rows={4}
                radius={0}
                value={requestForm.reason}
                onChange={(e) => setRequestForm({ ...requestForm, reason: e.currentTarget.value })}
                placeholder="Explain why you need attendance correction..."
                required
              />

              <Group position="right">
                <Button
                  variant="outline"
                  radius={0}
                  onClick={() => setShowRequest(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={submitting}
                  radius={0}
                  color="blue"
                  leftSection={<IconSend size={16} />}
                >
                  Submit Request
                </Button>
              </Group>
            </Stack>
          </form>
        )}
      </Modal>
    </Stack>
  );
}
