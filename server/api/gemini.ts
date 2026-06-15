/**
 * 🔐 GEMINI API Handler - Backend Route
 * 
 * This endpoint securely calls the Gemini API using a backend-stored API key.
 * The API key is NEVER exposed to the client.
 * 
 * Security Benefits:
 * ✅ API Key never leaves the server
 * ✅ Rate limiting can be enforced server-side
 * ✅ Request validation happens before calling Gemini
 * ✅ Sensitive data stays on backend
 */

import type { Request, Response } from 'express';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent';

interface GeminiRequestBody {
  prompt: string;
  temperature?: number;
  maxTokens?: number;
}

interface GeminiResponse {
  success: boolean;
  data?: any;
  error?: string;
}

/**
 * POST /api/gemini
 * Securely process Gemini API requests from the client
 */
export async function handleGeminiRequest(
  req: Request,
  res: Response
): Promise<GeminiResponse> {
  try {
    // 1️⃣ Validate API Key exists
    if (!GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'API Key not configured on server'
      });
    }

    // 2️⃣ Validate request body
    const { prompt, temperature = 0.7, maxTokens = 2048 } = req.body as GeminiRequestBody;

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Invalid request: prompt is required and must be a string'
      });
    }

    if (prompt.length > 4096) {
      return res.status(400).json({
        success: false,
        error: 'Prompt too long (max 4096 characters)'
      });
    }

    // 3️⃣ Rate limiting (optional - implement based on your needs)
    // Example: Check user rate limit from database
    // const userRateLimit = await checkUserRateLimit(req.user?.id);
    // if (userRateLimit.exceeded) {
    //   return res.status(429).json({ error: 'Rate limit exceeded' });
    // }

    // 4️⃣ Call Gemini API with secure backend key
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY, // API Key only on backend
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      }),
    });

    // 5️⃣ Handle Gemini response
    if (!response.ok) {
      const error = await response.json();
      console.error('Gemini API Error:', error);
      return res.status(response.status).json({
        success: false,
        error: error.message || 'Gemini API error'
      });
    }

    const data = await response.json();

    // 6️⃣ Return sanitized response to client
    return res.json({
      success: true,
      data: {
        content: data.candidates?.[0]?.content?.parts?.[0]?.text || '',
        tokens: data.usageMetadata || {},
      }
    });

  } catch (error) {
    console.error('Gemini Handler Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}

export default handleGeminiRequest;
