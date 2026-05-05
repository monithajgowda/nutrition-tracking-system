require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');

connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// API Routes
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/appetite',    require('./routes/appetite'));
app.use('/api/restaurants', require('./routes/restaurants'));

// Health check
app.get('/api/health', (req, res) => res.json({
  status: 'OK',
  server: 'NutriSense AI',
  mongodb: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected',
  timestamp: new Date().toISOString(),
}));

// Serve frontend
app.use(express.static(path.join(__dirname, 'client')));
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api'))
    res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('\n🧠 NutriSense AI Server Running!');
  console.log(`🌐 Open: http://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
