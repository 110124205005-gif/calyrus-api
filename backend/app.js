const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from backend/.env when running locally
dotenv.config();

const {
  isFirebaseAdminReady,
  firebaseInitError,
  verifyFirestoreConnection,
} = require('./config/firebaseAdmin');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const studentRoutes = require('./routes/studentRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const CORS_ORIGIN =
  process.env.CORS_ORIGIN || 'http://localhost:5173,https://calyrus-management.vercel.app';

// Core Middleware
app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

// Health Check Endpoint
app.get('/api/health', async (req, res) => {
  const firestoreStatus = await verifyFirestoreConnection();
  res.status(200).json({
    success: true,
    message: 'Calyra API is running',
    firebaseInitialized: isFirebaseAdminReady,
    firestoreConnected: firestoreStatus.connected,
    ...(firestoreStatus.error ? { firebaseError: firestoreStatus.error } : {}),
  });
});

// Protected REST API Routes
app.use('/api/students', studentRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Centralized Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
