import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextInput, PasswordInput, Button, Alert, Paper, Text, Title, Stack, Box, Anchor } from '@mantine/core';
import { setAuthToken, setCurrentUser, getAuthToken, getCurrentUser } from '../utils/auth';
import { IconEye, IconEyeOff } from '@tabler/icons-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = getAuthToken();
    const user = getCurrentUser();
    if (token && user) {
      if (user.role === 'FACULTY') navigate('/faculty/dashboard');
      else if (user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (user.role === 'PARENT') navigate('/parent/dashboard');
      else navigate('/student/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      setAuthToken(data.token);
      setCurrentUser(data.user);

      if (data.user.role === 'STUDENT') navigate('/student/dashboard');
      else if (data.user.role === 'FACULTY') navigate('/faculty/dashboard');
      else if (data.user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (data.user.role === 'PARENT') navigate('/parent/dashboard');
      else setError('This role is not yet supported.');
    } catch (err) {
      setError(err.message || 'Could not connect to authentication server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#f5f5f6',
      }}
    >
      {/* ─── College Banner Header (matching etlab exactly) ─── */}
      <Box
        style={{
          backgroundColor: '#f5f5f6',
          borderBottom: '1px solid #ddd',
          padding: '0',
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', padding: '20px 30px', gap: 30 }}>
          {/* College Logo */}
          <div style={{ flexShrink: 0 }}>
            <div style={{
              width: 180,
              height: 200,
              backgroundColor: '#fff',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #ddd',
              padding: 10,
            }}>
              <div style={{
                width: 160,
                height: 180,
                background: 'linear-gradient(135deg, #ffd700 0%, #ff8c00 30%, #228b22 60%, #000080 100%)',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: 40,
                fontWeight: 'bold',
              }}>
                🎓
              </div>
            </div>
          </div>

          {/* College Name */}
          <div style={{ flex: 1 }}>
            <h1 style={{
              margin: 0,
              fontFamily: 'Arial Black, Arial, sans-serif',
              fontSize: 42,
              fontWeight: 900,
              color: '#000',
              letterSpacing: '-1px',
              lineHeight: 1.1,
            }}>
              GOVERNMENT ENGINEERING{' '}
              <span style={{ color: '#8B0000' }}>COLLEGE</span>{' '}
              <span style={{ color: '#8B0000' }}>PALAKKAD</span>
            </h1>
            <p style={{
              margin: '8px 0 0 0',
              fontSize: 16,
              color: '#333',
              fontFamily: 'Arial, sans-serif',
            }}>
              Sreekrishnapuram, Mannampatta PO Palakkad, Kerala, India - 678633
            </p>
          </div>
        </div>
      </Box>

      {/* ─── Login Form ─── */}
      <Box
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '40px 20px',
        }}
      >
        <Paper
          shadow="sm"
          p={30}
          radius={0}
          style={{
            width: 420,
            backgroundColor: '#fff',
            border: '1px solid #ddd',
          }}
        >
          {error && (
            <Alert
              color="red"
              radius={0}
              mb="md"
              style={{ backgroundColor: '#f2dede', borderColor: '#ebccd1', color: '#a94442' }}
            >
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Stack spacing="lg">
              <TextInput
                label={
                  <span style={{ fontWeight: 'bold', fontSize: 14, color: '#333' }}>
                    USERNAME <span style={{ color: 'red' }}>*</span>
                  </span>
                }
                placeholder="e.g. 23B012"
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
                required
                radius={0}
                size="lg"
                styles={{
                  input: {
                    backgroundColor: '#fffbe6',
                    border: '1px solid #ccc',
                    fontSize: 16,
                    padding: '12px 14px',
                  },
                }}
              />
              <div style={{ position: 'relative' }}>
                <PasswordInput
                  label={
                    <span style={{ fontWeight: 'bold', fontSize: 14, color: '#333' }}>
                      PASSWORD <span style={{ color: 'red' }}>*</span>
                    </span>
                  }
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.currentTarget.value)}
                  required
                  radius={0}
                  size="lg"
                  styles={{
                    input: {
                      backgroundColor: '#fffbe6',
                      border: '1px solid #ccc',
                      fontSize: 16,
                      padding: '12px 14px',
                    },
                  }}
                />
              </div>
              <Button
                type="submit"
                fullWidth
                loading={loading}
                radius={0}
                size="lg"
                color="green"
                style={{
                  fontWeight: 700,
                  fontSize: 16,
                  height: 48,
                  marginTop: 8,
                  backgroundColor: '#5cb85c',
                }}

              >
                {loading ? 'Signing In...' : 'Login'}
              </Button>
            </Stack>
          </form>

          <Box ta="center" mt="md">
            <Anchor
              href="#"
              size="sm"
              color="blue"
              style={{ textDecoration: 'underline', color: '#337ab7' }}
              onClick={(e) => e.preventDefault()}
            >
              Forgot password?
            </Anchor>
          </Box>
        </Paper>
      </Box>

      {/* ─── Footer ─── */}
      <Box
        p="md"
        ta="center"
        style={{ borderTop: '1px solid #ddd', backgroundColor: '#f5f5f6' }}
      >
        <Text size="xs" color="dimmed">
          © 2026 Etuwa Concepts, All rights reserved.
        </Text>
      </Box>
    </Box>
  );
}
