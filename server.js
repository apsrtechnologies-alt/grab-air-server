const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

// Enable Socket.io with CORS allowed for all origins
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  maxHttpBufferSize: 1e8 // 100MB limit to handle image payloads
});

io.on('connection', (socket) => {
  console.log(`⚡ Device connected: ${socket.id}`);

  // Devices join a shared room ID (e.g., "777")
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`📱/💻 Device ${socket.id} joined room: ${roomId}`);
  });

  // Relay the "grab and throw" image payload to other devices in the room
  socket.on('grab-and-throw', (data) => {
    socket.to(data.roomId).emit('receive-payload', data);
    console.log(`🚀 Payload thrown to room: ${data.roomId}`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Device disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🟢 GrabAir Relay Server running on port ${PORT}`);
});