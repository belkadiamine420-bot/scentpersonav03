/**
 * 🪝 Custom Hook: useGemini
 * 
 * Manages Gemini API calls and state securely
 * All API calls go through the backend, never direct to external services
 */

import { useState, useCallback } from 'react';
import apiClient from '@/lib/api-client';

interface GeminiState {
  loading: boolean;
  content: string;
  error: string | null;
  tokenUsage: {
    promptTokens?: number;
    candidatesTokens?: number;
    totalTokens?: number;
  };
}

interface UseGeminiOptions {
  onSuccess?: (content: string) => void;
  onError?: (error: string) => void;
}

export function useGemini(options: UseGeminiOptions = {}) {
  const [state, setState] = useState<GeminiState>({
    loading: false,
    content: '',
    error: null,
    tokenUsage: {},
  });

  /**
   * Call Gemini API through secure backend
   * 
   * @param prompt - The prompt to send to Gemini
   * @param temperature - Model temperature (0-2)
   * @param maxTokens - Maximum tokens to generate
   */
  const callGemini = useCallback(
    async (
      prompt: string,
      temperature: number = 0.7,
      maxTokens: number = 2048
    ) => {
      // Input validation
      if (!prompt.trim()) {
        const error = 'Prompt cannot be empty';
        setState((prev) => ({ ...prev, error }));
        options.onError?.(error);
        return;
      }

      if (prompt.length > 4096) {
        const error = 'Prompt too long (max 4096 characters)';
        setState((prev) => ({ ...prev, error }));
        options.onError?.(error);
        return;
      }

      setState((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }));

      try {
        // ✅ Call backend API (secure - API key never exposed)
        const response = await apiClient.callGemini({
          prompt,
          temperature,
          maxTokens,
        });

        if (!response.success) {
          throw new Error(response.error || 'Gemini API call failed');
        }

        const { content = '', tokens = {} } = response.data || {};

        setState((prev) => ({
          ...prev,
          loading: false,
          content,
          tokenUsage: tokens,
          error: null,
        }));

        options.onSuccess?.(content);

      } catch (error) {
        const errorMessage = error instanceof Error 
          ? error.message 
          : 'Failed to call Gemini API';

        console.error('Gemini Error:', error);

        setState((prev) => ({
          ...prev,
          loading: false,
          error: errorMessage,
        }));

        options.onError?.(errorMessage);
      }
    },
    [options]
  );

  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setState({
      loading: false,
      content: '',
      error: null,
      tokenUsage: {},
    });
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    callGemini,
    reset,
    clearError,
  };
}

export default useGemini;
