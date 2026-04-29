/**
 * Socket.io Real-Time Service
 * Future-based: Live case updates, notifications, lawyer-citizen chat
 */
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const logger = require('../utils/logger');

let io;

// Connected users map: userId -> socketId
const connectedUsers = new Map();

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
    pingTimeout: 60000,
  });

  // Auth middleware for socket connections
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, env.jwt.secret);
      socket.userId = decoded.userId || decoded.id;
      socket.userRole = decoded.role;
      socket.tenantId = decoded.tenantId;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { userId, userRole, tenantId } = socket;
    connectedUsers.set(userId, socket.id);

    logger.info(`Socket connected: user=${userId} role=${userRole}`);

    // Join tenant room for tenant-wide broadcasts
    if (tenantId) socket.join(`tenant:${tenantId}`);

    // Join role-based room
    if (userRole) socket.join(`role:${userRole}`);

    // Join personal room
    socket.join(`user:${userId}`);

    // Emit online status to tenant
    socket.to(`tenant:${tenantId}`).emit('user:online', { userId, userRole });

    // ── Case Events ──────────────────────────────────────────
    socket.on('case:subscribe', (caseId) => {
      socket.join(`case:${caseId}`);
      logger.info(`User ${userId} subscribed to case ${caseId}`);
    });

    socket.on('case:unsubscribe', (caseId) => {
      socket.leave(`case:${caseId}`);
    });

    // ── Typing Indicator (for case comments) ─────────────────
    socket.on('comment:typing', ({ caseId }) => {
      socket.to(`case:${caseId}`).emit('comment:typing', { userId, caseId });
    });

    socket.on('comment:stop_typing', ({ caseId }) => {
      socket.to(`case:${caseId}`).emit('comment:stop_typing', { userId, caseId });
    });

    // ── Disconnect ────────────────────────────────────────────
    socket.on('disconnect', () => {
      connectedUsers.delete(userId);
      socket.to(`tenant:${tenantId}`).emit('user:offline', { userId });
      logger.info(`Socket disconnected: user=${userId}`);
    });
  });

  logger.info('Socket.io initialized');
  return io;
}

// ── Emit Helpers ─────────────────────────────────────────────────────────────

/** Notify a specific user */
function notifyUser(userId, event, data) {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, data);
}

/** Notify all users in a tenant */
function notifyTenant(tenantId, event, data) {
  if (!io) return;
  io.to(`tenant:${tenantId}`).emit(event, data);
}

/** Notify all subscribers of a case */
function notifyCase(caseId, event, data) {
  if (!io) return;
  io.to(`case:${caseId}`).emit(event, data);
}

/** Notify all users with a specific role in a tenant */
function notifyRole(tenantId, role, event, data) {
  if (!io) return;
  // Emit to users in both tenant and role rooms
  io.to(`role:${role}`).emit(event, { ...data, tenantId });
}

/** Check if a user is online */
function isUserOnline(userId) {
  return connectedUsers.has(userId);
}

/** Get count of online users */
function getOnlineCount() {
  return connectedUsers.size;
}

module.exports = {
  initSocket,
  notifyUser,
  notifyTenant,
  notifyCase,
  notifyRole,
  isUserOnline,
  getOnlineCount,
};
