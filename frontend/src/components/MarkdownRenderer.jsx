import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Box, Text, Code, Anchor, Paper, Group, ActionIcon, Tooltip, Badge } from '@mantine/core';
import { IconCopy, IconCheck } from '@tabler/icons-react';

function CodeBlock({ node, inline, className: _className, children, ...props }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(_className || '');
  const language = match ? match[1] : '';
  const codeString = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (inline) {
    return (
      <Code
        style={{
          backgroundColor: '#f0f2f5',
          padding: '2px 6px',
          borderRadius: 4,
          fontSize: 12,
          fontFamily: 'Consolas, Monaco, monospace',
          color: '#d63384',
          border: '1px solid #e9ecef',
        }}
      >
        {children}
      </Code>
    );
  }

  return (
    <Box my={8} style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid #2d2d2d' }}>
      {/* Code header */}
      <Group
        px="sm"
        py={4}
        position="apart"
        style={{ backgroundColor: '#1e1e1e', borderBottom: '1px solid #333' }}
      >
        <Group spacing={4}>
          {language && (
            <Badge size="xs" variant="filled" color="gray" tt="uppercase" radius="sm">
              {language}
            </Badge>
          )}
          <Text size={10} color="dimmed">Code</Text>
        </Group>
        <Tooltip label={copied ? 'Copied!' : 'Copy code'}>
          <ActionIcon variant="subtle" size="xs" onClick={handleCopy} color={copied ? 'green' : 'gray'}>
            {copied ? <IconCheck size={12} /> : <IconCopy size={12} />}
          </ActionIcon>
        </Tooltip>
      </Group>
      <SyntaxHighlighter
        style={oneDark}
        language={language || 'text'}
        PreTag="div"
        customStyle={{
          margin: 0,
          borderRadius: 0,
          fontSize: 12,
          lineHeight: 1.5,
          padding: '12px 16px',
          backgroundColor: '#1e1e1e',
        }}
        showLineNumbers={codeString.split('\n').length > 3}
        lineNumberStyle={{ color: '#495670', fontSize: 10 }}
      >
        {codeString}
      </SyntaxHighlighter>
    </Box>
  );
}

export default function MarkdownRenderer({ content }) {
  if (!content) return null;

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code: CodeBlock,
        p: ({ children }) => (
          <Text size="sm" style={{ lineHeight: 1.7, marginBottom: 8, color: 'inherit' }}>
            {children}
          </Text>
        ),
        strong: ({ children }) => (
          <Text component="strong" fw={700} style={{ color: 'inherit' }}>{children}</Text>
        ),
        em: ({ children }) => (
          <Text component="em" fs="italic" style={{ color: 'inherit' }}>{children}</Text>
        ),
        ul: ({ children }) => (
          <Box component="ul" style={{ paddingLeft: 20, marginBottom: 8, marginTop: 4 }}>
            {children}
          </Box>
        ),
        ol: ({ children }) => (
          <Box component="ol" style={{ paddingLeft: 20, marginBottom: 8, marginTop: 4 }}>
            {children}
          </Box>
        ),
        li: ({ children }) => (
          <Box component="li" style={{ marginBottom: 4, lineHeight: 1.6 }}>
            <Text size="sm" style={{ color: 'inherit' }}>{children}</Text>
          </Box>
        ),
        h1: ({ children }) => (
          <Text fw={800} size="xl" mt="md" mb={4} style={{ color: 'inherit' }}>{children}</Text>
        ),
        h2: ({ children }) => (
          <Text fw={700} size="lg" mt="md" mb={4} style={{ color: 'inherit' }}>{children}</Text>
        ),
        h3: ({ children }) => (
          <Text fw={700} size="md" mt="sm" mb={4} style={{ color: 'inherit' }}>{children}</Text>
        ),
        h4: ({ children }) => (
          <Text fw={600} size="sm" mt="sm" mb={4} style={{ color: 'inherit' }}>{children}</Text>
        ),
        blockquote: ({ children }) => (
          <Box
            style={{
              borderLeft: '3px solid #3c8dbc',
              paddingLeft: 12,
              marginLeft: 0,
              backgroundColor: '#f0f8ff',
              padding: '8px 12px',
              borderRadius: '0 4px 4px 0',
              marginBottom: 8,
            }}
          >
            <Text size="sm" style={{ color: '#555', fontStyle: 'italic' }}>{children}</Text>
          </Box>
        ),
        a: ({ href, children }) => (
          <Anchor
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
            style={{ color: '#3c8dbc', textDecoration: 'underline' }}
          >
            {children}
          </Anchor>
        ),
        table: ({ children }) => (
          <Box style={{ overflowX: 'auto', marginBottom: 8 }}>
            <Box component="table" style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 12,
            }}>
              {children}
            </Box>
          </Box>
        ),
        thead: ({ children }) => (
          <Box component="thead">{children}</Box>
        ),
        tbody: ({ children }) => (
          <Box component="tbody">{children}</Box>
        ),
        tr: ({ children }) => (
          <Box component="tr" style={{ borderBottom: '1px solid #e9ecef' }}>{children}</Box>
        ),
        th: ({ children }) => (
          <Box component="th" style={{
            padding: '6px 10px',
            backgroundColor: '#f8f9fa',
            fontWeight: 700,
            textAlign: 'left',
            border: '1px solid #dee2e6',
            fontSize: 11,
          }}>{children}</Box>
        ),
        td: ({ children }) => (
          <Box component="td" style={{
            padding: '6px 10px',
            border: '1px solid #dee2e6',
            fontSize: 12,
          }}>{children}</Box>
        ),
        hr: () => (
          <Box my="md" style={{ borderTop: '1px solid #e9ecef' }} />
        ),
        pre: ({ children }) => (
          <Box mb={8}>{children}</Box>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
