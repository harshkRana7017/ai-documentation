import axios from 'axios';

// Base API URL injected from env or falling back to the user's ngrok link
const rawBaseUrl = (import.meta as any).env?.VITE_API_BASE_URL || 'https://b178-2401-4900-1c60-9c98-7167-6e75-6f23-68af.ngrok-free.app/api';

/**
 * Strips '/ping' from the end of the base URL if present,
 * ensuring clean sub-route resolution (e.g., /repositories).
 */
export const getBaseApiUrl = (): string => {
  if (rawBaseUrl.endsWith('/ping')) {
    return rawBaseUrl.substring(0, rawBaseUrl.length - 5);
  }
  return rawBaseUrl;
};

// Configured Axios instance with the base URL
export const apiClient = axios.create({
  baseURL: getBaseApiUrl(),
  timeout: 120000, // Increased timeout to 120s for long-running generation tasks
  headers: {
    'Content-Type': 'application/json',
    // Bypass the ngrok browser-warning interstitial page (ERR_NGROK_6024).
    // Without this header, ngrok returns an HTML page instead of JSON.
    'ngrok-skip-browser-warning': 'true',
  },
});

// Belt-and-suspenders: interceptor ensures the header is present on
// every request even if headers are overridden by individual call sites.
apiClient.interceptors.request.use((config) => {
  config.headers.set('ngrok-skip-browser-warning', 'true');
  return config;
});

/**
 * Executes an API call using Axios. Logs the request and falls back to
 * mock data if the endpoint is not yet implemented or active, preventing
 * preview breakage while the developer sets up their backend.
 */
export async function safeApiCall<T>(
  requestFn: () => Promise<T>,
  fallback: T | (() => Promise<T>) | (() => T),
  contextMessage: string
): Promise<T> {
  try {
    console.log(`[API] Attempting call for: ${contextMessage}`);
    const response = await requestFn();
    return response;
  } catch (error) {
    console.warn(`[API] Call failed or not yet implemented for: ${contextMessage}. Falling back to mock state.`, error);
    if (typeof fallback === 'function') {
      return await (fallback as () => Promise<T> | T)();
    }
    return fallback;
  }
}
