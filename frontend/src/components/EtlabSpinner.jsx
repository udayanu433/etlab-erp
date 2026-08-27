import { Box, Text, Stack, Group, Skeleton, Paper, SimpleGrid } from '@mantine/core';

/**
 * Etlab-style spinner overlay (matches etlab's ajax-loader.gif behavior)
 * Shows a semi-transparent blocker with centered spinner
 */
export function EtlabSpinnerOverlay({ visible = false, message = 'Loading...' }) {
  if (!visible) return null;

  return (
    <>
      <style>{`
        @keyframes etlab-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes etlab-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes etlab-fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
      {/* Blocker */}
      <Box
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.3)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'etlab-fadeIn 0.2s ease',
        }}
      >
        {/* Spinner */}
        <Box
          style={{
            backgroundColor: 'white',
            borderRadius: 6,
            padding: '20px 30px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            textAlign: 'center',
            minWidth: 120,
          }}
        >
          <Box
            style={{
              width: 40,
              height: 40,
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #3c8dbc',
              borderRadius: '50%',
              animation: 'etlab-spin 1s linear infinite',
              margin: '0 auto 10px',
            }}
          />
          <Text size="sm" color="dimmed" fw={500}>{message}</Text>
        </Box>
      </Box>
    </>
  );
}

/**
 * Etlab-style table loading skeleton
 */
export function EtlabTableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <Stack spacing={0}>
      {/* Header row */}
      <Box p="sm" style={{ backgroundColor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
        <Group position="apart">
          {Array.from({ length: cols }).map((_, i) => (
            <Skeleton key={i} height={12} width={Math.random() * 60 + 40} />
          ))}
        </Group>
      </Box>
      {/* Data rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <Box
          key={rowIdx}
          p="sm"
          style={{
            borderBottom: '1px solid #eee',
            backgroundColor: rowIdx % 2 === 0 ? '#fff' : '#f9f9f9',
          }}
        >
          <Group position="apart">
            {Array.from({ length: cols }).map((_, colIdx) => (
              <Skeleton
                key={colIdx}
                height={14}
                width={Math.random() * 80 + 30}
                style={{ animation: `etlab-pulse 1.5s ease-in-out ${colIdx * 0.1}s infinite` }}
              />
            ))}
          </Group>
        </Box>
      ))}
    </Stack>
  );
}

/**
 * Etlab-style dashboard loading skeleton
 */
export function EtlabDashboardSkeleton() {
  return (
    <Stack p="xl" spacing="lg">
      {/* Header skeleton */}
      <Skeleton height={50} radius={0} />
      
      {/* Notification skeleton */}
      <Skeleton height={40} radius={0} />
      
      {/* Info cards skeleton */}
      <SimpleGrid cols={4}>
        {[1, 2, 3, 4].map(i => (
          <Paper key={i} p="md" radius={0} withBorder>
            <Skeleton height={14} width={80} mb={6} />
            <Skeleton height={10} width={60} mb={4} />
            <Skeleton height={20} width={100} />
          </Paper>
        ))}
      </SimpleGrid>
      
      {/* Vision/Mission skeleton */}
      <SimpleGrid cols={2}>
        <Paper p="md" radius={0} withBorder>
          <Skeleton height={14} width={120} mb={8} />
          <Skeleton height={10} width="100%" mb={4} />
          <Skeleton height={10} width="80%" />
        </Paper>
        <Paper p="md" radius={0} withBorder>
          <Skeleton height={14} width={120} mb={8} />
          <Skeleton height={10} width="100%" mb={4} />
          <Skeleton height={10} width="90%" />
        </Paper>
      </SimpleGrid>
      
      {/* Dashboard grid skeleton */}
      <Paper withBorder radius={0}>
        <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
          <Skeleton height={14} width={150} style={{ opacity: 0.8 }} />
        </Box>
        <Box p="md">
          <SimpleGrid cols={7} spacing="xs">
            {Array.from({ length: 28 }).map((_, i) => (
              <Box key={i} style={{ textAlign: 'center', padding: '12px 4px' }}>
                <Skeleton
                  width={44}
                  height={44}
                  radius={4}
                  mb={6}
                  style={{ animation: `etlab-pulse 1.5s ease-in-out ${i * 0.05}s infinite` }}
                />
                <Skeleton height={8} width={50} mx="auto" />
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      </Paper>
      
      {/* Calendar + Notice skeleton */}
      <SimpleGrid cols={2}>
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
            <Skeleton height={14} width={100} style={{ opacity: 0.8 }} />
          </Box>
          <Box p="xs">
            <SimpleGrid cols={7} spacing={4}>
              {Array.from({ length: 35 }).map((_, i) => (
                <Skeleton key={i} width={28} height={28} radius="50%" />
              ))}
            </SimpleGrid>
          </Box>
        </Paper>
        <Paper withBorder radius={0}>
          <Box p="sm" style={{ backgroundColor: '#3c8dbc' }}>
            <Skeleton height={14} width={100} style={{ opacity: 0.8 }} />
          </Box>
          {Array.from({ length: 4 }).map((_, i) => (
            <Box key={i} p="sm" style={{ borderBottom: i < 3 ? '1px solid #eee' : 'none' }}>
              <Skeleton height={12} width={120} mb={4} />
              <Skeleton height={10} width="90%" mb={2} />
              <Skeleton height={8} width={60} />
            </Box>
          ))}
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}

/**
 * Etlab-style inline loading indicator (for buttons, etc.)
 */
export function EtlabInlineSpinner({ size = 16, color = '#3c8dbc' }) {
  return (
    <Box
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        border: `2px solid ${color}33`,
        borderTop: `2px solid ${color}`,
        borderRadius: '50%',
        animation: 'etlab-spin 0.8s linear infinite',
      }}
    />
  );
}

export default EtlabSpinnerOverlay;
