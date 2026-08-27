import { useState, useRef, useCallback, useEffect } from 'react';

// Use the page protocol so deployments served over HTTPS use WSS. Vite proxies
// this relative path to the local AI service during development.
const AI_WS_URL = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws/chat`;
const RECONNECT_DELAY = 3000;
const MAX_RECONNECT_ATTEMPTS = 5;

/**
 * Custom hook for WebSocket AI chat streaming.
 * Provides real-time token-by-token responses from the AI backend.
 */
export function useAISocket(options = {}) {
  const {
    onToken = null,
    onIntent = null,
    onDone = null,
    onError = null,
    onConnected = null,
    onDisconnected = null,
    autoConnect = false,
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeout = useRef(null);
  const clientId = useRef(`client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(`${AI_WS_URL}/${clientId.current}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;
        console.log('[AI WS] Connected');
        onConnected?.();
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case 'connected':
              console.log('[AI WS] Server:', data.message);
              break;

            case 'thinking':
              setIsStreaming(true);
              break;

            case 'token':
              onToken?.(data.token);
              break;

            case 'intent':
              onIntent?.(data);
              break;

            case 'done':
              setIsStreaming(false);
              onDone?.(data);
              break;

            case 'error':
              setError(data.error);
              setIsStreaming(false);
              onError?.(data.error);
              break;

            case 'pong':
              // Heartbeat response
              break;

            default:
              console.log('[AI WS] Unknown message type:', data.type);
          }
        } catch (e) {
          console.error('[AI WS] Parse error:', e);
        }
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        setIsStreaming(false);
        console.log('[AI WS] Disconnected:', event.code, event.reason);
        onDisconnected?.();

        // Auto-reconnect
        if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectTimeout.current = setTimeout(() => {
            reconnectAttempts.current++;
            console.log(`[AI WS] Reconnecting (attempt ${reconnectAttempts.current})...`);
            connect();
          }, RECONNECT_DELAY);
        }
      };

      ws.onerror = (event) => {
        console.error('[AI WS] Error:', event);
        setError('WebSocket connection error');
      };

    } catch (e) {
      console.error('[AI WS] Connection failed:', e);
      setError('Failed to connect to AI server');
    }
  }, [onToken, onIntent, onDone, onError, onConnected, onDisconnected]);

  const disconnect = useCallback(() => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }
    reconnectAttempts.current = MAX_RECONNECT_ATTEMPTS; // Prevent auto-reconnect
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsStreaming(false);
  }, []);

  const sendMessage = useCallback((message, sessionId = null, userRole = 'STUDENT') => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setError('Not connected to AI server');
      return false;
    }

    setIsStreaming(true);
    setError(null);

    wsRef.current.send(JSON.stringify({
      type: 'chat',
      message,
      session_id: sessionId,
      user_role: userRole,
    }));

    return true;
  }, []);

  const clearSession = useCallback((sessionId) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'clear',
        session_id: sessionId,
      }));
    }
  }, []);

  const ping = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'ping' }));
    }
  }, []);

  // Auto-connect if enabled
  useEffect(() => {
    if (autoConnect) {
      connect();
    }
    return () => disconnect();
  }, [autoConnect]);

  // Heartbeat to keep connection alive
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      ping();
    }, 30000); // Ping every 30 seconds

    return () => clearInterval(interval);
  }, [isConnected, ping]);

  return {
    isConnected,
    isStreaming,
    error,
    connect,
    disconnect,
    sendMessage,
    clearSession,
    ping,
  };
}
