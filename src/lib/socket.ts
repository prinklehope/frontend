import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(`${SOCKET_URL}/queue`, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
  }
  return socket;
};

export const subscribeToHospital = (hospitalId: string) => {
  const s = getSocket();
  s.emit('queue:subscribe', { hospitalId });
};

export const unsubscribeFromHospital = (hospitalId: string) => {
  const s = getSocket();
  s.emit('queue:unsubscribe', { hospitalId });
};

export const onQueueUpdate = (callback: (data: any) => void) => {
  const s = getSocket();
  s.on('queue:update', callback);
  return () => {
    s.off('queue:update', callback);
  };
};

export const onPatientCalled = (callback: (data: any) => void) => {
  const s = getSocket();
  s.on('queue:called', callback);
  return () => {
    s.off('queue:called', callback);
  };
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
