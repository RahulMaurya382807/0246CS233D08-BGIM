export function isValidUrlCandidate(str) {
  if (!str || typeof str !== 'string') return false;
  try {
    // allow http/https only
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}