// Prototype only: the key ships inside the app. Before public launch this moves behind a
// Supabase Edge Function so the key never reaches the device.
const KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';
// Fastest first: the lite model answers in about 2 s; the bigger Flash models are often overloaded (47 s to 5 min in testing).
const MODELS = (process.env.EXPO_PUBLIC_GEMINI_MODELS ?? 'gemini-3.5-flash-lite,gemini-3.5-flash,gemini-3.6-flash,gemini-3.1-flash-lite').split(',').map((s: string) => s.trim()).filter(Boolean);
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export const aiReady = () => KEY.length > 10;

export type Turn = { role: 'user' | 'model'; text: string };

function body(system: string, turns: Turn[], opts: { json?: boolean; maxTokens?: number; temperature?: number }, model: string) {
  const generationConfig: Record<string, unknown> = {
    temperature: opts.temperature ?? 0.8,
    maxOutputTokens: opts.maxTokens ?? 1400,
  };
  // Keep "thinking" minimal: it adds 15-30 s before the first word on Gemini 3.x Flash.
  if (model.includes('2.5')) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  else if (model.startsWith('gemini-3')) generationConfig.thinkingConfig = { thinkingLevel: 'minimal' };
  if (opts.json) generationConfig.responseMimeType = 'application/json';
  return JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    generationConfig,
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
    ],
  });
}

const isKeyError = (status: number, text: string) => status === 401 || status === 403 || (status === 400 && /API key/i.test(text));

function friendlyError(status: number, text: string) {
  if (status === 429) return 'Veda is getting a lot of questions right now. Please try again in a minute.';
  if (status === 400 && /API key/i.test(text)) return 'The AI key looks invalid. Please check the key in the app settings.';
  if (status === 403) return 'The AI key does not have access. Please create a new key in Google AI Studio.';
  return 'Veda could not answer just now. Please try again.';
}

// A model that is overloaded can take over a minute to return 503. Give each model a short window to
// start answering, then fall through to the next one, and skip a failing model for a few minutes.
const cooldown: Record<string, number> = {};
const COOL_MS = 5 * 60 * 1000;
const ordered = (list: string[]) => [...list].sort((a, b) => Number((cooldown[a] ?? 0) > Date.now()) - Number((cooldown[b] ?? 0) > Date.now()));
const benched = (m: string) => { cooldown[m] = Date.now() + COOL_MS; };

/** An AbortController that also aborts when `outer` does, plus a timer that aborts after `ms` unless cleared. */
function attempt(outer: AbortSignal | undefined, ms: number) {
  const ctrl = new AbortController();
  let timedOut = false;
  const onOuter = () => ctrl.abort();
  outer?.addEventListener('abort', onOuter);
  let timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms);
  return {
    signal: ctrl.signal,
    get timedOut() { return timedOut; },
    done() { if (timer) clearTimeout(timer); outer?.removeEventListener('abort', onOuter); },
  };
}

/**
 * Gets a reply and hands it to onDelta. One request per reply (not a stream): Android's streaming fetch could end
 * early when Google sends the whole answer in one burst, which cut replies off mid-sentence. The chat screen's
 * typewriter still reveals the text word by word. Falls back across models on errors or a slow answer.
 */
export async function streamChat(system: string, turns: Turn[], onDelta: (t: string) => void, signal?: AbortSignal): Promise<string> {
  if (!aiReady()) throw new Error('AI key missing. Add EXPO_PUBLIC_GEMINI_API_KEY to mobile/.env.');
  let lastErr = '';
  for (const model of ordered(MODELS)) {
    if (signal?.aborted) break;
    const a = attempt(signal, 15000); // time allowed for a whole answer before trying the next model
    try {
      const res = await fetch(`${BASE}/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
        body: body(system, turns, {}, model),
        signal: a.signal,
      });
      if (!res.ok) {
        const t = await res.text().catch(() => '');
        lastErr = friendlyError(res.status, t);
        if (isKeyError(res.status, t)) throw Object.assign(new Error(lastErr), { fatal: true });
        if (res.status === 429 || res.status >= 500) benched(model);
        continue; // retired model, unsupported setting, overload: try the next model
      }
      const json = await res.json();
      const text = (json.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? '').join('').trim();
      if (text) { onDelta(text); return text; }
      lastErr = 'Veda could not answer just now. Please try again.';
    } catch (e: any) {
      if (e?.fatal) throw e;
      if (signal?.aborted) throw e; // the user stopped it
      if (a.timedOut) benched(model);
      lastErr = 'Veda is taking longer than usual. Please try again.';
    } finally {
      a.done();
    }
  }
  throw new Error(lastErr || 'Veda is unavailable.');
}

/** One-shot JSON generation (horoscopes etc). */
export async function generateJSON<T>(system: string, prompt: string, maxTokens = 3000, prefer?: string): Promise<T> {
  if (!aiReady()) throw new Error('AI key missing');
  let lastErr = '';
  const models = ordered(prefer ? [prefer, ...MODELS.filter((m) => m !== prefer)] : MODELS);
  for (const model of models) {
    const a = attempt(undefined, 30000);
    try {
      const res = await fetch(`${BASE}/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
        body: body(system, [{ role: 'user', text: prompt }], { json: true, maxTokens, temperature: 0.9 }, model),
        signal: a.signal,
      });
      if (!res.ok) {
        const t = await res.text().catch(() => ''); lastErr = String(res.status);
        if (isKeyError(res.status, t)) break;
        if (res.status === 429 || res.status >= 500) benched(model);
        continue;
      }
      const json = await res.json();
      const text = (json.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? '').join('');
      return JSON.parse(text) as T;
    } catch {
      if (a.timedOut) benched(model);
      lastErr = 'timeout';
    } finally {
      a.done();
    }
  }
  throw new Error('AI JSON failed ' + lastErr);
}
