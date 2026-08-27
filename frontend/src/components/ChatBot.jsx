import { useState, useRef, useEffect, useCallback, lazy, Suspense } from 'react';
import {
  Text, TextInput, ActionIcon, ScrollArea, Avatar, Badge,
  Group, Stack, Box, Loader, Tooltip, Divider, Paper, SimpleGrid,
  Button, Textarea, Tabs, Menu, UnstyledButton, Kbd, ThemeIcon,
  Notification, ActionIcon as MActionIcon
} from '@mantine/core';
import {
  IconMessageCircle, IconSend, IconRobot, IconUser, IconX,
  IconEraser, IconSchool, IconClipboardCheck, IconAward,
  IconHelpCircle, IconChevronLeft, IconChevronRight, IconCopy,
  IconCheck, IconTrash, IconHistory, IconBulb, IconSettings,
  IconBook, IconCalendar,
  IconSparkles, IconBrain, IconWorld,
  IconFileText, IconMicrophone, IconMicrophoneOff, IconDownload,
  IconFile, IconClipboard, IconChartBar
} from '@tabler/icons-react';
import { getAuthToken, getCurrentUser } from '../utils/auth';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useAISocket } from '../hooks/useAISocket';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { t, detectLanguage, getVoiceLang, getAvailableLanguages, translateQueryForRetrieval } from '../utils/translate';
import AIAnalytics from './AIAnalytics';

// Lazy-load markdown renderer to reduce main bundle size
const MarkdownRenderer = lazy(() => import('./MarkdownRenderer'));

const AI_API = '';  // Use Vite proxy (relative URLs)

const QUICK_ACTIONS = {
  STUDENT: [
    { label: 'Attendance Policy', query: 'What is the KTU attendance policy?', icon: IconClipboardCheck, color: 'blue' },
    { label: 'Grading System', query: 'How does KTU grading system work?', icon: IconAward, color: 'green' },
    { label: 'Exam Schedule', query: 'When are the upcoming exams?', icon: IconCalendar, color: 'orange' },
    { label: 'Revaluation Rules', query: 'What are the revaluation rules?', icon: IconHelpCircle, color: 'violet' },
    { label: 'Campus Placement', query: 'Tell me about campus placement', icon: IconWorld, color: 'teal' },
    { label: 'Internal Assessment', query: 'How is internal assessment calculated?', icon: IconFileText, color: 'cyan' },
  ],
  FACULTY: [
    { label: 'Mark Attendance', query: 'I want to mark attendance for CS301', icon: IconClipboardCheck, color: 'blue' },
    { label: 'My Timetable', query: 'Show my timetable for Monday', icon: IconSchool, color: 'green' },
    { label: 'KTU Rules', query: 'What are the KTU internal assessment rules?', icon: IconHelpCircle, color: 'orange' },
    { label: 'Grade Entry', query: 'How do I enter grades for my course?', icon: IconAward, color: 'violet' },
  ],
  ADMIN: [
    { label: 'System Status', query: 'Give me an overview of the system', icon: IconSchool, color: 'blue' },
    { label: 'KTU Policies', query: 'What KTU policies are in the system?', icon: IconHelpCircle, color: 'green' },
    { label: 'User Management', query: 'How do I add new users?', icon: IconSettings, color: 'orange' },
  ],
  PARENT: [
    { label: 'Attendance Check', query: 'How is my childs attendance?', icon: IconClipboardCheck, color: 'blue' },
    { label: 'Grading Info', query: 'How does the grading system work?', icon: IconAward, color: 'green' },
  ],
};

const SAMPLE_CONVERSATIONS = [
  { id: 'conv-1', title: 'KTU Attendance Policy', lastMessage: 'Helpful explanation about 75% rule', time: '2 hours ago', messages: [] },
  { id: 'conv-2', title: 'Exam Schedule Query', lastMessage: 'Found upcoming exam dates', time: 'Yesterday', messages: [] },
];

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Tooltip label={copied ? 'Copied!' : 'Copy message'} position="top">
      <ActionIcon variant="subtle" size="xs" onClick={handleCopy} color={copied ? 'green' : 'gray'}>
        {copied ? <IconCheck size={12} /> : <IconCopy size={12} />}
      </ActionIcon>
    </Tooltip>
  );
}

