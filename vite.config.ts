import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    server: {
        port: 3000,
        host: '0.0.0.0',
    },
    plugins: [react()],
    // ✅ API keys removed from client bundle - they should be called from backend only
    resolve: {
        alias: {
            '@': path.resolve(__dirname, '.'),
        }
    },
    build: {
        // Improve code splitting for better caching
        rollupOptions: {
            output: {
                manualChunks: {
                    'framer-motion': ['framer-motion'],
                    'firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
                    'pdf-export': ['html2canvas', 'jspdf'],
                    'google-genai': ['@google/genai']
                }
            }
        }
    }
});
