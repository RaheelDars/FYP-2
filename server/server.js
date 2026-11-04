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
const seedData = require('./seed');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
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

      // Auto-seed initial mentors if the database is empty
      try {
        const User = require('./models/User');
        const userCount = await User.countDocuments();
        if (userCount === 0) {
          console.log('🌱 Database is empty. Seeding initial mentor profiles...');
          await seedData();
        }
      } catch (seedErr) {
        console.error('⚠️ Seeding note:', seedErr.message);
      }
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

// Socket.io Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('send_message', async (data) => {
    console.log('📨 Message received on server:', data);
    try {
      // Save message to database
      const newMessage = new Message({
        room: data.room,
        sender: data.senderId,
        senderName: data.author,
        message: data.message,
        time: data.time
      });
      await newMessage.save();
      console.log('✅ Message saved to DB:', data.message.substring(0, 20) + '...');

      // Emit to others in room
      socket.to(data.room).emit('receive_message', data);
      console.log(`📤 Message emitted to room: ${data.room}`);
    } catch (err) {
      console.error('❌ Socket Message Error:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Routes Placeholder
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Import Routes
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
app.use('/api/debug', require('./routes/debug')); // Debug route for viewing info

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

startServer();
