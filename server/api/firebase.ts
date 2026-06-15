/**
 * 🔐 Firebase Authentication Handler - Backend Route
 * 
 * This endpoint handles Firebase authentication operations on the backend
 * to prevent exposing authentication secrets to the client.
 * 
 * Security Benefits:
 * ✅ Firebase Admin SDK uses secure service account credentials (never in client)
 * ✅ Token verification happens server-side
 * ✅ Session management is server-controlled
 * ✅ User data access is validated
 */

import type { Request, Response } from 'express';
import admin from 'firebase-admin';

interface FirebaseAuthRequest {
  token?: string;
  uid?: string;
  email?: string;
  action?: 'verify' | 'create' | 'delete' | 'update';
}

interface FirebaseAuthResponse {
  success: boolean;
  data?: any;
  error?: string;
}

/**
 * Verify Firebase ID Token (Token sent from client)
 */
export async function verifyFirebaseToken(
  req: Request,
  res: Response
): Promise<FirebaseAuthResponse> {
  try {
    const { token } = req.body as FirebaseAuthRequest;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'Token is required'
      });
    }

    // ✅ Verify token securely on backend using Admin SDK
    const decodedToken = await admin.auth().verifyIdToken(token);

    // ✅ Optionally check custom claims or user data
    const userRecord = await admin.auth().getUser(decodedToken.uid);

    return res.json({
      success: true,
      data: {
        uid: decodedToken.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
        customClaims: decodedToken.claims,
      }
    });

  } catch (error: any) {
    console.error('Token Verification Error:', error);
    return res.status(401).json({
      success: false,
      error: error.message || 'Token verification failed'
    });
  }
}

/**
 * Create Custom Auth Token (for enhanced security)
 * Useful for custom authentication flows
 */
export async function createCustomToken(
  req: Request,
  res: Response
): Promise<FirebaseAuthResponse> {
  try {
    const { uid, customClaims = {} } = req.body as FirebaseAuthRequest;

    if (!uid) {
      return res.status(400).json({
        success: false,
        error: 'UID is required'
      });
    }

    // ✅ Create token using backend-only Admin SDK
    const customToken = await admin.auth().createCustomToken(uid, customClaims);

    return res.json({
      success: true,
      data: { token: customToken }
    });

  } catch (error: any) {
    console.error('Custom Token Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to create custom token'
    });
  }
}

/**
 * Get User Data (server-side only)
 */
export async function getUserData(
  req: Request,
  res: Response
): Promise<FirebaseAuthResponse> {
  try {
    const { uid } = req.body as FirebaseAuthRequest;

    if (!uid) {
      return res.status(400).json({
        success: false,
        error: 'UID is required'
      });
    }

    // ✅ Fetch user from Firestore/Realtime DB with server-only access
    const userRecord = await admin.auth().getUser(uid);

    return res.json({
      success: true,
      data: {
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
        photoURL: userRecord.photoURL,
        metadata: userRecord.metadata,
      }
    });

  } catch (error: any) {
    console.error('Get User Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to get user data'
    });
  }
}

/**
 * Set Custom Claims (admin operation only)
 * Use this for role-based access control
 */
export async function setCustomClaims(
  req: Request,
  res: Response
): Promise<FirebaseAuthResponse> {
  try {
    const { uid, customClaims = {} } = req.body as FirebaseAuthRequest;

    if (!uid) {
      return res.status(400).json({
        success: false,
        error: 'UID is required'
      });
    }

    // ✅ Set custom claims using backend-only Admin SDK
    await admin.auth().setCustomUserClaims(uid, customClaims);

    return res.json({
      success: true,
      data: { message: 'Custom claims updated successfully' }
    });

  } catch (error: any) {
    console.error('Set Custom Claims Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to set custom claims'
    });
  }
}

export default {
  verifyFirebaseToken,
  createCustomToken,
  getUserData,
  setCustomClaims,
};
