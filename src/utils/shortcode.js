import { getMapping } from '../services/storage';

const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function randomString(len=6) {
  let s = '';
  for (let i=0;i<len;i++){
    s += ALPHABET[Math.floor(Math.random()*ALPHABET.length)];
  }
  return s;
}

export function generateUniqueShortcode(attempts=10) {
  for (let i=0;i<attempts;i++){
    const code = randomString(6);
    if (!getMapping(code)) return code;
  }
  // fallback: timestamp
  return 's' + Date.now().toString(36).slice(-6);
}

export function isValidCustomShortcode(code) {
  if (!code) return false;
  // alphanumeric only and length 3..30
  return /^[A-Za-z0-9_-]{3,30}$/.test(code);
}