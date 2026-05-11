const REDACT_KEYS = new Set([
  'password',
  'token',
  'authorization',
  'access_token',
  'refresh_token',
  'secret',
]);

function redact(value) {
  if (value == null) return value;
  if (typeof value === 'string') {
    if (value.length <= 8) return '[REDACTED]';
    return `${value.slice(0, 4)}…[REDACTED]`;
  }
  return '[REDACTED]';
}

function redactObject(obj) {
  if (obj == null || typeof obj !== 'object' || Array.isArray(obj)) return obj;
  const out = { ...obj };
  for (const key of Object.keys(out)) {
    const lower = key.toLowerCase();
    if (REDACT_KEYS.has(lower) || lower.includes('password') || lower.includes('token')) {
      out[key] = redact(out[key]);
    }
  }
  return out;
}

function info(message, meta = {}) {
  const safe = redactObject(meta);
  console.log(JSON.stringify({ level: 'info', message, ...safe, ts: new Date().toISOString() }));
}

function warn(message, meta = {}) {
  const safe = redactObject(meta);
  console.warn(JSON.stringify({ level: 'warn', message, ...safe, ts: new Date().toISOString() }));
}

function error(message, meta = {}) {
  const safe = redactObject(meta);
  console.error(JSON.stringify({ level: 'error', message, ...safe, ts: new Date().toISOString() }));
}

module.exports = { info, warn, error, redactObject };
