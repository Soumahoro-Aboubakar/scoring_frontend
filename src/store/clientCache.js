const CACHE_PREFIX = 'architect_api_cache:';
const DEFAULT_TTL = 5 * 60 * 1000;
const MAX_ITEMS = 120;

const now = () => Date.now();

const safeJson = (value) => {
  try {
    return JSON.stringify(value);
  } catch {
    return '';
  }
};

export const getApiCacheKey = ({ url, params, method = 'GET' }) => {
  const normalizedParams = params
    ? Object.keys(params)
        .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
        .sort()
        .reduce((acc, key) => ({ ...acc, [key]: params[key] }), {})
    : {};

  return `${CACHE_PREFIX}${method}:${url}:${safeJson(normalizedParams)}`;
};

export const readClientCache = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (!entry?.expiresAt || entry.expiresAt < now()) {
      localStorage.removeItem(key);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
};

export const writeClientCache = (key, data, ttl = DEFAULT_TTL) => {
  try {
    localStorage.setItem(key, JSON.stringify({ data, expiresAt: now() + ttl, savedAt: now() }));
    pruneClientCache();
  } catch {
    // Storage may be full or unavailable in private mode.
  }
};

export const clearClientApiCache = () => {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(CACHE_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore storage failures.
  }
};

const pruneClientCache = () => {
  const entries = Object.keys(localStorage)
    .filter((key) => key.startsWith(CACHE_PREFIX))
    .map((key) => {
      try {
        const item = JSON.parse(localStorage.getItem(key));
        return { key, savedAt: item.savedAt || 0, expiresAt: item.expiresAt || 0 };
      } catch {
        return { key, savedAt: 0, expiresAt: 0 };
      }
    });

  const expired = entries.filter((entry) => entry.expiresAt < now());
  expired.forEach((entry) => localStorage.removeItem(entry.key));

  const fresh = entries.filter((entry) => entry.expiresAt >= now()).sort((a, b) => a.savedAt - b.savedAt);
  fresh.slice(0, Math.max(0, fresh.length - MAX_ITEMS)).forEach((entry) => localStorage.removeItem(entry.key));
};
