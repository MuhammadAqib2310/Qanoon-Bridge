'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';

interface UseSocketOptions {
  token?: string;
  autoConnect?: boolean;
}

interface SocketState {
  connected: boolean;
  connecting: boolean;
  error: string | null;
}

export function useSocket({ token, autoConnect = true }: UseSocketOptions = {}) {
  const socketRef = useRef<Socket | null>(null);
  const [state, setState] = useState<SocketState>({
    connected: false,
    connecting: false,
    error: null,
  });

  const connect = useCallback(() => {
    if (!token || socketRef.current?.connected) return;

    setState((s) => ({ ...s, connecting: true, error: null }));

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      setState({ connected: true, connecting: false, error: null });
    });

    socket.on('disconnect', () => {
      setState((s) => ({ ...s, connected: false }));
    });

    socket.on('connect_error', (err) => {
      setState({ connected: false, connecting: false, error: err.message });
    });

    socketRef.current = socket;
  }, [token]);

  const disconnect = useCallback(() => {
    socketRef.current?.disconnect();
    socketRef.current = null;
    setState({ connected: false, connecting: false, error: null });
  }, []);

  useEffect(() => {
    if (autoConnect && token) connect();
    return () => { socketRef.current?.disconnect(); };
  }, [token, autoConnect, connect]);

  const on = useCallback((event: string, handler: (...args: unknown[]) => void) => {
    socketRef.current?.on(event, handler);
    return () => socketRef.current?.off(event, handler);
  }, []);

  const emit = useCallback((event: string, data?: unknown) => {
    socketRef.current?.emit(event, data);
  }, []);

  const subscribeToCase = useCallback((caseId: string) => {
    socketRef.current?.emit('case:subscribe', caseId);
  }, []);

  const unsubscribeFromCase = useCallback((caseId: string) => {
    socketRef.current?.emit('case:unsubscribe', caseId);
  }, []);

  return {
    socket: socketRef.current,
    ...state,
    connect,
    disconnect,
    on,
    emit,
    subscribeToCase,
    unsubscribeFromCase,
  };
}

/**
 * Hook for real-time case updates
 */
export function useCaseUpdates(caseId: string | null, token?: string) {
  const { on, subscribeToCase, unsubscribeFromCase, connected } = useSocket({ token });
  const [lastUpdate, setLastUpdate] = useState<{ event: string; data: unknown } | null>(null);

  useEffect(() => {
    if (!caseId || !connected) return;

    subscribeToCase(caseId);

    const cleanup1 = on('case:updated', (data) => setLastUpdate({ event: 'case:updated', data }));
    const cleanup2 = on('case:comment', (data) => setLastUpdate({ event: 'case:comment', data }));
    const cleanup3 = on('case:assigned', (data) => setLastUpdate({ event: 'case:assigned', data }));

    return () => {
      unsubscribeFromCase(caseId);
      cleanup1?.();
      cleanup2?.();
      cleanup3?.();
    };
  }, [caseId, connected, on, subscribeToCase, unsubscribeFromCase]);

  return { lastUpdate, connected };
}

/**
 * Hook for real-time notifications
 */
export function useRealtimeNotifications(token?: string) {
  const { on, connected } = useSocket({ token });
  const [notifications, setNotifications] = useState<unknown[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!connected) return;

    const cleanup = on('notification:new', (data) => {
      setNotifications((prev) => [data, ...prev]);
      setUnreadCount((c) => c + 1);
    });

    return cleanup;
  }, [connected, on]);

  const markRead = useCallback(() => setUnreadCount(0), []);

  return { notifications, unreadCount, markRead, connected };
}
