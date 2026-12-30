'use strict';
/* Request guard for the optional backend.
   The backend proxies a paid/free-quota OpenRouter key, so by default it
   must only be usable from this machine / this site:
   - bind loopback unless HOST is set explicitly (server.js)
   - CORS only for loopback origins and file:// pages (Origin: null),
     never '*', so any website a visitor opens cannot spend the key
   - per-client sliding-window rate limit on the AI endpoints
   - enum validation for tone/strength (they are interpolated into the
     system prompt, so free text there is prompt injection)
   - image data-URL mime + size validation before forwarding
   - static files limited to the site itself (no server.js/.env/package.json)
*/
const TONES = new Set(['natural', 'casual', 'formal', 'academic', 'simple', 'confident']);
const STRENGTHS = new Set(['light', 'medium', 'heavy']);
const IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const MAX_IMAGE_CHARS = 8 * 1024 * 1024; // ~6 MB binary, well under the 20mb JSON cap

function isLoopbackHost(hostname) {
  if (!hostname) return false;
  const h = String(hostname).toLowerCase().replace(/^\[|\]$/g, '');
  return h === 'localhost' || h === '::1' || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h);
}

/* Returns the Origin value to echo back, or null to send no CORS headers.
   No Origin header (same-origin / curl) needs no CORS. file:// pages send
   Origin: null and are a documented use, so they are allowed explicitly;
   set ALLOW_FILE_ORIGIN=false to turn that off. */
function corsOrigin(origin, { allowFileOrigin = true } = {}) {
  if (!origin) return null;
  if (origin === 'null') return allowFileOrigin ? 'null' : null;
  let u;
  try { u = new URL(origin); } catch { return null; }
  if ((u.protocol === 'http:' || u.protocol === 'https:') && isLoopbackHost(u.hostname)) return origin;
  return null;
}

/* Cross-site POSTs from a random website arrive with a non-loopback Origin
   (or Sec-Fetch-Site: cross-site). Refuse those on the AI endpoints even
   before CORS, so the key cannot be spent by drive-by pages. Requests with
   no Origin (curl, same-origin GETs) pass; the loopback bind is the wall. */
function isCrossSite(req) {
  const origin = req.headers && req.headers.origin;
  if (origin && origin !== 'null') {
    let u;
    try { u = new URL(origin); } catch { return true; }
    if (!isLoopbackHost(u.hostname)) return true;
  }
  const site = req.headers && req.headers['sec-fetch-site'];
  return site === 'cross-site';
}

function rateLimiter({ limit = 20, windowMs = 60_000, now = Date.now } = {}) {
  const hits = new Map();
  return function check(key) {
    const t = now();
    const arr = (hits.get(key) || []).filter((x) => t - x < windowMs);
    if (arr.length >= limit) {
      hits.set(key, arr);
      return { ok: false, retryAfterMs: windowMs - (t - arr[0]) };
    }
    arr.push(t);
    hits.set(key, arr);
    if (hits.size > 10000) hits.clear(); // bound memory under address churn
    return { ok: true };
  };
}

function validateHumanize(body) {
  const text = (body && body.text != null ? String(body.text) : '').trim();
  if (!text) return { error: 'No text provided.' };
  if (text.length > 12000) return { error: 'Text is too long (max ~12,000 characters).' };
  const tone = body && body.tone != null ? String(body.tone).toLowerCase() : 'natural';
  if (!TONES.has(tone)) return { error: `tone must be one of: ${[...TONES].join(', ')}.` };
  const strength = body && body.strength != null ? String(body.strength).toLowerCase() : 'medium';
  if (!STRENGTHS.has(strength)) return { error: 'strength must be light, medium, or heavy.' };
  return { text, tone, strength };
}

function validateImage(body) {
  const image = body && body.image != null ? String(body.image) : '';
  const m = /^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(image);
  if (!m || !IMAGE_MIMES.has(m[1].toLowerCase())) {
    return { error: 'Provide a PNG, JPEG, WebP, or GIF image as a base64 data URL.' };
  }
  if (image.length > MAX_IMAGE_CHARS) return { error: 'Image is too large (max ~6 MB).' };
  return { image };
}

/* Only the site itself is public: home page, tool pages, assets.
   Everything else in the folder (server.js, package.json, .env, lib/,
   tests/) must never be downloadable. */
function isPublicPath(p) {
  let decoded;
  try { decoded = decodeURIComponent(String(p || '/')); } catch { return false; }
  if (decoded.includes('\\') || decoded.split('/').includes('..')) return false;
  if (decoded === '/' || decoded === '/index.html') return true;
  if (/^\/tools\/[A-Za-z0-9_-]+\.html$/.test(decoded)) return true;
  if (/^\/assets\/[A-Za-z0-9_./-]+$/.test(decoded) && !decoded.includes('..')) return true;
  return false;
}

module.exports = { corsOrigin, isCrossSite, isLoopbackHost, rateLimiter, validateHumanize, validateImage, isPublicPath, TONES, STRENGTHS };
