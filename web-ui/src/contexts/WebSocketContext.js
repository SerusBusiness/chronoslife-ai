import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';

const WebSocketContext = createContext();

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

export const WebSocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');

  useEffect(() => {
    // Initialize WebSocket connection
    const newSocket = io(process.env.REACT_APP_WS_URL || 'ws://localhost:8080', {
      transports: ['websocket', 'polling'],
      timeout: 10000,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      setConnectionStatus('connected');
    });

    newSocket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      setIsConnected(false);
      setConnectionStatus('disconnected');
    });

    newSocket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      setIsConnected(false);
      setConnectionStatus('error');
    });

    newSocket.on('message', (data) => {
      console.log('WebSocket message received:', data);
      setLastMessage(data);
    });

    // AI-specific events
    newSocket.on('provider_status', (data) => {
      console.log('Provider status update:', data);
      setLastMessage({ type: 'provider_status', data });
    });

    newSocket.on('test_result', (data) => {
      console.log('Test result received:', data);
      setLastMessage({ type: 'test_result', data });
    });

    newSocket.on('usage_metrics', (data) => {
      console.log('Usage metrics received:', data);
      setLastMessage({ type: 'usage_metrics', data });
    });

    newSocket.on('security_alert', (data) => {
      console.log('Security alert received:', data);
      setLastMessage({ type: 'security_alert', data });
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const sendMessage = (type, data) => {
    if (socket && isConnected) {
      socket.emit(type, data);
    } else {
      console.warn('Cannot send message - WebSocket not connected');
    }
  };

  const testConnection = () => {
    sendMessage('test_connection', { timestamp: Date.now() });
  };

  const requestProviderStatus = () => {
    sendMessage('get_provider_status', {});
  };

  const requestUsageMetrics = () => {
    sendMessage('get_usage_metrics', {});
  };

  const value = {
    socket,
    isConnected,
    connectionStatus,
    lastMessage,
    sendMessage,
    testConnection,
    requestProviderStatus,
    requestUsageMetrics,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};