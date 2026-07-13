/**
 * translate_reviews.js — translates Judge.me review title/body fields to French
 * using DeepSeek (OpenAI-compatible Chat Completions API).
 *
 * Reads reviews-all.json and reviews-ultra.json, translates `title` and `body`
 * for any review missing `title_fr` / `body_fr`, and writes the augmented JSON
 * back in place. Idempotent: re-runs only translate new entries.
 *
 * Sends reviews in batches of BATCH_SIZE inside one user message and instructs
 * the model to return a JSON object with a "translations" array of the same
 * length, using DeepSeek's JSON mode for reliable structure.
 *
 * Env:
 *   DEEPSEEK_API_KEY   required
 *   DEEPSEEK_MODEL     optional, default "deepseek-chat"
 *   DEEPSEEK_BASE_URL  optional, default "https://api.deepseek.com"
 *
 * Run:
 *   node translate_reviews.js
 *   node translate_reviews.js --file reviews-ultra.json
 *   node translate_reviews.js --dry
 */
const fs = require('fs');
const path = require('path');

const SRC_DIR = __dirname;
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
const BATCH_SIZE = 15;
const MAX_TOKENS = 4096;
const TARGET_FILES = [
  'reviews-all.json',
  'reviews-ultra.json',
];

const SYSTEM_PROMPT = `You translate English customer reviews of a wearable exoskeleton product (Hypershell) into natural, conversational French (France).

Rules:
- Preserve the reviewer's tone and meaning. Keep enthusiasm, doubt, criticism, humor intact.
- Do NOT translate proper nouns: "Hypershell", model names ("X Pro", "X Ultra", "X Carbon", "X Go"), brand/place names, or person names.
- Keep numbers, units, and measurements as-is.
- Use natural French punctuation.
- Do NOT add commentary, headers, or explanations. Output only the translation.
- If the input title or body is empty, return "" for that field.

Output a JSON object with a single key "translations" whose value is an array of objects in the SAME order as the input, each shaped:
  { "id": "<input id>", "title_fr": "<french title>", "body_fr": "<french body>" }
The array length MUST equal the input length.`;

function parseArgs() {
  const args = { file: null, dry: false };
  for (let i = 0; i < process.argv.length; i++) {
    const a = process.argv[i];
    if (a === '--dry') args.dry = true;
    else if (a.startsWith('--file=')) args.file = a.slice(7);
    else if (a === '--file') args.file = process.argv[i + 1];
  }
  return args;
}

function loadJson(name) {
  return JSON.parse(fs.readFileSync(path.join(SRC_DIR, name), 'utf8'));
}

function saveJson(name, data) {
  fs.writeFileSync(path.join(SRC_DIR, name), JSON.stringify(data, null, 2));
}

function needsTranslation(r) {
  const hasTitle = (r.title || '').trim().length > 0;
  const hasBody = (r.body || '').trim().length > 0;
  if (!hasTitle && !hasBody) return false;
  const titleDone = !hasTitle || typeof r.title_fr === 'string';
  const bodyDone = !hasBody || typeof r.body_fr === 'string';
  return !(titleDone && bodyDone);
}

function buildBatchPrompt(batch) {
  const payload = batch.map(r => ({
    id: r.id,
    title: r.title || '',
    body: r.body || '',
  }));
  return `Translate the title and body of each of these ${batch.length} reviews into French. Return ONLY the JSON object described in the system prompt.

Input:
${JSON.stringify(payload, null, 2)}`;
}

function extractTranslations(content) {
  let obj;
  try {
    obj = JSON.parse(content);
  } catch (e) {
    const start = content.indexOf('{');
    const end = content.lastIndexOf('}');
    if (start === -1 || end === -1) throw new Error('No JSON object found in response');
    obj = JSON.parse(content.slice(start, end + 1));
  }
  if (Array.isArray(obj)) return obj;
  if (Array.isArray(obj.translations)) return obj.translations;
  for (const v of Object.values(obj)) {
    if (Array.isArray(v)) return v;
  }
  throw new Error('Response object did not contain a translations array');
}

