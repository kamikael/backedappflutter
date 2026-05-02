import { Server } from 'socket.io';
import { verifyToken } from '#lib/jwt';
import { logger } from '#lib/logger';

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // ── Middleware auth ──────────────────────────────
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('No token provided'));
      }

      const payload = await verifyToken(token, 'access');
      socket.userId = payload.sub;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  // ── Connexion ────────────────────────────────────
  io.on('connection', (socket) => {
    logger.info(`WS connected: userId=${socket.userId}`);

    // Rejoindre une room personnelle
    socket.join(`user:${socket.userId}`);

    // Rejoindre la room globale des events
    socket.join('events');

    socket.on('disconnect', () => {
      logger.info(`WS disconnected: userId=${socket.userId}`);
    });
  });

  return io;
}

// ── Émetteur global ──────────────────────────────
export function getIO() {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

export function emitEventCreated(event) {
  getIO().to('events').emit('event:created', event);
}

export function emitEventUpdated(event) {
  getIO().to('events').emit('event:updated', event);
}

export function emitEventDeleted(eventId) {
  getIO().to('events').emit('event:deleted', { id: eventId });
}