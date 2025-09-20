const LOG_KEY = 'urlshortener.logs';

export function logEvent(event) {
  try {
    const logs = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
    const timestamp = new Date().toISOString();
    const entry = { 
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, 
      timestamp, 
      ...event 
    };
    logs.unshift(entry);
    // keep most recent 200
    localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0, 200)));
    // notify listeners
    window.dispatchEvent(new CustomEvent('urlshortener:log', { detail: entry }));
    return entry;
  } catch (e) {
    // swallow errors (do not console.log)
    return null;
  }
}

export function readLogs(limit = 100) {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY) || '[]').slice(0, limit);
  } catch (e) {
    return [];
  }
}