function MessageBubble({ msg, user, role, ttsSupported, isSpeaking, speak, stopSpeaking }) {
  const isUser = msg.role === 'user';
  return (
    <Group
      position={isUser ? 'right' : 'left'}
      spacing="xs"
      align="flex-end"
      px="md"
      py={2}
    >
      {!isUser && (
        <Avatar size={32} radius="xl" color="blue" variant="filled" style={{ flexShrink: 0 }}>
          <IconRobot size={16} />
        </Avatar>
      )}
      <Stack spacing={2} style={{ maxWidth: '75%' }}>
        {!isUser && (
          <Text size={10} color="dimmed" px={4}>ETLab AI</Text>
        )}
        <Paper
          radius="lg"
          p="sm"
          px={14}
          style={{
            backgroundColor: isUser ? '#3c8dbc' : 'white',
            color: isUser ? 'white' : '#333',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            border: isUser ? 'none' : '1px solid #eee',
            overflow: 'hidden',
          }}
        >
          {isUser ? (
            <Text
              size="sm"
              style={{
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                lineHeight: 1.6,
                color: 'inherit',
              }}
            >
              {msg.content}
            </Text>
          ) : (
            <Suspense fallback={<Text size="sm" style={{ lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{msg.content}</Text>}>
              <MarkdownRenderer content={msg.content} />
            </Suspense>
          )}
          {msg.sources && msg.sources.length > 0 && (
            <Box mt={8}>
              <Text size={10} color="dimmed" mb={4}>📚 Sources & Confidence:</Text>
              <Stack spacing={4}>
                {msg.sources.map((s, j) => {
                  // Parse relevance percentage from source string
                  const relevanceMatch = s.match(/relevance: (\d+)%/);
                  const relevance = relevanceMatch ? parseInt(relevanceMatch[1]) : null;
                  const sourceName = s.split(' (')[0];
                  
                  return (
                    <Box key={j}>
                      <Group position="apart" spacing={4}>
                        <Badge size="xs" variant="light" color="blue" tt="none" radius="sm" style={{ flex: 1 }}>
                          {sourceName}
                        </Badge>
                        {relevance !== null && (
                          <Group spacing={4}>
                            <Box style={{ width: 60, height: 4, backgroundColor: '#e9ecef', borderRadius: 2, overflow: 'hidden' }}>
                              <Box style={{ width: `${relevance}%`, height: '100%', backgroundColor: relevance >= 80 ? '#00a65a' : relevance >= 60 ? '#f39c12' : '#d9534f', borderRadius: 2 }} />
                            </Box>
                            <Text size={9} color="dimmed" style={{ minWidth: 28 }}>{relevance}%</Text>
                          </Group>
                        )}
                      </Group>
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          )}
          {msg.requires_confirmation && (
            <Paper mt={8} p={8} radius="sm" style={{ backgroundColor: '#fff3cd', border: '1px solid #ffc107' }}>
              <Text size="xs" color="yellow.8" fw={600}>⏳ Awaiting confirmation...</Text>
            </Paper>
          )}
        </Paper>
        <Group spacing={4} px={4}>
          <Text size={9} color="dimmed">
            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ''}
          </Text>
          {!isUser && <CopyButton text={msg.content} />}
          {msg.queryRewrite && (
            <Tooltip label="Query was rewritten for better retrieval" position="top">
              <Badge size="xs" variant="light" color="violet" style={{ cursor: 'pointer' }}>
                ✨ Query Enhanced
              </Badge>
            </Tooltip>
          )}
          {msg.intent && (
            <Badge size="xs" variant="light" color="gray">
              {msg.intent}
            </Badge>
          )}
          {!isUser && ttsSupported && msg.content && (
            <Tooltip label={isSpeaking ? 'Stop speaking' : 'Read aloud'} position="top">
              <ActionIcon
                variant="subtle"
                size="xs"
                color={isSpeaking ? 'red' : 'gray'}
                onClick={() => {
                  if (isSpeaking) {
                    stopSpeaking();
                  } else {
                    speak(msg.content);
                  }
                }}
              >
                {isSpeaking ? '🔇' : '🔊'}
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
        {msg.queryRewrite && (
          <Box px={4} mb={4}>
            <Paper p={6} radius="sm" style={{ backgroundColor: '#f8f0ff', border: '1px solid #e8d5f5' }}>
              <Text size={9} color="violet" fw={600} mb={2}>🔍 Query Enhancement:</Text>
              <Text size={9} color="dimmed" style={{ fontStyle: 'italic' }}>
                "{msg.originalQuery}"
              </Text>
              <Text size={9} color="violet" mt={2}>
                → "{msg.queryRewrite}"
              </Text>
            </Paper>
          </Box>
        )}
      </Stack>
      {isUser && (
        <Avatar size={32} radius="xl" color="gray" variant="filled" style={{ flexShrink: 0 }}>
          {user?.name?.charAt(0) || <IconUser size={14} />}
        </Avatar>
      )}
    </Group>
  );
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(420);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const [chatHistory, setChatHistory] = useState(SAMPLE_CONVERSATIONS);
  const [streamingContent, setStreamingContent] = useState('');
  const [uploadStatus, setUploadStatus] = useState(null);
  const [selectedLang, setSelectedLang] = useState('en');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const user = getCurrentUser();
  const role = user?.role || 'STUDENT';
  const quickActions = QUICK_ACTIONS[role] || QUICK_ACTIONS.STUDENT;

  // Voice input
  const {
    isListening,
    interimTranscript,
    isSupported: voiceSupported,
    error: voiceError,
    toggleListening,
    resetTranscript: resetVoice,
  } = useSpeechRecognition({
    lang: 'en-US',
    continuous: false,
    interimResults: true,
    onResult: (text) => {
      setInput(prev => prev ? `${prev} ${text}`.trim() : text);
    },
  });

  // Text-to-speech
  const {
    isSpeaking,
    isPaused,
    isSupported: ttsSupported,
    voices,
    selectedVoice,
    speak,
    stop: stopSpeaking,
    pause: pauseSpeaking,
    resume: resumeSpeaking,
    setVoice: setTTSVoice,
  } = useSpeechSynthesis({
    lang: getVoiceLang(selectedLang),
    rate: 1.0,
  });

  // WebSocket AI streaming
  const [wsStreamingContent, setWsStreamingContent] = useState('');
  const wsSessionIdRef = useRef(null);

  const aiSocket = useAISocket({
    autoConnect: true,
    onToken: (token) => {
      setWsStreamingContent(prev => prev + token);
      // Update the last message with streaming content
      setMessages(prev => {
        const updated = [...prev];
        const lastMsg = updated[updated.length - 1];
        if (lastMsg && lastMsg.role === 'assistant' && lastMsg.isStreaming) {
          updated[updated.length - 1] = { ...lastMsg, content: (lastMsg.content || '') + token };
        }
        return updated;
      });
    },
    onIntent: (data) => {
      wsSessionIdRef.current = data.session_id;
      // Store metadata for final message
      wsMetadataRef.current = data;
    },
    onDone: (data) => {
      setSessionId(data.session_id);
      // Finalize the message
      setMessages(prev => {
        const updated = [...prev];
        const lastMsg = updated[updated.length - 1];
        if (lastMsg && lastMsg.role === 'assistant') {
          updated[updated.length - 1] = {
            ...lastMsg,
            isStreaming: false,
            intent: wsMetadataRef.current?.intent,
            sources: wsMetadataRef.current?.sources,
            requires_confirmation: wsMetadataRef.current?.requires_confirmation,
          };
        }
        return updated;
      });
      setLoading(false);
      setWsStreamingContent('');
    },
    onError: (error) => {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: `Error: ${error}`,
          timestamp: new Date().toISOString(),
        };
        return updated;
      });
      setLoading(false);
    },
  });
  const wsMetadataRef = useRef({});

  // Export chat history
  const exportChat = (format = 'text') => {
    const userMsgs = messages.filter(m => m.role === 'user');
    const timestamp = new Date().toISOString().split('T')[0];

    if (format === 'text') {
      let content = `ETLab AI Chat Export\n`;
      content += `Date: ${new Date().toLocaleDateString('en-IN')}\n`;
      content += `User: ${user?.name || 'Unknown'}\n`;
      content += `${'='.repeat(50)}\n\n`;

      messages.forEach(msg => {
        const role = msg.role === 'user' ? 'You' : 'ETLab AI';
        const time = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : '';
        content += `[${time}] ${role}:\n${msg.content}\n\n`;
      });

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `etlab-chat-${timestamp}.txt`;
      link.click();
      URL.revokeObjectURL(link.href);
    } else if (format === 'html') {
      let html = `<!DOCTYPE html><html><head><title>ETLab Chat Export</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:0 auto;padding:20px;} .msg{margin:12px 0;padding:12px;border-radius:8px;} .user{background:#e3f2fd;margin-left:40px;} .ai{background:#f5f5f5;margin-right:40px;} .role{font-weight:bold;font-size:12px;color:#666;margin-bottom:4px;} .time{font-size:10px;color:#999;}</style></head><body>`;
      html += `<h1>ETLab AI Chat Export</h1><p>Date: ${new Date().toLocaleDateString('en-IN')} | User: ${user?.name || 'Unknown'}</p><hr>`;

      messages.forEach(msg => {
        const cls = msg.role === 'user' ? 'user' : 'ai';
        const role = msg.role === 'user' ? 'You' : 'ETLab AI';
        const time = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : '';
        html += `<div class="msg ${cls}"><div class="role">${role} <span class="time">${time}</span></div><div>${msg.content.replace(/\n/g, '<br>')}</div></div>`;
      });

      html += `</body></html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `etlab-chat-${timestamp}.html`;
      link.click();
      URL.revokeObjectURL(link.href);
    }
  };

  const copyAllMessages = () => {
    const text = messages.map(msg => {
      const role = msg.role === 'user' ? 'You' : 'AI';
      return `[${role}]: ${msg.content}`;
    }).join('\n\n');
    navigator.clipboard.writeText(text);
  };

  // Document upload handler
  const handleFileUpload = async (file) => {
    setUploadStatus('Uploading...');
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${AI_API}/documents/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.status === 'success') {
        setUploadStatus(`✅ Success: ${data.chunks_added} chunks added from ${file.name}`);
      } else {
        setUploadStatus(`❌ Error: ${data.message || 'Upload failed'}`);
      }
    } catch (err) {
      setUploadStatus(`❌ Error: ${err.message}`);
    }
    setTimeout(() => setUploadStatus(null), 5000);
  };

  // Welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const greeting = user?.name ? user.name.split(' ')[0] : 'there';
      const roleContext = {
        STUDENT: 'I can help you with KTU policies, attendance, exam schedules, course info, and much more.',
        FACULTY: 'I can help you mark attendance, check timetables, manage marks, and answer KTU policy questions.',
        ADMIN: 'I have full access to all system features and can help with any administrative task.',
        PARENT: 'I can help you check your child\'s attendance, academic progress, and school information.',
      };
      setMessages([{
        role: 'assistant',
        content: `Hello ${greeting}! 👋\n\nI'm your ETLab AI Assistant, powered by advanced language models. ${roleContext[role] || roleContext.STUDENT}\n\nYou can ask me about:\n• 📋 KTU policies and regulations\n• 📊 Attendance and grades\n• 📅 Exam schedules and results\n• 📚 Course information\n• 🎓 Academic rules and procedures\n\nTry a quick action below or type your question!`,
        timestamp: new Date().toISOString(),
      }]);
    }
  }, [isOpen]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector('[data-scrollarea-viewport]');
      if (viewport) {
        requestAnimationFrame(() => {
          viewport.scrollTop = viewport.scrollHeight;
        });
      }
    }
  }, [messages, loading]);

  // Focus input
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 200);
  }, [isOpen]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    setInput('');
    setLoading(true);
    setShowQuickActions(false);
    setStreamingContent('');
    wsMetadataRef.current = {};

    // Detect language and translate query for retrieval
    const detectedLang = detectLanguage(msg);
    if (detectedLang !== selectedLang) {
      setSelectedLang(detectedLang);
    }
    const retrievalQuery = translateQueryForRetrieval(msg, detectedLang);

    setMessages(prev => [...prev, {
      role: 'user',
      content: msg,
      timestamp: new Date().toISOString(),
    }]);

    // Add placeholder for streaming response
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isStreaming: true,
    }]);

    try {
      // Try WebSocket first for real-time streaming
      if (aiSocket.isConnected) {
        const user = getCurrentUser();
        const sent = aiSocket.sendMessage(retrievalQuery || msg, sessionId, user?.role || 'STUDENT');
        if (sent) {
          // WebSocket is handling the response via callbacks
          return;
        }
      }

      // Fallback to HTTP streaming
      const token = getAuthToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      // Try HTTP streaming
      const response = await fetch(`${AI_API}/chat/stream`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: msg, session_id: sessionId }),
      });

      if (response.ok && response.headers.get('content-type')?.includes('text/event-stream')) {
        // Parse SSE stream
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fullContent = '';
        let metadata = {};

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('event: ')) {
              var eventType = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                
                if (eventType === 'token') {
                  fullContent += data.token;
                  // Update the last message with streaming content
                  setMessages(prev => {
                    const updated = [...prev];
                    const lastMsg = updated[updated.length - 1];
                    if (lastMsg && lastMsg.role === 'assistant') {
                      updated[updated.length - 1] = { ...lastMsg, content: fullContent };
                    }
                    return updated;
                  });
                } else if (eventType === 'intent') {
                  metadata = data;
                } else if (eventType === 'done') {
                  setSessionId(data.session_id);
                  // Finalize the message
                  setMessages(prev => {
                    const updated = [...prev];
                    const lastMsg = updated[updated.length - 1];
                    if (lastMsg && lastMsg.role === 'assistant') {
                      updated[updated.length - 1] = {
                        ...lastMsg,
                        content: fullContent,
                        intent: metadata.intent,
                        sources: metadata.sources,
                        requires_confirmation: metadata.requires_confirmation,
                        queryRewrite: metadata.query_rewrite || null,
                        originalQuery: metadata.original_query || null,
                        isStreaming: false,
                      };
                    }
                    return updated;
                  });
                } else if (eventType === 'error') {
                  setMessages(prev => {
                    const updated = [...prev];
                    updated[updated.length - 1] = {
                      role: 'assistant',
                      content: `Error: ${data.error}`,
                      timestamp: new Date().toISOString(),
                    };
                    return updated;
                  });
                }
              } catch (e) {}
            }
          }
        }
      } else {
        // Fallback to non-streaming
        const data = await response.json();
        if (response.ok) {
          setSessionId(data.session_id);
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: 'assistant',
              content: data.response,
              intent: data.intent,
              sources: data.sources,
              requires_confirmation: data.requires_confirmation,
              timestamp: data.timestamp,
            };
            return updated;
          });
        } else {
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: 'assistant',
              content: `Sorry, I encountered an error: ${data.detail || 'Unknown error'}`,
              timestamp: new Date().toISOString(),
            };
            return updated;
          });
        }
      }
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: `Could not connect to the AI assistant.\n\nPlease make sure the AI server is running:\n\`\`\`bash\ncd ai && python main.py\n\`\`\`\n\nOr check if the server is accessible at:\n${AI_API}`,
          timestamp: new Date().toISOString(),
        };
        return updated;
      });
    } finally {
      setLoading(false);
      setStreamingContent('');
    }
  };

  const clearChat = () => {
    setMessages([]);
    setSessionId(null);
    setShowQuickActions(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const startNewChat = () => {
    clearChat();
    setActiveTab('chat');
  };

  const loadConversation = (conv) => {
    setActiveTab('chat');
    // In a real app, would load messages from server
  };

  return (
    <>
      {/* ─── Floating Toggle Button ─── */}
      {!isOpen && (
        <Box
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #3c8dbc 0%, #2874a6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 6px 20px rgba(60,141,188,0.45)',
            zIndex: 9999,
            transition: 'all 0.25s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.08)';
            e.currentTarget.style.boxShadow = '0 8px 28px rgba(60,141,188,0.55)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(60,141,188,0.45)';
          }}
        >
          <IconMessageCircle size={28} color="white" stroke={2} />
          {/* Pulse */}
          <Box style={{
            position: 'absolute', width: 60, height: 60, borderRadius: '50%',
            border: '2px solid #3c8dbc', animation: 'chatbot-pulse 2s infinite',
          }} />
          {/* Online dot */}
          <Box style={{
            position: 'absolute', top: 2, right: 2, width: 14, height: 14,
            borderRadius: '50%', backgroundColor: '#00a65a', border: '2.5px solid white',
          }} />
          {/* Unread badge */}
          <Box style={{
            position: 'absolute', top: -4, left: -4, width: 22, height: 22,
            borderRadius: '50%', backgroundColor: '#d9534f', display: 'flex',
            alignItems: 'center', justifyContent: 'center', border: '2px solid white',
          }}>
            <Text size={9} color="white" fw={700}>AI</Text>
          </Box>
        </Box>
      )}

      {/* ─── Full Sidebar ─── */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <Box
            onClick={() => setIsOpen(false)}
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 9998,
              transition: 'opacity 0.2s',
            }}
          />

          {/* Sidebar Panel */}
          <Box
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0,
              width: sidebarWidth, maxWidth: '100vw',
              backgroundColor: '#fff', zIndex: 9999,
              display: 'flex', flexDirection: 'column',
              boxShadow: '-4px 0 24px rgba(0,0,0,0.15)',
              transition: 'width 0.2s ease',
            }}
          >
            {/* ─── Header ─── */}
            <Box
              p="md"
              style={{
                background: 'linear-gradient(135deg, #3c8dbc 0%, #2874a6 100%)',
                flexShrink: 0,
              }}
            >
              <Group position="apart">
                <Group spacing="sm">
                  <Avatar size={40} radius="xl" color="white" variant="filled">
                    <IconBrain size={22} />
                  </Avatar>
                  <div>
                    <Text fw={800} size="md" color="white" style={{ letterSpacing: '-0.3px' }}>
                      ETLab AI
                    </Text>
                    <Group spacing={4}>
                      <Box style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#00ff88' }} />
                      <Text size="xs" color="white" opacity={0.85}>Ready to help</Text>
                    </Group>
                  </div>
                </Group>
                <Group spacing={4}>
                  {/* Language selector */}
                  <Menu shadow="md" width={180} position="bottom-end">
                    <Menu.Target>
                      <Tooltip label="Language">
                        <ActionIcon variant="subtle" color="white" size="lg">
                          🌐
                        </ActionIcon>
                      </Tooltip>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Label>Language</Menu.Label>
                      {getAvailableLanguages().map(lang => (
                        <Menu.Item
                          key={lang.code}
                          onClick={() => {
                            setSelectedLang(lang.code);
                            if (ttsSupported) {
                              // Voice would need to be updated for new lang
                            }
                          }}
                          leftSection={selectedLang === lang.code ? '✓' : ''}
                        >
                          {lang.nativeName} ({lang.name})
                        </Menu.Item>
                      ))}
                    </Menu.Dropdown>
                  </Menu>

                  {/* Analytics */}
                  <Tooltip label="AI Analytics">
                    <ActionIcon variant="subtle" color="white" size="lg" onClick={() => setShowAnalytics(true)}>
                      <IconChartBar size={18} />
                    </ActionIcon>
                  </Tooltip>

                  <Tooltip label="New conversation">
                    <ActionIcon variant="subtle" color="white" size="lg" onClick={startNewChat}>
                      <IconEraser size={18} />
                    </ActionIcon>
                  </Tooltip>
                  <Menu shadow="md" width={200} position="bottom-end">
                    <Menu.Target>
                      <Tooltip label="Export chat">
                        <ActionIcon variant="subtle" color="white" size="lg">
                          <IconDownload size={18} />
                        </ActionIcon>
                      </Tooltip>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Label>Export Conversation</Menu.Label>
                      <Menu.Item icon={<IconFile size={14} />} onClick={() => exportChat('text')}>
                        Save as Text (.txt)
                      </Menu.Item>
                      <Menu.Item icon={<IconFileText size={14} />} onClick={() => exportChat('html')}>
                        Save as HTML (.html)
                      </Menu.Item>
                      <Menu.Divider />
                      <Menu.Item icon={<IconClipboard size={14} />} onClick={copyAllMessages}>
                        Copy All Messages
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                  <ActionIcon variant="subtle" color="white" size="lg" onClick={() => setIsOpen(false)}>
                    <IconX size={20} />
                  </ActionIcon>
                </Group>
              </Group>
            </Box>

            {/* ─── Tabs: Chat / History / Settings ─── */}
            <Tabs value={activeTab} onChange={setActiveTab} variant="pills" radius="sm" p="xs" style={{ borderBottom: '1px solid #eee', flexShrink: 0 }}>
              <Tabs.List grow>
                <Tabs.Tab value="chat" leftSection={<IconMessageCircle size={14} />}>Chat</Tabs.Tab>
                <Tabs.Tab value="history" leftSection={<IconHistory size={14} />}>History</Tabs.Tab>
                <Tabs.Tab value="about" leftSection={<IconSparkles size={14} />}>About</Tabs.Tab>
              </Tabs.List>
            </Tabs>

            {/* ─── Chat Tab ─── */}
            {activeTab === 'chat' && (
              <>
                {/* Messages */}
                <ScrollArea
                  ref={scrollRef}
                  style={{ flex: 1, backgroundColor: '#f8f9fa' }}
                  py="sm"
                  type="auto"
                >
                  <Stack spacing={8}>
                    {messages.map((msg, i) => (
                      <MessageBubble key={i} msg={msg} user={user} role={role} ttsSupported={ttsSupported} isSpeaking={isSpeaking} speak={speak} stopSpeaking={stopSpeaking} />
                    ))}

                    {/* Typing indicator */}
                    {loading && (
                      <Group position="left" spacing="xs" align="flex-end" px="md" py={2}>
                        <Avatar size={32} radius="xl" color="blue" variant="filled">
                          <IconRobot size={16} />
                        </Avatar>
                        <Stack spacing={2}>
                          <Text size={10} color="dimmed" px={4}>ETLab AI</Text>
                          <Paper radius="lg" p="sm" px={14} style={{ backgroundColor: 'white', border: '1px solid #eee' }}>
                            <Group spacing={6}>
                              <Loader size="xs" color="blue" />
                              <Text size="xs" color="dimmed" fs="italic">Thinking...</Text>
                            </Group>
                          </Paper>
                        </Stack>
                      </Group>
                    )}
                  </Stack>
                </ScrollArea>

                {/* ─── Quick Actions Grid ─── */}
                {showQuickActions && messages.length <= 1 && (
                  <Box px="md" py="sm" style={{ backgroundColor: '#f8f9fa', borderTop: '1px solid #eee' }}>
                    <Text size="xs" fw={600} color="dimmed" mb={6} tt="uppercase">Quick Actions</Text>
                    <SimpleGrid cols={2} spacing={6}>
                      {quickActions.map((action, i) => {
                        const Icon = action.icon;
                        return (
                          <UnstyledButton
                            key={i}
                            onClick={() => sendMessage(action.query)}
                            style={{
                              padding: '8px 10px',
                              borderRadius: 6,
                              border: '1px solid #e9ecef',
                              backgroundColor: 'white',
                              transition: 'all 0.15s',
                              cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3c8dbc'; e.currentTarget.style.backgroundColor = '#f0f8ff'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e9ecef'; e.currentTarget.style.backgroundColor = 'white'; }}
                          >
                            <Group spacing="xs">
                              <ThemeIcon size={28} radius="sm" variant="light" color={action.color}>
                                <Icon size={14} />
                              </ThemeIcon>
                              <Text size="xs" fw={500}>{action.label}</Text>
                            </Group>
                          </UnstyledButton>
                        );
                      })}
                    </SimpleGrid>
                  </Box>
                )}

                {/* ─── Input Area ─── */}
                <Box p="md" style={{ backgroundColor: 'white', borderTop: '1px solid #eee', flexShrink: 0 }}>
                  {/* Voice recognition status */}
                  {isListening && (
                    <Paper p={6} px="md" mb={6} radius="md" style={{ backgroundColor: '#fff3cd', border: '1px solid #ffc107' }}>
                      <Group spacing="xs">
                        <Box style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#d9534f', animation: 'voice-pulse 1s infinite' }} />
                        <Text size="xs" color="yellow.8" fw={600}>Listening...</Text>
                        {interimTranscript && (
                          <Text size="xs" color="yellow.8" fs="italic">{interimTranscript}</Text>
                        )}
                      </Group>
                    </Paper>
                  )}
                  {voiceError && (
                    <Paper p={6} px="md" mb={6} radius="md" style={{ backgroundColor: '#f8d7da', border: '1px solid #f5c6cb' }}>
                      <Text size="xs" color="red.8">{voiceError}</Text>
                    </Paper>
                  )}
                  <Textarea
                    ref={inputRef}
                    placeholder={isListening ? 'Speak now...' : 'Ask me anything about KTU, courses, policies...'}
                    value={input}
                    onChange={(e) => setInput(e.currentTarget.value)}
                    onKeyDown={handleKeyDown}
                    disabled={loading}
                    minRows={2}
                    maxRows={6}
                    radius="md"
                    size="md"
                    autosize
                    styles={{
                      input: {
                        fontSize: 13,
                        backgroundColor: isListening ? '#fffbf0' : '#f8f9fa',
                        border: isListening ? '1.5px solid #ffc107' : '1.5px solid #e9ecef',
                        paddingRight: 48,
                        transition: 'all 0.2s',
                      },
                    }}
                  />
                  <Group position="apart" mt={6}>
                    <Group spacing={4}>
                      <Text size={10} color="dimmed">
                        <Kbd size={9}>Enter</Kbd> to send • <Kbd size={9}>Shift+Enter</Kbd> new line
                      </Text>
                      {voiceSupported && (
                        <Tooltip label={isListening ? 'Stop listening' : 'Voice input'}>
                          <ActionIcon
                            variant="subtle"
                            size="sm"
                            color={isListening ? 'red' : 'gray'}
                            onClick={toggleListening}
                          >
                            {isListening ? <IconMicrophoneOff size={14} /> : <IconMicrophone size={14} />}
                          </ActionIcon>
                        </Tooltip>
                      )}
                    </Group>
                    <ActionIcon
                      color="blue"
                      variant="filled"
                      radius="md"
                      size={36}
                      onClick={() => sendMessage()}
                      disabled={!input.trim() || loading}
                    >
                      <IconSend size={16} />
                    </ActionIcon>
                  </Group>
                  <Text size={9} color="dimmed" ta="center" mt={4}>
                    Powered by ETLab AI • Groq LLM • RAG Pipeline
                  </Text>
                </Box>
              </>
            )}

            {/* ─── History Tab ─── */}
            {activeTab === 'history' && (
              <ScrollArea style={{ flex: 1, backgroundColor: '#f8f9fa' }} p="md">
                <Stack spacing="md">
                  {/* Document Upload */}
                  <Paper p="md" radius="md" withBorder>
                    <Group spacing="xs" mb={8}>
                      <IconDownload size={16} color="#3c8dbc" />
                      <Text fw={700} size="sm">Upload Knowledge Base</Text>
                    </Group>
                    <Text size="xs" color="dimmed" mb={8}>
                      Add KTU PDFs, markdown, or text files to improve AI responses
                    </Text>
                    <Box
                      p="md"
                      radius="md"
                      style={{
                        border: '2px dashed #dee2e6',
                        backgroundColor: 'white',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                      onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = '#3c8dbc'; }}
                      onDragLeave={(e) => { e.currentTarget.style.borderColor = '#dee2e6'; }}
                      onDrop={async (e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = '#dee2e6';
                        const file = e.dataTransfer.files[0];
                        if (file) await handleFileUpload(file);
                      }}
                      onClick={() => document.getElementById('kb-file-input')?.click()}
                    >
                      <IconDownload size={24} color="#ccc" mb={4} />
                      <Text size="xs" color="dimmed">Drop file or click to upload</Text>
                      <Text size={9} color="dimmed">PDF, MD, TXT supported</Text>
                    </Box>
                    <input
                      id="kb-file-input"
                      type="file"
                      accept=".pdf,.md,.txt"
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) await handleFileUpload(file);
                      }}
                    />
                    {uploadStatus && (
                      <Text size="xs" color={uploadStatus.includes('Success') ? 'green' : 'red'} mt={8}>
                        {uploadStatus}
                      </Text>
                    )}
                  </Paper>

                  {/* Recent Conversations */}
                  <Text size="xs" fw={600} color="dimmed" tt="uppercase">Recent Conversations</Text>
                  {chatHistory.map((conv) => (
                    <Paper
                      key={conv.id}
                      p="sm"
                      radius="md"
                      withBorder
                      style={{ cursor: 'pointer', transition: 'all 0.15s' }}
                      onClick={() => loadConversation(conv)}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3c8dbc'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#dee2e6'; }}
                    >
                      <Group position="apart">
                        <Group spacing="sm">
                          <IconMessageCircle size={16} color="#3c8dbc" />
                          <div>
                            <Text fw={600} size="sm">{conv.title}</Text>
                            <Text size="xs" color="dimmed">{conv.lastMessage}</Text>
                          </div>
                        </Group>
                        <Text size={10} color="dimmed">{conv.time}</Text>
                      </Group>
                    </Paper>
                  ))}
                  {chatHistory.length === 0 && (
                    <Box ta="center" p="xl">
                      <Text color="dimmed">No conversation history yet</Text>
                    </Box>
                  )}
                </Stack>
              </ScrollArea>
            )}

            {/* ─── About Tab ─── */}
            {activeTab === 'about' && (
              <ScrollArea style={{ flex: 1, backgroundColor: '#f8f9fa' }} p="md">
                <Stack spacing="md">
                  {/* Capabilities */}
                  <Paper p="md" radius="md" withBorder>
                    <Group spacing="xs" mb={8}>
                      <IconSparkles size={16} color="#f39c12" />
                      <Text fw={700} size="sm">Capabilities</Text>
                    </Group>
                    <Stack spacing={6}>
                      {[
                        { text: 'Answer KTU policies, attendance rules, and grading', icon: '📋' },
                        { text: 'Explain course structures and academic calendar', icon: '📅' },
                        { text: 'Help with exam schedules and results', icon: '📊' },
                        { text: 'Guide through admission and registration', icon: '🎓' },
                        { text: 'Provide information about campus placements', icon: '💼' },
                        { text: 'Answer questions about fees and payments', icon: '💰' },
                      ].map((item, i) => (
                        <Group key={i} spacing="sm">
                          <Text size={14}>{item.icon}</Text>
                          <Text size="xs" color="dimmed">{item.text}</Text>
                        </Group>
                      ))}
                    </Stack>
                  </Paper>

                  {/* Tech Stack */}
                  <Paper p="md" radius="md" withBorder>
                    <Group spacing="xs" mb={8}>
                      <IconBrain size={16} color="#3c8dbc" />
                      <Text fw={700} size="sm">Technology</Text>
                    </Group>
                    <Stack spacing={4}>
                      {[
                        'LangGraph — Agentic AI pipeline',
                        'Groq LLaMA 3.1 — Fast inference',
                        'ChromaDB — Vector database for RAG',
                        'KTU Handbook — Knowledge base',
                        'FastAPI — Backend API',
                      ].map((item, i) => (
                        <Group key={i} spacing="xs">
                          <Box style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#3c8dbc' }} />
                          <Text size="xs" color="dimmed">{item}</Text>
                        </Group>
                      ))}
                    </Stack>
                  </Paper>

                  {/* Tips */}
                  <Paper p="md" radius="md" withBorder>
                    <Group spacing="xs" mb={8}>
                      <IconBulb size={16} color="#00a65a" />
                      <Text fw={700} size="sm">Tips</Text>
                    </Group>
                    <Stack spacing={4}>
                      {[
                        'Be specific with your questions for better answers',
                        'Mention your course code for course-specific queries',
                        'Ask about KTU regulations for policy questions',
                        'Use quick actions for common queries',
                      ].map((tip, i) => (
                        <Group key={i} spacing="xs">
                          <Text size={10} color="dimmed">💡</Text>
                          <Text size="xs" color="dimmed">{tip}</Text>
                        </Group>
                      ))}
                    </Stack>
                  </Paper>

                  {/* Version */}
                  <Box ta="center" py="md">
                    <Text size={10} color="dimmed">ETLab AI Assistant v1.0</Text>
                    <Text size={9} color="dimmed">Built with ❤️ for college students</Text>
                  </Box>
                </Stack>
              </ScrollArea>
            )}
          </Box>
        </>
      )}

      {/* ─── AI Analytics Dashboard ─── */}
      <AIAnalytics visible={showAnalytics} onClose={() => setShowAnalytics(false)} />

      {/* ─── CSS ─── */}
      <style>{`
        @keyframes chatbot-pulse {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes voice-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </>
  );
}
