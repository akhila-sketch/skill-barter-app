const socketIO = require('socket.io');

// Initialize Socket.io with the HTTP server
const initSocket = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Track connected users: userId -> socketId
  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Register user with their userId
    socket.on('register', (userId) => {
      connectedUsers.set(userId, socket.id);
      socket.userId = userId;
      console.log(`👤 User ${userId} registered with socket ${socket.id}`);
    });

    // Join a session-specific chat room
    socket.on('joinRoom', (sessionId) => {
      socket.join(`session_${sessionId}`);
      console.log(`📦 Socket ${socket.id} joined room: session_${sessionId}`);
    });

    // Leave a chat room
    socket.on('leaveRoom', (sessionId) => {
      socket.leave(`session_${sessionId}`);
      console.log(`📤 Socket ${socket.id} left room: session_${sessionId}`);
    });

    // Handle sending a message in a session room
    socket.on('sendMessage', (data) => {
      const { sessionId, message } = data;
      // Broadcast to all others in the session room
      socket.to(`session_${sessionId}`).emit('receiveMessage', message);
    });

    // Typing indicator
    socket.on('typing', (data) => {
      socket.to(`session_${data.sessionId}`).emit('userTyping', {
        userId: data.userId,
        username: data.username,
      });
    });

    socket.on('stopTyping', (data) => {
      socket.to(`session_${data.sessionId}`).emit('userStopTyping', {
        userId: data.userId,
      });
    });

    // On disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        connectedUsers.delete(socket.userId);
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = initSocket;
