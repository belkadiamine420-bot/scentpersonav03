/**
 * 🔐 Authentication Middleware
 * 
 * Middleware to verify Firebase tokens on protected routes
 * and attach user context to requests
 */

import type { Request, Response, NextFunction } from 'express';
import admin from 'firebase-admin';

interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    claims?: any;
  };
}

/**
 * Middleware to verify Firebase ID Token
 * Use this on routes that require authentication
 * 
 * Example:
 * app.post('/api/protected-route', verifyFirebaseToken, handler);
 */
export async function verifyFirebaseToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Missing or invalid Authorization header'
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // ✅ Verify token with Firebase Admin SDK
    const decodedToken = await admin.auth().verifyIdToken(token);

    // ✅ Attach user info to request
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      claims: decodedToken.claims,
    };

    next();

  } catch (error: any) {
    console.error('Auth Middleware Error:', error);
    res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid token'
    });
  }
}

/**
 * Middleware to check for admin privileges
 * Use after verifyFirebaseToken on admin routes
 * 
 * Example:
 * app.post('/api/admin-route', verifyFirebaseToken, requireAdmin, handler);
 */
export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user?.claims?.admin) {
    res.status(403).json({
      success: false,
      error: 'Forbidden: Admin privileges required'
    });
    return;
  }
  next();
}

/**
 * Middleware to check for specific roles
 * Use after verifyFirebaseToken on role-based routes
 * 
 * Example:
 * app.post('/api/role-route', verifyFirebaseToken, requireRole('editor'), handler);
 */
export function requireRole(requiredRole: string) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    const userRole = req.user?.claims?.role;
    if (userRole !== requiredRole) {
      res.status(403).json({
        success: false,
        error: `Forbidden: Required role '${requiredRole}'`
      });
      return;
    }
    next();
  };
}

/**
 * Error handler for authentication errors
 */
export function handleAuthError(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (err.code === 'auth/id-token-expired') {
    res.status(401).json({
      success: false,
      error: 'Token expired. Please re-authenticate.'
    });
  } else if (err.code === 'auth/invalid-id-token') {
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  } else {
    next(err);
  }
}

export default {
  verifyFirebaseToken,
  requireAdmin,
  requireRole,
  handleAuthError,
};
