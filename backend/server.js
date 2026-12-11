const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from backend/.env
dotenv.config();

const { isFirebaseAdminReady, firebaseInitError } = require('./config/firebaseAdmin');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Core Middleware
app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Calyra API is running',
    firebaseConnected: isFirebaseAdminReady,
    ...(firebaseInitError ? { firebaseError: firebaseInitError } : {}),
  });
});

// Protected Student CRUD Routes
app.use('/api/students', studentRoutes);

// Centralized Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Calyra backend server running on http://localhost:${PORT}`);
});
