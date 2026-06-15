# 🔐 Security Guidelines - Scentpersona

## Overview

This document outlines the security architecture of the Scentpersona application and best practices for developers.

---

## 🚨 Critical Security Principles

### 1. **Never Expose API Keys to Clients**

❌ **BAD:**
```typescript
// ❌ DANGEROUS - API keys in client bundle!
const API_KEY = import.meta.env.GEMINI_API_KEY;
```

✅ **GOOD:**
```typescript
// ✅ SAFE - Call backend API instead
const response = await fetch('/api/gemini', {
  method: 'POST',
  body: JSON.stringify({ prompt: 'Hello' })
});
```

### 2. **Backend Handles All Secrets**

All sensitive operations are performed on the backend:
- Gemini API calls → handled by `/api/gemini`
- Firebase authentication → handled by `/api/auth/*`
- Database access → handled by backend only
- Third-party service integrations → all on backend

### 3. **Environment Variable Classification**

```
🔐 BACKEND ONLY (Server):
- GEMINI_API_KEY
- FIREBASE_SERVICE_ACCOUNT
- DATABASE_PASSWORD
- WEBHOOK_SECRETS

✅ CLIENT SAFE (can be exposed):
- VITE_PUBLIC_FIREBASE_PROJECT_ID
- VITE_PUBLIC_API_URL
- VITE_PUBLIC_APP_VERSION
```

**Rule:** Only prefix client-side env vars with `VITE_PUBLIC_`

### 4. **Authentication Flow**

```
Client                          Backend
  |                               |
  |--1. Sign up/Login----------->|
  |   (via Firebase SDK)          |
  |                               |
  |<--2. Get ID Token------------||
  |                               |
  |--3. Make API Call----------->|
  |   + Authorization: Bearer <token>
  |                               |
  |   4. Verify Token (Admin SDK) |
  |   5. Process request          |
  |   6. Return safe data         |
  |                               |
  |<--Return Result--------------||
```

---

## 📋 Implementation Checklist

### Client-Side (React/Vite)

- [x] Remove all API keys from environment variables
- [x] Use `apiClient` for all backend communication
- [x] Store Firebase config as public variables only
- [x] Handle auth tokens via Firebase SDK (automatic)
- [x] Send tokens in Authorization headers

### Backend (Express/Node.js)

- [x] Initialize Firebase Admin SDK with service account
- [x] Protect routes with `verifyFirebaseToken` middleware
- [x] Validate and sanitize all incoming requests
- [x] Never log sensitive data
- [x] Use HTTPS in production (enforce in middleware)

### Deployment

- [x] Set all secrets as environment variables (not in code)
- [x] Use cloud key management (GCP Secret Manager, AWS Secrets Manager)
- [x] Enable CORS only for your frontend domain
- [x] Add rate limiting to prevent API abuse
- [x] Monitor and log security events

---

## 🔒 Using the Secure API

### Example: Call Gemini API Safely

```typescript
import apiClient from '@/lib/api-client';

// Client code - SAFE: No API keys exposed
const response = await apiClient.callGemini({
  prompt: "Describe a fragrance profile",
  temperature: 0.7,
  maxTokens: 1000
});

if (response.success) {
  console.log(response.data?.content);
} else {
  console.error(response.error);
}
```

Backend handles the actual API key in `/api/gemini` route.

---

## 🚀 Getting Started with Backend

### 1. Install Dependencies

```bash
npm install express cors dotenv firebase-admin
```

### 2. Setup Environment Variables

```bash
# Copy template
cp .env.example .env.local

# Add your secrets to .env.local (DO NOT COMMIT)
GEMINI_API_KEY=sk-...
FIREBASE_PROJECT_ID=your-project
```

### 3. Start Backend Server

```bash
npm run server  # Starts on port 3001
```

### 4. Start Frontend (new terminal)

```bash
npm run dev  # Starts on port 3000
```

---

## 🛡️ Common Vulnerabilities & Prevention

### 1. **API Key Exposure**
- **Risk:** Keys visible in client code or network requests
- **Prevention:** Backend-only storage, HTTPS only
- **Check:** `npm run audit`

### 2. **Unauthorized Access**
- **Risk:** Anyone can call backend APIs
- **Prevention:** Firebase token verification on all protected routes
- **Check:** Test without Authorization header

### 3. **Rate Limiting Bypass**
- **Risk:** DOS attacks on expensive operations
- **Prevention:** Server-side rate limiting per user/IP
- **Check:** Monitor `/api` usage logs

### 4. **Cross-Site Scripting (XSS)**
- **Risk:** Malicious scripts in user input
- **Prevention:** Sanitize all user inputs, use React's built-in escaping
- **Check:** Use tools like `dompurify` for HTML content

### 5. **Cross-Site Request Forgery (CSRF)**
- **Risk:** Unauthorized requests from other sites
- **Prevention:** CORS headers, SameSite cookies
- **Check:** Ensure `credentials: 'include'` only sent to trusted origins

---

## 🔍 Security Testing Checklist

### Before Deployment

- [ ] No `.env` files committed to git
- [ ] `.gitignore` includes `*.env*` files
- [ ] No API keys in code comments
- [ ] All external API calls go through backend
- [ ] Firebase token verified on protected routes
- [ ] Rate limiting configured
- [ ] CORS restricted to frontend domain only
- [ ] HTTPS enforced (via middleware in production)
- [ ] Secrets stored in cloud key management
- [ ] Security headers added (X-Content-Type-Options, X-Frame-Options, etc.)

### Ongoing Monitoring

- [ ] Review access logs weekly
- [ ] Monitor failed authentication attempts
- [ ] Alert on suspicious API usage patterns
- [ ] Update dependencies regularly (`npm audit fix`)
- [ ] Rotate API keys quarterly
- [ ] Review IAM permissions quarterly

---

## 📚 Resources

- [Firebase Security Rules](https://firebase.google.com/docs/rules)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express.js Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Environment Variables Best Practices](https://12factor.net/config)

---

## 🆘 Report Security Issues

If you discover a security vulnerability:

1. **DO NOT** create a public GitHub issue
2. Email security details to: `security@scentpersona.dev`
3. Include: description, reproduction steps, and potential impact
4. We will respond within 48 hours

---

## ✅ Security Compliance

- [x] No hardcoded secrets
- [x] Backend API authentication
- [x] CORS configured
- [x] Input validation
- [x] Error handling (no sensitive data leaks)
- [x] Audit logging
- [x] Rate limiting ready

**Last Updated:** 2026-06-15
**Status:** ✅ Active Security Policy
