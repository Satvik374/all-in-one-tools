/* ============================================================
   All-in-One Tools — optional backend
   Serves the static site AND proxies OpenRouter so the API key
   from .env stays secret. The other 18 tools work without this.

   Run:  npm install   then   npm start   (or: node server.js)
   Needs Node 18+ (uses global fetch).
   ============================================================ */
require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENROUTER_API_KEY || '';
const TEXT_MODEL = process.env.OPENROUTER_TEXT_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';
const VISION_MODEL = process.env.OPENROUTER_VISION_MODEL || 'meta-llama/llama-3.2-11b-vision-instruct:free';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

app.use(express.json({ limit: '20mb' }));

// Permissive CORS so the pages work whether served here or opened from file://
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

/* ---- Shared OpenRouter caller ---- */
async function callOpenRouter(model, messages, { temperature = 0.7, max_tokens = 1500, response_format } = {}) {
  if (!API_KEY) {
    const err = new Error('OPENROUTER_API_KEY is not set. Copy .env.example to .env and add your key.');
    err.status = 503;
    throw err;
  }
  const body = { model, messages, temperature, max_tokens };
  if (response_format) body.response_format = response_format;

  const r = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:' + PORT,
      'X-Title': 'All-in-One Tools',
    },
    body: JSON.stringify(body),
  });

  const text = await r.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!r.ok) {
    const msg = (data && data.error && (data.error.message || data.error)) || `OpenRouter error ${r.status}`;
    const err = new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    err.status = r.status === 401 ? 401 : 502;
    throw err;
  }
  const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!content) throw Object.assign(new Error('Model returned no content.'), { status: 502 });
  return content;
}

/* ---- Health: lets the UI know if a key is configured ---- */
app.get('/api/health', (req, res) => {
  res.json({ ok: true, keyConfigured: Boolean(API_KEY), textModel: TEXT_MODEL, visionModel: VISION_MODEL });
});

/* ---- AI Humanizer ---- */
app.post('/api/humanize', async (req, res) => {
  try {
    const text = (req.body && req.body.text || '').toString().trim();
    const tone = (req.body && req.body.tone || 'natural').toString();
    const strength = (req.body && req.body.strength || 'medium').toString();
    if (!text) return res.status(400).json({ error: 'No text provided.' });
    if (text.length > 12000) return res.status(400).json({ error: 'Text is too long (max ~12,000 characters).' });

    const system = `You are an expert human editor. Rewrite the user's text so it reads as if written by a thoughtful human, not an AI.
Rules:
- Preserve the original meaning, facts, language and approximate length.
- Remove robotic phrasing and obvious AI tells; vary sentence length and structure naturally.
- Use a ${tone} tone. Rewrite strength: ${strength} (light = subtle touch-ups, heavy = freely reword).
- Keep it clear and readable. Do not add new facts, disclaimers, headings, or commentary.
- Output ONLY the rewritten text, nothing else.`;

    const content = await callOpenRouter(TEXT_MODEL, [
      { role: 'system', content: system },
      { role: 'user', content: text },
    ], { temperature: strength === 'heavy' ? 0.95 : strength === 'light' ? 0.5 : 0.75, max_tokens: 2000 });

    res.json({ result: content.trim(), model: TEXT_MODEL });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
});

/* ---- AI Image Detector ---- */
app.post('/api/detect-image', async (req, res) => {
  try {
    const image = (req.body && req.body.image || '').toString();
    if (!image || !/^data:image\//.test(image)) return res.status(400).json({ error: 'Provide an image as a data URL.' });

    const prompt = `You are an AI-image forensics assistant. Examine the image for signs it was generated or heavily manipulated by AI (e.g. unnatural textures, distorted hands/teeth/text, impossible lighting or reflections, over-smooth skin, warped backgrounds, repeating patterns).
Respond with ONLY a compact JSON object, no markdown, in exactly this shape:
{"ai_probability": <integer 0-100>, "verdict": "<Likely AI-generated | Possibly AI-generated | Likely authentic | Uncertain>", "signals": ["short signal", "short signal"], "reasoning": "one or two sentences"}
ai_probability is your estimated likelihood the image is AI-generated.`;

    const content = await callOpenRouter(VISION_MODEL, [
      { role: 'user', content: [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: image } },
      ] },
    ], { temperature: 0.2, max_tokens: 600 });

    // Extract JSON from the model's reply (it may wrap it in prose/markdown)
    let parsed = null;
    const match = content.match(/\{[\s\S]*\}/);
    if (match) { try { parsed = JSON.parse(match[0]); } catch {} }
    if (!parsed) {
      return res.json({ raw: content, model: VISION_MODEL, note: 'Model did not return structured JSON.' });
    }
    let p = Number(parsed.ai_probability);
    if (!isFinite(p)) p = 50;
    p = Math.max(0, Math.min(100, Math.round(p)));
    res.json({
      ai_probability: p,
      verdict: parsed.verdict || (p >= 70 ? 'Likely AI-generated' : p >= 40 ? 'Possibly AI-generated' : 'Likely authentic'),
      signals: Array.isArray(parsed.signals) ? parsed.signals.slice(0, 6) : [],
      reasoning: parsed.reasoning || '',
      model: VISION_MODEL,
    });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
});

/* ---- Static site (must come after the API routes) ---- */
app.use(express.static(__dirname, { extensions: ['html'] }));

app.listen(PORT, () => {
  console.log(`\n  All-in-One Tools running →  http://localhost:${PORT}\n`);
  console.log(`  OpenRouter key: ${API_KEY ? 'configured (ok)' : 'NOT set - add it to .env for the AI tools'}`);
  console.log(`  Text model:   ${TEXT_MODEL}`);
  console.log(`  Vision model: ${VISION_MODEL}\n`);
});
