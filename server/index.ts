/**
 * 🔐 Secure Backend Server
 * 
 * This Express server acts as a secure intermediary between the client
 * and external APIs (Gemini, Firebase, etc.)
 * 
 * All sensitive API keys are stored here, NOT in the client bundle.
 * 
 * Environment Setup:
 * 1. npm install express cors dotenv firebase-admin
 * 2. Create .env.local with your API keys (see .env.example)
 * 3. npm run server
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import admin from 'firebase-admin';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

import handleGeminiRequest from './api/gemini';
import firebaseHandlers from './api/firebase';
import { verifyFirebaseToken, requireAdmin } from './middleware/auth';

const app = express();
const PORT = process.env.PORT || 3001;

// ============================================
// Middleware Setup
// ============================================

// Enable CORS for client-server communication
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// ============================================
// Initialize Firebase Admin SDK
// ============================================

// Make sure you have your Firebase service account key
// Download from: Firebase Console → Project Settings → Service Accounts
if (!process.env.FIREBASE_PROJECT_ID) {
  console.warn('⚠️  FIREBASE_PROJECT_ID not set. Firebase features will be disabled.');
} else {
  try {
    admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID,
      // If using service account file:
      // credential: admin.credential.cert(require('./firebase-service-account.json'))
      // If using Application Default Credentials (recommended for deployment):
      credential: admin.credential.applicationDefault(),
    });
    console.log('✅ Firebase Admin SDK initialized');
  } catch (error) {
    console.error('❌ Firebase initialization failed:', error);
  }
}

// ============================================
// Health Check Route
// ============================================

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================
// Public Routes (No Authentication Required)
// ============================================

/**
 * POST /api/gemini
 * Call Gemini API from backend with secure API key
 * 
 * Request body:
 * {
 *   "prompt": "Your prompt here",
 *   "temperature": 0.7,
 *   "maxTokens": 2048
 * }
 */
app.post('/api/gemini', handleGeminiRequest);

// ============================================
// Protected Routes (Authentication Required)
// ============================================

/**
 * POST /api/auth/verify
 * Verify Firebase token sent from client
 */
app.post('/api/auth/verify', verifyFirebaseToken, (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      uid: (req as any).user?.uid,
      email: (req as any).user?.email,
    }
  });
});

/**
 * POST /api/auth/user
 * Get authenticated user data
 */
app.get('/api/auth/user', verifyFirebaseToken, firebaseHandlers.getUserData);

/**
 * POST /api/auth/logout
 * Handle logout operations
 */
app.post('/api/auth/logout', verifyFirebaseToken, (req: Request, res: Response) => {
  // Perform any server-side logout operations here
  res.json({
    success: true,
    data: { message: 'Logged out successfully' }
  });
});

// ============================================
// Admin Routes (Admin Privileges Required)
// ============================================

/**
 * POST /api/admin/set-claims
 * Set custom claims on users (admin only)
 * 
 * Request body:
 * {
 *   "uid": "user-id",
 *   "customClaims": { "admin": true, "role": "editor" }
 * }
 */
app.post(
  '/api/admin/set-claims',
  verifyFirebaseToken,
  requireAdmin,
  firebaseHandlers.setCustomClaims
);

// ============================================
// Error Handling
// ============================================

app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message
  });
});

// ============================================
// 404 Handler
// ============================================

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.path} not found`
  });
});

// ============================================
// Start Server
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  🔐 Secure API Server Started          ║
╠════════════════════════════════════════╣
║  Server: http://localhost:${PORT}              ║
║  Client: http://localhost:3000         ║
║  Environment: ${process.env.NODE_ENV}            ║
╚════════════════════════════════════════╝

Available Endpoints:
- GET    /health
- POST   /api/gemini (public)
- POST   /api/auth/verify (protected)
- GET    /api/auth/user (protected)
- POST   /api/auth/logout (protected)
- POST   /api/admin/set-claims (admin only)
  `);
});

export default app;
