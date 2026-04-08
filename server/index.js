import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));

const httpServer = createServer(app);
const ALLOWED_ORIGIN = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

const io = new Server(httpServer, {
  cors: {
    origin: ALLOWED_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

const ROOMS = ['General', 'Random', 'Tech'];
const MAX_MESSAGES = 50;

// roomName -> { messages: [], users: Map<socketId, username> }
const roomState = {};
for (const room of ROOMS) {
  roomState[room] = { messages: [], users: new Map() };
}

// socketId -> { username, currentRoom }
const socketMeta = new Map();

app.get('/rooms', (_req, res) => {
  res.json(ROOMS);
});

io.on('connection', (socket) => {
  console.log(`[connect] ${socket.id}`);

  // ── join room ──────────────────────────────────────────────────────────────
  socket.on('join_room', ({ username, room }) => {
    if (!ROOMS.includes(room)) return;

    const meta = socketMeta.get(socket.id);

    // Leave previous room if any
    if (meta?.currentRoom) {
      const prev = meta.currentRoom;
      socket.leave(prev);
      roomState[prev].users.delete(socket.id);
      io.to(prev).emit('room_users', usersInRoom(prev));
      io.to(prev).emit('user_left', { username: meta.username, room: prev });
    }

    // Join new room
    socketMeta.set(socket.id, { username, currentRoom: room });
    socket.join(room);
    roomState[room].users.set(socket.id, username);

    // Send message history to joining user
    socket.emit('message_history', roomState[room].messages);

    // Broadcast updated user list
    io.to(room).emit('room_users', usersInRoom(room));

    // Notify others
    socket.to(room).emit('user_joined', { username, room });

    console.log(`[join] ${username} -> ${room}`);
  });

  // ── send message ──────────────────────────────────────────────────────────
  socket.on('send_message', ({ room, text }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta || meta.currentRoom !== room) return;

    const message = {
      id: `${Date.now()}-${socket.id}`,
      username: meta.username,
      text,
      timestamp: new Date().toISOString(),
      room,
    };

    const state = roomState[room];
    state.messages.push(message);
    if (state.messages.length > MAX_MESSAGES) {
      state.messages.shift();
    }

    io.to(room).emit('new_message', message);
  });

  // ── typing indicator ──────────────────────────────────────────────────────
  socket.on('typing_start', ({ room }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    socket.to(room).emit('user_typing', { username: meta.username, room });
  });

  socket.on('typing_stop', ({ room }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    socket.to(room).emit('user_stopped_typing', { username: meta.username, room });
  });

  // ── disconnect ────────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const meta = socketMeta.get(socket.id);
    if (meta?.currentRoom) {
      const { username, currentRoom } = meta;
      roomState[currentRoom].users.delete(socket.id);
      io.to(currentRoom).emit('room_users', usersInRoom(currentRoom));
      io.to(currentRoom).emit('user_left', { username, room: currentRoom });
    }
    socketMeta.delete(socket.id);
    console.log(`[disconnect] ${socket.id}`);
  });
});

function usersInRoom(room) {
  return Array.from(roomState[room].users.values());
}

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