async function callDeepseek(apiKey, batch) {
  const body = {
    model: MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildBatchPrompt(batch) },
    ],
    response_format: { type: 'json_object' },
    max_tokens: MAX_TOKENS,
    temperature: 0.3,
  };
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`HTTP ${res.status}: ${errText.slice(0, 400)}`);
  }
  const data = await res.json();
  const choice = data.choices && data.choices[0];
  if (!choice) throw new Error('No choices in response');
  return {
    content: choice.message && choice.message.content || '',
    usage: data.usage || {},
  };
}

async function translateBatch(apiKey, batch, attempt = 1) {
  const { content, usage } = await callDeepseek(apiKey, batch);
  let parsed;
  try {
    parsed = extractTranslations(content);
  } catch (err) {
    if (attempt < 2) {
      console.warn(`  parse failed, retrying once: ${err.message}`);
      return translateBatch(apiKey, batch, attempt + 1);
    }
    throw err;
  }
  if (!Array.isArray(parsed) || parsed.length !== batch.length) {
    if (attempt < 2) {
      console.warn(`  size mismatch (got ${parsed && parsed.length}, expected ${batch.length}), retrying`);
      return translateBatch(apiKey, batch, attempt + 1);
    }
    throw new Error(`Batch length mismatch: expected ${batch.length}, got ${parsed && parsed.length}`);
  }
  return { translations: parsed, usage };
}

async function processFile(apiKey, filename, dry) {
  const reviews = loadJson(filename);
  const pending = reviews.filter(needsTranslation);
  console.log(`\n${filename}: ${reviews.length} total, ${pending.length} need translation`);
  if (pending.length === 0) return { in: 0, out: 0, batches: 0 };
  if (dry) return { in: 0, out: 0, batches: Math.ceil(pending.length / BATCH_SIZE) };

  const byId = new Map(reviews.map(r => [r.id, r]));
  let totalIn = 0, totalOut = 0, batches = 0;
  const totalBatches = Math.ceil(pending.length / BATCH_SIZE);

  for (let i = 0; i < pending.length; i += BATCH_SIZE) {
    const batch = pending.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    process.stdout.write(`  batch ${batchNum}/${totalBatches} (${batch.length} reviews)... `);
    try {
      const { translations, usage } = await translateBatch(apiKey, batch);
      totalIn += usage.prompt_tokens || 0;
      totalOut += usage.completion_tokens || 0;
      batches += 1;

      for (let j = 0; j < translations.length; j++) {
        const t = translations[j] || {};
        // Prefer id match; fall back to positional pairing when the model
        // mangles or omits the id (model preserves order per system prompt).
        const target = (t.id && byId.get(t.id)) || batch[j];
        if (!target) continue;
        if (typeof t.title_fr === 'string') target.title_fr = t.title_fr;
        if (typeof t.body_fr === 'string') target.body_fr = t.body_fr;
      }
      saveJson(filename, reviews);
      console.log(`ok (in=${usage.prompt_tokens || 0} out=${usage.completion_tokens || 0})`);
    } catch (err) {
      console.log(`FAILED: ${err.message}`);
      throw err;
    }
  }
  console.log(`  ${filename} done — total in=${totalIn} out=${totalOut}`);
  return { in: totalIn, out: totalOut, batches };
}

(async function main() {
  const args = parseArgs();
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey && !args.dry) {
    console.error('ERROR: set DEEPSEEK_API_KEY in env, or pass --dry to preview.');
    process.exit(1);
  }
  const files = args.file ? [args.file] : TARGET_FILES;

  const grand = { in: 0, out: 0, batches: 0 };
  for (const f of files) {
    if (!fs.existsSync(path.join(SRC_DIR, f))) {
      console.warn(`skipping missing file: ${f}`);
      continue;
    }
    const r = await processFile(apiKey, f, args.dry);
    grand.in += r.in; grand.out += r.out; grand.batches += r.batches;
  }
  console.log(`\nGRAND TOTAL — model=${MODEL} batches=${grand.batches} prompt_tokens=${grand.in} completion_tokens=${grand.out}`);
})().catch(err => { console.error(err); process.exit(1); });
