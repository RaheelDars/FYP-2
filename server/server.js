require('dotenv').config();
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // Ignore if not supported in environment
}
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.set('io', io);
app.use(cors());
app.use(express.json());

// Database Connection
let isConnected = false;
let isConnecting = false;
let hasLoggedWarning = false;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    return true;
  }
  if (isConnecting) return false;
  isConnecting = true;

  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in environment variables.');
    }
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000
    });

    if (mongoose.connection.readyState === 1) {
      isConnected = true;
      console.log(`\n🎉 ✅ MongoDB Atlas Connected Successfully: ${mongoose.connection.host} | DB: ${mongoose.connection.name}`);
      return true;
    }
    return false;
  } catch (error) {
    if (!hasLoggedWarning) {
      hasLoggedWarning = true;
      console.error('\n❌ MongoDB Atlas Connection Error:', error.message);
      console.log('\n================================================================');
      console.log('⚠️  ATLAS IP WHITELIST REQUIRED:');
      console.log('   MongoDB Atlas is blocking the connection because your IP is not whitelisted.');
      console.log('   1. Go to https://cloud.mongodb.com');
      console.log('   2. Click "Network Access" under Security in the left sidebar');
      console.log('   3. Click "Add IP Address"');
      console.log('   4. Choose "Allow Access from Anywhere" (0.0.0.0/0) and click Confirm');
      console.log('================================================================');
      console.log('⏳ Waiting for IP to be whitelisted... Auto-retrying every 10 seconds.\n');
    }
    return false;
  } finally {
    isConnecting = false;
  }
};

const Meeting = require('./models/Meeting');
const canAccessRoom = require('./services/chatAccess');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

io.use(async (socket, next) => {
  try {
    const token = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    const user = await User.findById(token.user.id).select('name sessionVersion');
    if (!user || (token.user.version || 0) !== user.sessionVersion) return next(new Error('Please sign in again.'));
    socket.data.user = user;
    socket.data.exp = token.exp;
    next();
  } catch {
    next(new Error('Please sign in again.'));
  }
});

io.on('connection', socket => {
  const user = socket.data.user;
  socket.join('account:' + user.id);
  socket.on('join_room', async (room, respond) => {
    if (typeof respond !== 'function') return;
    try {
      if (!await canAccessRoom(room, user.id)) return respond(false);
      if (socket.data.room) socket.leave('chat:' + socket.data.room);
      socket.data.room = room;
      await socket.join('chat:' + room);
      respond(true);
    } catch {
      respond(false);
    }
  });

  socket.on('send_message', async (data, respond) => {
    if (typeof respond !== 'function') return;
    try {
      if (!data?.room || data.room !== socket.data.room || Date.now() >= socket.data.exp * 1000 ||
          typeof data.message !== 'string' || !data.message.trim() || data.message.length > 4000) {
        return respond(false);
      }
      let participants = [];
      if (/^[a-f0-9]{24}_[a-f0-9]{24}$/i.test(data.room)) {
        participants = data.room.split('_');
      } else if (/^[a-f0-9]{24}$/i.test(data.room)) {
        const meeting = await Meeting.findOne({ _id: data.room, $or: [{ learner: user.id }, { mentor: user.id }] });
        if (!meeting) return respond(false);
        participants = [String(meeting.learner), String(meeting.mentor)];
      }
      const message = await Message.create({
        unreadFor: participants.find(id => id !== user.id),
        room: data.room, sender: user.id, senderName: user.name, message: data.message.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      io.to('chat:' + data.room).emit('receive_message', message);
      for (const id of participants) {
        const accounts = io.sockets.adapter.rooms.get('account:' + id);
        for (const socketId of accounts || []) {
          const recipient = io.sockets.sockets.get(socketId);
          if (recipient && Date.now() < recipient.data.exp * 1000) {
            recipient.emit('inbox_changed', {
              room: data.room, sender: user.id, name: user.name, preview: message.message.slice(0, 100)
            });
          }
        }
      }
      respond(true);
    } catch {
      respond(false);
    }
  });
});

// Routes
app.get('/', (req, res) => {
  res.send('API is running...');
});

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const matchingRoutes = require('./routes/matching');
const sessionRoutes = require('./routes/session');
const gamificationRoutes = require('./routes/gamification');
const meetingsRoutes = require('./routes/meetings');

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/matching', matchingRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/meetings', meetingsRoutes);
app.use('/api/chat', require('./routes/chat'));

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  if (mongoose.connection.readyState !== 1) {
    const retryInterval = setInterval(async () => {
      const ok = await connectDB();
      if (ok) {
        clearInterval(retryInterval);
      }
    }, 10000);
  }

  server.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔗 API URL: http://localhost:${PORT}`);
    console.log(`========================================\n`);
  });
}

if (require.main === module) startServer();
module.exports = { server, io };
