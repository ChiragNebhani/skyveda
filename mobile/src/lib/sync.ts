// Cloud backup to the Supabase test project. The app stays local-first: everything works offline,
// and new records are pushed in the background. Users get an anonymous account on first launch
// (no login screen); Row Level Security means each account can read and write only its own rows.
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useApp, type ChatMsg, type Order, type Prediction, type Profile, type SavedKundli, type Session, type Txn } from './store';

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const cloudReady = !!(URL && KEY);

type Auth = { access_token: string; refresh_token: string; expires_at: number; user: { id: string } };
const AUTH_KEY = 'sv-auth-v1';
const SYNCED_KEY = 'sv-synced-v1';
let auth: Auth | null = null;
let synced = new Set<string>();

async function authFetch(path: string, body: unknown) {
  const r = await fetch(`${URL}/auth/v1/${path}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`auth ${r.status}`);
  const j = await r.json();
  const a: Auth = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at ?? Math.floor(Date.now() / 1000) + (j.expires_in ?? 3600), user: { id: j.user.id } };
  auth = a;
  await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(a));
  return a;
}

async function session(): Promise<Auth> {
  if (!auth) { const raw = await AsyncStorage.getItem(AUTH_KEY); if (raw) auth = JSON.parse(raw); }
  if (!auth) return authFetch('signup', { data: {} }); // anonymous sign-in
  if (auth.expires_at - 60 < Date.now() / 1000) {
    try { return await authFetch('token?grant_type=refresh_token', { refresh_token: auth.refresh_token }); }
    catch { auth = null; await AsyncStorage.removeItem(AUTH_KEY); return authFetch('signup', { data: {} }); }
  }
  return auth;
}

async function rest(table: string, rows: object | object[], upsert = false) {
  const a = await session();
  const r = await fetch(`${URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${a.access_token}`, 'Content-Type': 'application/json', Prefer: `return=minimal${upsert ? ',resolution=merge-duplicates' : ''}` },
    body: JSON.stringify(rows),
  });
  if (!r.ok) throw new Error(`${table} ${r.status}`);
}

const birth = (p: Profile) => ({
  name: p.name, gender: p.gender, birth_date: p.date, birth_time: p.timeUnknown ? null : p.time, time_unknown: !!p.timeUnknown,
  place_name: p.place.name, lat: p.place.lat, lon: p.place.lon, tz: p.place.tz,
});
const txnKind = (t: Txn) => (t.amount > 0 ? (/refund/i.test(t.label) ? 'refund' : /bonus|welcome/i.test(t.label) ? 'bonus' : 'recharge')
  : /veda/i.test(t.label) ? 'ai_call' : /call/i.test(t.label) ? 'call' : /chat|consult/i.test(t.label) ? 'chat' : /order/i.test(t.label) ? 'order' : 'puja');

const push: { [K in 'txns' | 'orders' | 'sessions' | 'kundlis' | 'journal']: (x: any) => Promise<void> } = {
  txns: (t: Txn) => rest('wallet_transactions', { amount: t.amount, kind: txnKind(t), label: t.label, ref: t.id, created_at: new Date(t.at).toISOString() }),
  orders: (o: Order) => rest('orders', {
    kind: o.kind, items: o.items, subtotal: o.total, total: o.total, payment_method: o.payment ?? 'upi', status: o.status ?? 'placed',
    address: o.kind === 'store' ? useApp.getState().address ?? null : o.meta ?? null, created_at: new Date(o.at).toISOString(),
  }),
  sessions: (s: Session) => rest('consultations', {
    astrologer_id: s.who === 'veda' ? null : s.who, mode: s.who === 'veda' ? `ai_${s.mode}` : s.mode, duration_sec: s.secs, amount: s.amount,
    rating: s.rating ?? null, started_at: new Date(s.at - s.secs * 1000).toISOString(), ended_at: new Date(s.at).toISOString(),
  }),
  kundlis: (k: SavedKundli) => rest('kundlis', { ...birth(k), relation: k.relation, created_at: new Date(k.at).toISOString() }),
  journal: (p: Prediction) => rest('predictions', { source: p.source, text: p.text, status: p.status === 'true' ? 'came_true' : p.status === 'false' ? 'did_not' : 'pending', created_at: new Date(p.at).toISOString() }),
};

let busy = false;
let again = false;
async function flush() {
  if (busy) { again = true; return; }
  busy = true;
  try {
    const s = useApp.getState();
    if (!s.onboarded || !s.profile) return;
    const a = await session();
    const pKey = `profile:${JSON.stringify(s.profile)}`;
    if (!synced.has(pKey)) {
      await rest('profiles', { id: a.user.id, ...birth(s.profile), updated_at: new Date().toISOString() }, true);
      [...synced].filter((k) => k.startsWith('profile:')).forEach((k) => synced.delete(k));
      synced.add(pKey);
    }
    for (const key of Object.keys(push) as (keyof typeof push)[]) {
      for (const item of [...(s[key] as { id: string }[])].reverse()) {
        const id = `${key}:${item.id}`;
        if (synced.has(id)) continue;
        await push[key](item);
        synced.add(id);
      }
    }
    // Chat history: Veda and each expert thread (messages are stored only once complete).
    const threads: [string, ChatMsg[]][] = [['veda', s.veda], ...Object.entries(s.consults)];
    for (const [thread, msgs] of threads) {
      const fresh = msgs.filter((m) => !synced.has(`chat:${m.id}`) && m.text.trim());
      if (!fresh.length) continue;
      await rest('chat_messages', fresh.map((m) => ({ thread, role: m.role, text: m.text, created_at: new Date(m.at).toISOString() })));
      fresh.forEach((m) => synced.add(`chat:${m.id}`));
    }
    await AsyncStorage.setItem(SYNCED_KEY, JSON.stringify([...synced]));
  } catch {
    // Offline or the test project is paused: keep working locally and retry on the next change.
  } finally {
    busy = false;
    if (again) { again = false; setTimeout(flush, 500); }
  }
}

let started = false;
/** Call once after the store has hydrated. */
export async function startSync() {
  if (!cloudReady || started) return;
  started = true;
  try { synced = new Set(JSON.parse((await AsyncStorage.getItem(SYNCED_KEY)) ?? '[]')); } catch {}
  let t: ReturnType<typeof setTimeout> | undefined;
  useApp.subscribe(() => { clearTimeout(t); t = setTimeout(flush, 1500); });
  flush();
}

/** Forget the cloud account on this device (used by "Start over"). */
export async function resetSync() {
  auth = null;
  synced = new Set();
  await AsyncStorage.multiRemove([AUTH_KEY, SYNCED_KEY]);
}
