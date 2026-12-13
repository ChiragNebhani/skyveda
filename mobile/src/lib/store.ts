import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Place } from './astro/engine';

export type Profile = { name: string; gender: 'male' | 'female' | 'other'; date: string; time: string; timeUnknown?: boolean; place: Place };
export type SavedKundli = Profile & { id: string; relation: string; at: number };
export type ChatMsg = { id: string; role: 'user' | 'model'; text: string; at: number };
export type Txn = { id: string; amount: number; label: string; at: number };
export type CartItem = { id: string; qty: number };
export type Address = { name: string; phone: string; line: string; city: string; pin: string };
export type Order = {
  id: string; kind: 'store' | 'puja'; items: CartItem[]; total: number; at: number; title?: string;
  status?: 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'scheduled'; payment?: string; meta?: Record<string, string>;
};
export type Session = { id: string; who: string; mode: 'chat' | 'call'; secs: number; amount: number; at: number; rating?: number };
export type Prediction = { id: string; text: string; source: string; at: number; status: 'pending' | 'true' | 'false' };
export type HoroscopeEntry = { overview: string; love: string; career: string; health: string; lucky: { color: string; number: number; time: string }; mood: string; score: number };

type State = {
  profile?: Profile;
  onboarded: boolean;
  wallet: number;
  txns: Txn[];
  cart: CartItem[];
  orders: Order[];
  address?: Address;
  veda: ChatMsg[];
  consults: Record<string, ChatMsg[]>;
  sessions: Session[];
  kundlis: SavedKundli[];
  follows: string[];
  journal: Prediction[];
  horoscope?: { day: string; data: Record<string, HoroscopeEntry> };
  freeVedaLeft: number;
  freeCallSecs: number;
  usedFreeChat: boolean;
  userId?: string;
  setProfile: (p: Profile) => void;
  finishOnboarding: () => void;
  addMoney: (amount: number, label: string) => void;
  spend: (amount: number, label: string) => boolean;
  addToCart: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  placeOrder: (o: Omit<Order, 'id' | 'at'>) => Order;
  setAddress: (a: Address) => void;
  setVeda: (m: ChatMsg[]) => void;
  setConsult: (id: string, m: ChatMsg[]) => void;
  logSession: (s: Omit<Session, 'id' | 'at'>) => void;
  saveKundli: (k: Omit<SavedKundli, 'id' | 'at'>) => SavedKundli;
  removeKundli: (id: string) => void;
  toggleFollow: (id: string) => void;
  addPrediction: (text: string, source: string) => void;
  markPrediction: (id: string, status: Prediction['status']) => void;
  setHoroscope: (day: string, data: Record<string, HoroscopeEntry>) => void;
  reset: () => void;
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const initial = {
  profile: undefined,
  onboarded: false,
  wallet: 100,
  txns: [{ id: 'welcome', amount: 100, label: 'Welcome bonus', at: Date.now() }],
  cart: [],
  orders: [],
  address: undefined,
  veda: [],
  consults: {},
  sessions: [],
  kundlis: [],
  follows: [],
  journal: [],
  horoscope: undefined,
  freeVedaLeft: 20,
  freeCallSecs: 300,
  usedFreeChat: false,
  userId: undefined,
};

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      setProfile: (profile) => set({ profile }),
      finishOnboarding: () => set({ onboarded: true }),
      addMoney: (amount, label) => set((s) => ({ wallet: s.wallet + amount, txns: [{ id: uid(), amount, label, at: Date.now() }, ...s.txns] })),
      spend: (amount, label) => {
        if (get().wallet < amount) return false;
        set((s) => ({ wallet: s.wallet - amount, txns: [{ id: uid(), amount: -amount, label, at: Date.now() }, ...s.txns] }));
        return true;
      },
      addToCart: (id, qty = 1) => set((s) => {
        const ex = s.cart.find((c) => c.id === id);
        return { cart: ex ? s.cart.map((c) => (c.id === id ? { ...c, qty: c.qty + qty } : c)) : [...s.cart, { id, qty }] };
      }),
      setQty: (id, qty) => set((s) => ({ cart: qty <= 0 ? s.cart.filter((c) => c.id !== id) : s.cart.map((c) => (c.id === id ? { ...c, qty } : c)) })),
      clearCart: () => set({ cart: [] }),
      placeOrder: (o) => {
        const order: Order = { ...o, id: 'SV' + Math.floor(100000 + Math.random() * 899999), at: Date.now() };
        set((s) => ({ orders: [order, ...s.orders] }));
        return order;
      },
      setAddress: (address) => set({ address }),
      setVeda: (veda) => set({ veda }),
      setConsult: (id, m) => set((s) => ({ consults: { ...s.consults, [id]: m } })),
      logSession: (x) => set((s) => ({ sessions: [{ ...x, id: uid(), at: Date.now() }, ...s.sessions] })),
      saveKundli: (k) => {
        const saved: SavedKundli = { ...k, id: uid(), at: Date.now() };
        set((s) => ({ kundlis: [saved, ...s.kundlis] }));
        return saved;
      },
      removeKundli: (id) => set((s) => ({ kundlis: s.kundlis.filter((k) => k.id !== id) })),
      toggleFollow: (id) => set((s) => ({ follows: s.follows.includes(id) ? s.follows.filter((f) => f !== id) : [...s.follows, id] })),
      addPrediction: (text, source) => set((s) => ({ journal: [{ id: uid(), text, source, at: Date.now(), status: 'pending' }, ...s.journal] })),
      markPrediction: (id, status) => set((s) => ({ journal: s.journal.map((p) => (p.id === id ? { ...p, status } : p)) })),
      setHoroscope: (day, data) => set({ horoscope: { day, data } }),
      reset: () => set({ ...initial, txns: [{ id: 'welcome', amount: 100, label: 'Welcome bonus', at: Date.now() }] }),
    }),
    { name: 'kpx-app-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
