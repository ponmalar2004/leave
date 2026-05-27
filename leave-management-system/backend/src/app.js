require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const pool = require('./config/db');

// ── Feature Routers ──
const authRoutes    = require('./features/auth/routes/authRoutes');
const userRoutes    = require('./features/user/routes/userRoutes');
const leaveRoutes   = require('./features/leave/routes/leaveRoutes');
const managerRoutes = require('./features/manager/routes/managerRoutes');
const profileRoutes = require('./features/profile/routes/profileRoutes');

const app = express();

// ── Middleware ──
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] }));
app.use(express.json({ limit: '10mb' }));

// ── Root Route ──
app.get('/', (req, res) => {
  res.send('Leave Management Backend Running');
});

// ── Mount Routes ──
app.use('/api/auth',     authRoutes);
app.use('/api/users',    userRoutes);
app.use('/api/leaves',   leaveRoutes);
app.use('/api/managers', managerRoutes);
app.use('/api/profile',  profileRoutes);

// ── DB Health Check on Startup ──
pool.connect((err, client, release) => {
  if (err) return console.error('CRITICAL: DB connection failed', err.stack);
  console.log('✅ Connected to leave_management_db successfully!');
  release();
});

// ── Start Server ──
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://127.0.0.1:${PORT}`);
});
