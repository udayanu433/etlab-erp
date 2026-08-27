import { useState, useRef, useEffect } from 'react';
import {
  Text, TextInput, ActionIcon, ScrollArea, Avatar, Badge,
  Group, Stack, Box, Tooltip, Divider, Paper, SimpleGrid,
  Button, Textarea, Tabs, Accordion, ThemeIcon, Alert
} from '@mantine/core';
import {
  IconHelpCircle, IconX, IconSearch, IconSchool, IconClipboardCheck,
  IconAward, IconBook, IconCalendar, IconSettings, IconFileText,
  IconCornerDownRight, IconMail, IconCheck, IconUser, IconHome,
  IconRobot, IconSend, IconSparkles
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { getAuthToken, getCurrentUser } from '../utils/auth';

// Categorized predefined FAQ data based on KTU Policies and Regulations
const FAQ_CATEGORIES = [
  {
    id: 'attendance',
    title: 'Attendance Regulations',
    icon: IconClipboardCheck,
    color: 'blue',
    items: [
      {
        question: 'What is the minimum attendance required at KTU?',
        answer: `A student must maintain a minimum of 75% attendance in each course (theory, tutorial, practical, and sessional) to be eligible to appear for the end-semester examination.`
      },
      {
        question: 'What if my attendance is between 60% and 75%?',
        answer: `A student with attendance between 60% and 75% may be condoned and allowed to appear for the examination with the written recommendation of the Head of Department and approval of the Principal, subject to submitting a written undertaking and supporting documents (e.g., medical certificate).`
      },
      {
        question: 'What happens if my attendance falls below 60%?',
        answer: `Students with attendance below 60% shall be DETAINED from appearing for the end-semester examination for that course. No relaxation is permitted under any circumstances, and the course must be repeated.`
      },
      {
        question: 'What are the rules for leaves and On Duty (OD)?',
        answer: `• Casual Leave: Maximum 6 days per semester with prior permission.
• Medical Leave: Up to 10 days per semester, supported by a medical certificate submitted within 3 working days of rejoining.
• On Duty (OD) Leave: Granted for representing the college in sports, cultural, or academic events, subject to prior approval from the HOD.`
      }
    ]
  },
  {
    id: 'grading',
    title: 'Grading System & SGPA/CGPA',
    icon: IconAward,
    color: 'green',
    items: [
      {
        question: 'What is the KTU grading scale?',
        answer: `KTU follows a 10-point grading system:
• O (Outstanding) | 10 Grade Points | 90-100%
• A+ (Excellent) | 9 Grade Points | 80-89%
• A (Very Good) | 8.5 Grade Points | 75-79%
• B+ (Good) | 8 Grade Points | 70-74%
• B (Above Average) | 7.5 Grade Points | 65-69%
• C (Average) | 7 Grade Points | 60-64%
• D (Below Average) | 6.5 Grade Points | 55-59%
• E (Pass) | 6 Grade Points | 50-54%
• F (Fail) | 0 Grade Points | Below 50%
• SA (Shortage of Attendance) | 0 Grade Points
• I (Incomplete) | 0 Grade Points`
      },
      {
        question: 'How is SGPA calculated?',
        answer: `SGPA is calculated for each semester as: SGPA = Σ(Ci × Gi) / Σ(Ci)
Where Ci is the Credits for course i, and Gi is the Grade Point obtained in course i. The sum is calculated over all courses registered in the semester.`
      },
      {
        question: 'How is CGPA calculated?',
        answer: `CGPA is calculated across all semesters as: CGPA = Σ(Ci × Gi) / Σ(Ci)
Where the sum is taken over all registered courses across all semesters of the program.`
      }
    ]
  },
  {
    id: 'assessment',
    title: 'Internal Assessments',
    icon: IconFileText,
    color: 'orange',
    items: [
      {
        question: 'What is the weightage of Internal Assessments?',
        answer: `Internal Assessment (IA) carries 40% weightage (40 marks) and the End Semester Examination (ESE) carries 60% weightage (60 marks) in the final assessment calculation.`
      },
      {
        question: 'What are the components of Internal Assessment?',
        answer: `The components for theory courses include:
• Two Series Tests: 30 marks (best of 2 tests is considered)
• Assignments/Projects: 10 marks (minimum of 2 assignments per course)
• Attendance & Class Participation: 5 marks (attendance ≥ 90% = 5 marks, 85-89% = 4, 80-84% = 3, 75-79% = 2, below 75% = 0)
• Viva/Participation: 5 marks
Total Internal Assessment marks = 50 (scaled down to 40).`
      },
      {
        question: 'What is the passing criteria for Internals and End Exams?',
        answer: `To pass a course:
1. Minimum IA Score: Student must secure at least 15 out of 40 in Internal Assessment.
2. Minimum ESE Score: Student must score at least 18 out of 60 (30%) in the End Semester Exam.
3. Overall Passing Score: Overall total score (IA + ESE) must be at least 40%.`
      }
    ]
  },
  {
    id: 'exams',
    title: 'Exams & Revaluation',
    icon: IconSchool,
    color: 'violet',
    items: [
      {
        question: 'How do I apply for revaluation?',
        answer: `Students can apply for revaluation of answer scripts within 15 days of the publication of results through their ETLab student portal. The fee is ₹500 per paper. The revalued mark is final, unless it is lower than the original mark, in which case the original mark is retained.`
      },
      {
        question: 'What are the promotion and detention rules?',
        answer: `A student is promoted to the next semester if they pass at least 50% of the courses in the current semester, or maintain a CGPA of 4.0 or above. Academic detention occurs if a student fails more than 50% of registered courses and has a CGPA below 4.0.`
      },
      {
        question: 'When are backlog / arrear exams conducted?',
        answer: `Backlog examinations are conducted twice a year (during the May/June and November/December examination sessions). A student must clear all backlogs within a maximum duration of 4 additional semesters.`
      }
    ]
  }
];

// Predefined navigation links based on user role to help navigate to standard ERP pages
const ROLE_SHORTCUTS = {
  STUDENT: [
    { label: 'Academic Dashboard', path: '/student/dashboard', icon: IconHome, desc: 'Overview of courses, notices, and updates' },
    { label: 'Check Attendance', path: '/student/attendance', icon: IconClipboardCheck, desc: 'View course-wise attendance details' },
    { label: 'Exam Results', path: '/student/exams', icon: IconAward, desc: 'Check SGPA, CGPA, and semester grades' },
    { label: 'Weekly Timetable', path: '/student/timetable', icon: IconCalendar, desc: 'View current semester class schedule' },
    { label: 'Course Materials', path: '/student/materials', icon: IconBook, desc: 'Download syllabus, lecture slides, and notes' },
    { label: 'Student User Manual', path: '/student/user-manual', icon: IconFileText, desc: 'Guide to using the ETLab ERP platform' }
  ],
  FACULTY: [
    { label: 'Faculty Dashboard', path: '/faculty/dashboard', icon: IconHome, desc: 'Overview of assigned batches and classes' },
    { label: 'Mark Class Attendance', path: '/faculty/attendance', icon: IconClipboardCheck, desc: 'Submit daily attendance for courses' },
    { label: 'Student Marks Entry', path: '/faculty/marks', icon: IconAward, desc: 'Add marks for series tests and assignments' },
    { label: 'My Timetable', path: '/faculty/timetable', icon: IconCalendar, desc: 'Check scheduled lecture hours' },
    { label: 'Update Course Diary', path: '/faculty/course-diary', icon: IconFileText, desc: 'Log topics covered and teaching plans' }
  ],
  ADMIN: [
    { label: 'Admin Dashboard', path: '/admin/dashboard', icon: IconHome, desc: 'System overview and database statistics' },
    { label: 'User Accounts', path: '/admin/users', icon: IconUser, desc: 'Manage students, faculty, and parent profiles' },
    { label: 'Exams & Timetables', path: '/admin/exams', icon: IconCalendar, desc: 'Manage exam registrations and schedules' },
    { label: 'Course Configurations', path: '/admin/courses', icon: IconBook, desc: 'Configure courses, credits, and syllabus' }
  ],
  PARENT: [
    { label: 'Parent Dashboard', path: '/parent/dashboard', icon: IconHome, desc: 'Overview of ward academic status' },
    { label: 'Ward Attendance', path: '/parent/attendance', icon: IconClipboardCheck, desc: 'View ward daily class attendance log' },
    { label: 'Ward Marks Report', path: '/parent/marks', icon: IconAward, desc: 'View ward series tests and exam marks' },
    { label: 'Ward Timetable', path: '/parent/timetable', icon: IconCalendar, desc: 'Check ward daily class schedules' }
  ]
};

export default function HelpCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('faq');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiMessages, setAiMessages] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSessionId, setAiSessionId] = useState(null);
  const [aiError, setAiError] = useState('');
  const aiScrollRef = useRef(null);
  
  // Contact Support State
  const [supportCategory, setSupportCategory] = useState('academic');
  const [supportSubject, setSupportSubject] = useState('');
  const [supportDesc, setSupportDesc] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const navigate = useNavigate();
  const user = getCurrentUser();
  const userRole = user?.role || 'STUDENT';
  const shortcuts = ROLE_SHORTCUTS[userRole] || ROLE_SHORTCUTS.STUDENT;

  // Filter FAQs based on search query
  const filteredCategories = FAQ_CATEGORIES.map(category => {
    const matchedItems = category.items.filter(
      item => 
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...category, items: matchedItems };
  }).filter(category => category.items.length > 0);

  const handleShortcutClick = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!supportSubject || !supportDesc) return;

    // Standard mock submission for ERP ticketing system
    setSubmitSuccess(true);
    setSupportSubject('');
    setSupportDesc('');
    
    // Auto clear success alert after 5 seconds
    setTimeout(() => {
      setSubmitSuccess(false);
    }, 5000);
  };

  const askAssistant = async (question) => {
    const message = (question || aiQuestion).trim();
    if (!message || aiLoading) return;

    setAiQuestion('');
    setAiError('');
    setAiLoading(true);
    setAiMessages((current) => [...current, { role: 'user', content: message }]);

    try {
      const token = getAuthToken();
      const response = await fetch('/chat/authenticated', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message, session_id: aiSessionId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'The AI assistant could not answer right now.');

      setAiSessionId(data.session_id);
      setAiMessages((current) => [...current, {
        role: 'assistant',
        content: data.response || 'No answer was generated.',
        sources: data.sources || [],
      }]);
    } catch (error) {
      setAiError(error.message || 'Could not connect to the AI assistant. Start the AI server and try again.');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'ai') {
      requestAnimationFrame(() => {
        const viewport = aiScrollRef.current?.viewport || aiScrollRef.current;
        if (viewport) viewport.scrollTop = viewport.scrollHeight;
      });
    }
  }, [activeTab, aiMessages, aiLoading]);

  return (
    <>
      {/* ─── Predefined Floating Toggle Button ─── */}
      {!isOpen && (
        <Box
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: '#285a84',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            zIndex: 9999,
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.backgroundColor = '#1d4363';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.backgroundColor = '#285a84';
          }}
        >
          <IconHelpCircle size={28} color="white" />
          {/* Badge indicator */}
          <Box style={{
            position: 'absolute', top: -2, right: -2,
            backgroundColor: '#f39c12', color: 'white',
            fontSize: '9px', fontWeight: 'bold', padding: '2px 6px',
            borderRadius: '10px', border: '2px solid white'
          }}>
            Help
          </Box>
        </Box>
      )}

      {/* ─── Help Drawer Panel ─── */}
      {isOpen && (
        <>
          {/* Custom Backdrop */}
          <Box
            onClick={() => setIsOpen(false)}
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 9998,
            }}
          />

          {/* Drawer Body */}
          <Box
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0,
              width: 420, maxWidth: '100vw',
              backgroundColor: '#fff', zIndex: 9999,
              display: 'flex', flexDirection: 'column',
              boxShadow: '-4px 0 20px rgba(0,0,0,0.15)',
            }}
          >
            {/* Header */}
            <Box
              p="md"
              style={{
                backgroundColor: '#285a84',
                color: 'white',
                flexShrink: 0,
              }}
            >
              <Group justify="space-between" align="center">
                <Group gap="xs">
                  <ThemeIcon variant="transparent" color="white" size="md">
                    <IconBook size={22} />
                  </ThemeIcon>
                  <div>
                    <Text fw={700} size="md">ERP Help & Policy Center</Text>
                    <Text size="xs" opacity={0.8}>APJ KTU Regulations & ERP Manuals</Text>
                  </div>
                </Group>
                <ActionIcon variant="subtle" color="white" onClick={() => setIsOpen(false)}>
                  <IconX size={20} />
                </ActionIcon>
              </Group>
            </Box>

            {/* Menu Tabs */}
            <Tabs value={activeTab} onChange={setActiveTab} variant="default" style={{ flexShrink: 0 }}>
              <Tabs.List grow>
                <Tabs.Tab value="ai" leftSection={<IconSparkles size={14} />}>Ask AI</Tabs.Tab>
                <Tabs.Tab value="faq" leftSection={<IconSchool size={14} />}>KTU Policies</Tabs.Tab>
                <Tabs.Tab value="shortcuts" leftSection={<IconSettings size={14} />}>Portal Links</Tabs.Tab>
                <Tabs.Tab value="support" leftSection={<IconMail size={14} />}>Contact Support</Tabs.Tab>
              </Tabs.List>
            </Tabs>

            {/* Content Area */}
            <ScrollArea style={{ flex: 1 }} p="md">
              {activeTab === 'ai' && (
                <Stack gap="sm" style={{ minHeight: '100%' }}>
                  <Paper p="sm" radius="sm" style={{ background: '#edf7fc', borderLeft: '3px solid #285a84' }}>
                    <Group gap="xs" wrap="nowrap">
                      <ThemeIcon color="blue" variant="light" radius="xl"><IconRobot size={16} /></ThemeIcon>
                      <div>
                        <Text size="sm" fw={700}>ETLab AI Assistant</Text>
                        <Text size="xs" c="dimmed">Ask about KTU policy, portal features, attendance, or courses.</Text>
                      </div>
                    </Group>
                  </Paper>

                  {aiMessages.length === 0 && (
                    <SimpleGrid cols={2} spacing="xs">
                      {['What is the attendance requirement?', 'How is SGPA calculated?', 'How do I check my timetable?', 'What are revaluation rules?'].map((question) => (
                        <Button key={question} variant="light" color="blue" size="xs" styles={{ label: { whiteSpace: 'normal', textAlign: 'left' } }} onClick={() => askAssistant(question)}>
                          {question}
                        </Button>
                      ))}
                    </SimpleGrid>
                  )}

                  <Stack gap="xs" ref={aiScrollRef}>
                    {aiMessages.map((message, index) => (
                      <Paper
                        key={index}
                        p="sm"
                        radius="sm"
                        style={{
                          alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start',
                          maxWidth: '92%',
                          background: message.role === 'user' ? '#285a84' : '#f5f5f5',
                          color: message.role === 'user' ? 'white' : '#333',
                        }}
                      >
                        <Text size="xs" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>{message.content}</Text>
                        {message.sources?.length > 0 && (
                          <Group gap={4} mt={6} wrap="wrap">
                            {message.sources.map((source) => <Badge key={source} size="xs" variant="light">{source}</Badge>)}
                          </Group>
                        )}
                      </Paper>
                    ))}
                    {aiLoading && <Text size="xs" c="dimmed" fs="italic">ETLab AI is thinking…</Text>}
                  </Stack>

                  {aiError && <Alert color="red" title="AI assistant unavailable">{aiError}</Alert>}

                  <Textarea
                    value={aiQuestion}
                    onChange={(event) => setAiQuestion(event.currentTarget.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        askAssistant();
                      }
                    }}
                    placeholder="Ask the AI assistant…"
                    minRows={2}
                    autosize
                    disabled={aiLoading}
                  />
                  <Button leftSection={<IconSend size={14} />} size="sm" color="blue" loading={aiLoading} disabled={!aiQuestion.trim()} onClick={() => askAssistant()}>
                    Ask AI Assistant
                  </Button>
                </Stack>
              )}

              {activeTab === 'faq' && (
                <Stack gap="md">
                  <TextInput
                    placeholder="Search policies (e.g. attendance, pass mark)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.currentTarget.value)}
                    leftSection={<IconSearch size={16} color="gray" />}
                    rightSection={
                      searchQuery && (
                        <ActionIcon size="xs" variant="transparent" onClick={() => setSearchQuery('')}>
                          <IconX size={14} />
                        </ActionIcon>
                      )
                    }
                  />

                  {filteredCategories.length > 0 ? (
                    <Accordion variant="separated">
                      {filteredCategories.map((category) => {
                        const IconComponent = category.icon;
                        return (
                          <Accordion.Item key={category.id} value={category.id} style={{ border: '1px solid #e0e0e0', borderRadius: '4px', marginBottom: '8px' }}>
                            <Accordion.Control
                              icon={
                                <ThemeIcon variant="light" color={category.color} size="sm">
                                  <IconComponent size={14} />
                                </ThemeIcon>
                              }
                            >
                              <Text size="sm" fw={600}>{category.title}</Text>
                            </Accordion.Control>
                            <Accordion.Panel>
                              <Stack gap="sm">
                                {category.items.map((item, idx) => (
                                  <Paper key={idx} p="xs" bg="gray.0" radius="xs" style={{ borderLeft: '3px solid #285a84' }}>
                                    <Text size="xs" fw={700} color="dark.4" mb={4}>{item.question}</Text>
                                    <Text size="xs" color="dark.2" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                                      {item.answer}
                                    </Text>
                                  </Paper>
                                ))}
                              </Stack>
                            </Accordion.Panel>
                          </Accordion.Item>
                        );
                      })}
                    </Accordion>
                  ) : (
                    <Text size="sm" color="dimmed" ta="center" mt="xl">
                      No policy matches found for "{searchQuery}".
                    </Text>
                  )}
                </Stack>
              )}

              {activeTab === 'shortcuts' && (
                <Stack gap="sm">
                  <Text size="xs" color="dimmed" fw={600}>
                    QUICK PORTAL LINK SHORTCUTS FOR {userRole}
                  </Text>
                  <Divider />
                  
                  <SimpleGrid cols={1} gap="xs">
                    {shortcuts.map((item, index) => {
                      const IconComp = item.icon;
                      return (
                        <Paper
                          key={index}
                          p="sm"
                          radius="sm"
                          withBorder
                          onClick={() => handleShortcutClick(item.path)}
                          style={{
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f8f9fa';
                            e.currentTarget.style.borderColor = '#285a84';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                            e.currentTarget.style.borderColor = '#e0e0e0';
                          }}
                        >
                          <Group wrap="nowrap" align="center" gap="sm">
                            <ThemeIcon color="blue.8" variant="light" size="md">
                              <IconComp size={18} />
                            </ThemeIcon>
                            <div style={{ flex: 1 }}>
                              <Text size="sm" fw={700}>{item.label}</Text>
                              <Text size="11px" color="dimmed">{item.desc}</Text>
                            </div>
                            <IconCornerDownRight size={16} color="gray" />
                          </Group>
                        </Paper>
                      );
                    })}
                  </SimpleGrid>
                </Stack>
              )}

              {activeTab === 'support' && (
                <Stack gap="md">
                  {submitSuccess && (
                    <Alert color="green" title="Ticket Submitted" icon={<IconCheck size={16} />}>
                      Support ticket created successfully. Our IT administration desk will contact you via email shortly.
                    </Alert>
                  )}

                  <Text size="xs" color="dimmed">
                    Have an issue with attendance marking, registration, or academic data? Submit a ticket to the ETLab support desk.
                  </Text>

                  <form onSubmit={handleSupportSubmit}>
                    <Stack gap="sm">
                      <TextInput
                        label="User ID"
                        value={user?.id || 'ANONYMOUS'}
                        disabled
                        size="xs"
                      />
                      <TextInput
                        label="Support Category"
                        value={supportCategory === 'academic' ? 'Academic & KTU Policy' : supportCategory === 'attendance' ? 'Attendance Corrections' : 'Technical ERP Issue'}
                        disabled
                        size="xs"
                        rightSection={
                          <select
                            value={supportCategory}
                            onChange={(e) => setSupportCategory(e.target.value)}
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              opacity: 0,
                              cursor: 'pointer',
                              width: '100%',
                            }}
                          >
                            <option value="academic">Academic & KTU Policy</option>
                            <option value="attendance">Attendance Corrections</option>
                            <option value="technical">Technical ERP Issue</option>
                          </select>
                        }
                      />
                      <TextInput
                        label="Subject"
                        placeholder="Brief summary of the issue"
                        required
                        size="xs"
                        value={supportSubject}
                        onChange={(e) => setSupportSubject(e.currentTarget.value)}
                      />
                      <Textarea
                        label="Description"
                        placeholder="Provide details about the issue or question..."
                        required
                        minRows={4}
                        size="xs"
                        value={supportDesc}
                        onChange={(e) => setSupportDesc(e.currentTarget.value)}
                      />
                      <Button
                        type="submit"
                        color="blue"
                        size="xs"
                        mt="xs"
                        fullWidth
                      >
                        Submit Ticket
                      </Button>
                    </Stack>
                  </form>
                </Stack>
              )}
            </ScrollArea>

            {/* Footer */}
            <Box p="sm" bg="gray.1" style={{ borderTop: '1px solid #e0e0e0', flexShrink: 0 }}>
              <Group justify="center">
                <Text size="10px" color="dimmed">ETLab ERP College Portal v5.2 • AI Help Center</Text>
              </Group>
            </Box>
          </Box>
        </>
      )}
    </>
  );
}
