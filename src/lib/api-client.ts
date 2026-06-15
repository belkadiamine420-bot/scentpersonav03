/**
 * 🔐 Secure API Client
 * 
 * This client makes requests to the backend API instead of directly to external services.
 * The backend handles all API keys and sensitive operations.
 * 
 * Usage:
 * const response = await apiClient.callGemini({ prompt: "..." });
 */

import { getAuth } from 'firebase/auth';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

interface GeminiRequest {
  prompt: string;
  temperature?: number;
  maxTokens?: number;
}

interface GeminiResponse {
  content: string;
  tokens: {
    promptTokens?: number;
    candidatesTokens?: number;
    totalTokens?: number;
  };
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Get Firebase ID Token for authenticated requests
 */
async function getAuthToken(): Promise<string | null> {
  try {
    const auth = getAuth();
    if (!auth.currentUser) {
      return null;
    }
    return await auth.currentUser.getIdToken();
  } catch (error) {
    console.error('Failed to get auth token:', error);
    return null;
  }
}

/**
 * Make authenticated API request
 */
async function makeRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    // Get Firebase token if available
    const token = await getAuthToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add authorization header if token exists
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        error: error.error || `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('API request failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Call Gemini API through secure backend
 * 
 * @param request - Gemini request parameters
 * @returns API response with generated content
 * 
 * Example:
 * const result = await apiClient.callGemini({
 *   prompt: "Write a poem about AI",
 *   temperature: 0.7,
 *   maxTokens: 1000
 * });
 * if (result.success) {
 *   console.log(result.data?.content);
 * }
 */
export async function callGemini(
  request: GeminiRequest
): Promise<ApiResponse<GeminiResponse>> {
  return makeRequest<GeminiResponse>('/api/gemini', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

/**
 * Verify Firebase token on backend
 */
export async function verifyToken(): Promise<ApiResponse<{ uid: string; email?: string }>> {
  return makeRequest('/api/auth/verify', {
    method: 'POST',
  });
}

/**
 * Get user data from backend
 */
export async function getUserData(): Promise<ApiResponse<{ uid: string; email?: string; displayName?: string }>> {
  return makeRequest('/api/auth/user', {
    method: 'GET',
  });
}

/**
 * Logout user (invalidate token on backend if needed)
 */
export async function logout(): Promise<ApiResponse> {
  return makeRequest('/api/auth/logout', {
    method: 'POST',
  });
}

/**
 * Example: Call any custom API endpoint
 */
export async function callCustomEndpoint<T = any>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'POST',
  body?: any
): Promise<ApiResponse<T>> {
  return makeRequest<T>(endpoint, {
    method,
    body: body ? JSON.stringify(body) : undefined,
  });
}

export default {
  callGemini,
  verifyToken,
  getUserData,
  logout,
  callCustomEndpoint,
};
