import { logEvent } from './logger';

const STORAGE_KEY = 'urlshortener.items';


function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}
function writeAll(obj) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
}

export function saveMapping(shortcode, mapping) {
  const all = readAll();
  all[shortcode] = mapping;
  writeAll(all);
  logEvent({ type: 'mapping.create', shortcode, longUrl: mapping.longUrl });
}

export function getMapping(shortcode) {
  const all = readAll();
  return all[shortcode] || null;
}

export function allMappingsArray() {
  const all = readAll();
  return Object.keys(all).map(k => ({ shortcode: k, ...all[k] })).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function incrementClicks(shortcode) {
  const all = readAll();
  if (!all[shortcode]) return;
  all[shortcode].clicks = (all[shortcode].clicks || 0) + 1;
  writeAll(all);
  logEvent({ type: 'mapping.click', shortcode, clicks: all[shortcode].clicks });
}

export function deleteMapping(shortcode) {
  const all = readAll();
  delete all[shortcode];
  writeAll(all);
  logEvent({ type: 'mapping.delete', shortcode });
}