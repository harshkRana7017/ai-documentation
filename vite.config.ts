import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Load env to read VITE_API_BASE_URL for proxy target
  const env = loadEnv(mode, process.cwd(), '');

  // Derive the backend origin from VITE_API_BASE_URL
  // e.g. "https://b178-xxx.ngrok-free.app/api/ping" → "https://b178-xxx.ngrok-free.app"
  let backendOrigin = 'http://localhost:8080'; // default fallback
  const rawApiUrl = env.VITE_API_BASE_URL ?? '';
  if (rawApiUrl) {
    try {
      const parsed = new URL(rawApiUrl.replace('/ping', '').replace(/\/api\/?$/, ''));
      backendOrigin = parsed.origin;
    } catch {
      // keep default
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // Allow any host (ngrok, localtunnel, etc.) to access the dev server.
      // This prevents the "Blocked request" error when accessing via tunnel URLs.
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify — file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        // Proxy all /api/* requests to the backend ngrok server.
        // This also lets the OAuth flow work when the GitHub callback URL
        // is set to http://localhost:3000/api/github/callback — Vite will
        // forward the request to the backend, which should then redirect to "/".
        '/api': {
          target: backendOrigin,
          changeOrigin: true,
          secure: false,
          // Rewrite ngrok-specific headers so the backend doesn't block browser requests
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.setHeader('ngrok-skip-browser-warning', 'true');
            });
          },
        },
      },
    },
  };
});
