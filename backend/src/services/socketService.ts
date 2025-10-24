import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';

interface User {
  id: string;
  email: string;
  role: string;
}

interface SessionParticipant {
  socketId: string;
  userId: string;
  userName: string;
}

const sessions = new Map<string, Set<SessionParticipant>>();

export const initializeSocket = (httpServer: HttpServer) => {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: process.env.SOCKET_CORS_ORIGIN || 'http://localhost:3000',
      credentials: true,
    },
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as User;
      socket.data.user = decoded;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.data.user.email);

    // Join session
    socket.on('join_session', ({ sessionId }) => {
      socket.join(sessionId);

      const participant: SessionParticipant = {
        socketId: socket.id,
        userId: socket.data.user.id,
        userName: socket.data.user.email,
      };

      if (!sessions.has(sessionId)) {
        sessions.set(sessionId, new Set());
      }
      sessions.get(sessionId)!.add(participant);

      // Notify others
      socket.to(sessionId).emit('user_joined', {
        userId: participant.userId,
        userName: participant.userName,
      });

      // Send current participants
      const participants = Array.from(sessions.get(sessionId) || []);
      socket.emit('session_participants', participants);

      console.log(`User ${participant.userName} joined session ${sessionId}`);
    });

    // Leave session
    socket.on('leave_session', ({ sessionId }) => {
      socket.leave(sessionId);

      const sessionParticipants = sessions.get(sessionId);
      if (sessionParticipants) {
        const participant = Array.from(sessionParticipants).find(
          (p) => p.socketId === socket.id
        );
        if (participant) {
          sessionParticipants.delete(participant);
          socket.to(sessionId).emit('user_left', {
            userId: participant.userId,
            userName: participant.userName,
          });
        }
      }
    });

    // Create markup
    socket.on('markup_create', ({ sessionId, markup }) => {
      socket.to(sessionId).emit('markup_created', {
        ...markup,
        createdBy: socket.data.user.id,
        createdAt: new Date().toISOString(),
      });
    });

    // Update markup
    socket.on('markup_update', ({ sessionId, markupId, changes }) => {
      socket.to(sessionId).emit('markup_updated', {
        markupId,
        changes,
        updatedBy: socket.data.user.id,
      });
    });

    // Delete markup
    socket.on('markup_delete', ({ sessionId, markupId }) => {
      socket.to(sessionId).emit('markup_deleted', {
        markupId,
        deletedBy: socket.data.user.id,
      });
    });

    // Create comment
    socket.on('comment_create', ({ sessionId, comment }) => {
      socket.to(sessionId).emit('comment_created', {
        ...comment,
        createdBy: socket.data.user.id,
        createdAt: new Date().toISOString(),
      });
    });

    // Cursor position update
    socket.on('cursor_update', ({ sessionId, position }) => {
      socket.to(sessionId).emit('cursor_moved', {
        userId: socket.data.user.id,
        position,
      });
    });

    // Measurement create
    socket.on('measurement_create', ({ sessionId, measurement }) => {
      socket.to(sessionId).emit('measurement_created', {
        ...measurement,
        createdBy: socket.data.user.id,
        createdAt: new Date().toISOString(),
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log('❌ Client disconnected:', socket.data.user.email);

      // Remove from all sessions
      sessions.forEach((participants, sessionId) => {
        const participant = Array.from(participants).find(
          (p) => p.socketId === socket.id
        );
        if (participant) {
          participants.delete(participant);
          io.to(sessionId).emit('user_left', {
            userId: participant.userId,
            userName: participant.userName,
          });
        }
      });
    });
  });

  console.log('✅ Socket.IO initialized');
  return io;
};
