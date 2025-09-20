import { logEvent } from './logger';

export function installLoggingMiddleware() {
  if (!window.fetch) return;
  if (window.__urlshortener_fetch_wrapped) return;
  const originalFetch = window.fetch.bind(window);

  window.fetch = async function(input, init) {
    const start = Date.now();
    const requestUrl = (typeof input === 'string') ? input : (input?.url || 'unknown');
    logEvent({ type: 'fetch.request', url: requestUrl, method: (init?.method || 'GET') });

    try {
      const response = await originalFetch(input, init);
      const duration = Date.now() - start;
      logEvent({ type: 'fetch.response', url: requestUrl, status: response.status, duration });
      return response;
    } catch (err) {
      logEvent({ type: 'fetch.error', url: requestUrl, message: (err?.message || 'unknown') });
      throw err;
    }
  };

  window.__urlshortener_fetch_wrapped = true;
}