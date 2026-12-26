import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import type { RoomAckResponse } from '@rabbit-blitz/shared';
import { RoomManager } from './roomManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const CLIENT_DIST = path.resolve(__dirname, '../../client/dist');

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  pingInterval: 20_000,
  pingTimeout: 25_000,
});

const roomManager = new RoomManager(io);

app.get('/healthz', (_req, res) => {
  res.json({ ok: true, rooms: roomManager.roomCount() });
});

app.use(
  '/assets',
  express.static(path.join(CLIENT_DIST, 'assets'), {
    maxAge: '1d',
    immutable: false,
  }),
);
app.use(express.static(CLIENT_DIST));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/socket.io') || req.path === '/healthz') {
    next();
    return;
  }
  res.sendFile(path.join(CLIENT_DIST, 'index.html'));
});

io.on('connection', (socket) => {
  socket.on(
    'room:create',
    (
      payload: { name?: unknown; color?: unknown; token?: unknown; level?: unknown },
      ack?: (res: RoomAckResponse) => void,
    ) => {
      const res = roomManager.createRoom(socket, payload ?? {});
      if (typeof ack === 'function') ack(res);
    },
  );

  socket.on('room:level', (level: unknown, ack?: (res: RoomAckResponse) => void) => {
    const res = roomManager.updateLevel(socket, level);
    if (typeof ack === 'function') ack(res);
  });

  socket.on(
    'room:join',
    (
      payload: { roomId?: unknown; name?: unknown; color?: unknown; token?: unknown },
      ack?: (res: RoomAckResponse) => void,
    ) => {
      const res = roomManager.joinRoom(socket, payload ?? {});
      if (typeof ack === 'function') ack(res);
    },
  );

  socket.on('room:color', (color: unknown, ack?: (res: RoomAckResponse) => void) => {
    const res = roomManager.updateColor(socket, color);
    if (typeof ack === 'function') ack(res);
  });

  socket.on('room:ready', (ack?: (res: RoomAckResponse) => void) => {
    const res = roomManager.toggleReady(socket);
    if (typeof ack === 'function') ack(res);
  });

  socket.on('room:start', (ack?: (res: RoomAckResponse) => void) => {
    const res = roomManager.startMatch(socket);
    if (typeof ack === 'function') ack(res);
  });

  socket.on('round:pick', (item: unknown) => {
    roomManager.handlePick(socket, item);
  });

  socket.on('match:rematch', () => {
    roomManager.requestRematch(socket);
  });

  socket.on('room:to_lobby', () => {
    roomManager.returnToLobby(socket);
  });

  socket.on('room:emote', (emote: unknown) => {
    roomManager.sendEmote(socket, emote);
  });

  socket.on('room:chat', (text: unknown) => {
    roomManager.sendChat(socket, text);
  });

  socket.on('room:leave', () => {
    roomManager.leaveRoom(socket);
  });

  socket.on('disconnect', () => {
    roomManager.handleDisconnect(socket);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Rabbit Blitz 1v1 PvP server listening on port ${PORT}`);
});
