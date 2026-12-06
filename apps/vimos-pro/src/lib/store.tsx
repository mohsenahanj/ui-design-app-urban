import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export const eur = (n: number) => new Intl.NumberFormat('fa-IR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
export const fa = (n: number | string) => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]);

export type Opp = { id: string; title: string; area: string; when: string; details: string; category: string; budget: string; img?: string };
export type Offer = { id: string; oppId: string; price: number; note: string; status: 'pending' | 'accepted' | 'withdrawn' };
export type Mission = { id: string; title: string; client: string; when: string; price: number; step: number; checks: boolean[]; cancelled?: boolean };
export type Msg = { from: 'me' | 'them'; text: string; time: string };
export type Thread = { id: string; name: string; project: string; online: boolean; archived: boolean; messages: Msg[] };
export type Tx = { id: string; label: string; amount: number; date: string };

export const OPPS: Opp[] = [
  { id: 'o1', title: 'نقاشی سالن پذیرایی', area: 'شمال رن', when: 'این هفته', details: 'دیوار و سقف، حدود ۲۵ متر مربع. مصالح توسط مشتری.', category: 'نقاشی', budget: '۱۵۰ تا ۲۲۰ €', img: 'room' },
  { id: 'o2', title: 'نصب مجدد ویندوز', area: 'مرکز رن', when: 'فردا', details: 'نصب دوبارهٔ ویندوز روی لپ‌تاپ و انتقال فایل‌ها.', category: 'کامپیوتر', budget: '۴۰ تا ۷۰ €' },
  { id: 'o3', title: 'مونتاژ مبلمان', area: 'جنوب رن', when: 'شنبه', details: 'یک کمد و دو قفسهٔ دیواری.', category: 'تعمیرات', budget: '۵۰ تا ۹۰ €' },
  { id: 'o4', title: 'نظافت پس از بازسازی', area: 'شرق رن', when: 'دوشنبه', details: 'آپارتمان ۶۰ متری، شیشه‌ها و کف.', category: 'نظافت', budget: '۱۰۰ تا ۱۴۰ €' },
];

export const STEPS = ['پذیرفته شد', 'در راه', 'در حال انجام', 'انجام شد'];
export const CHECKS = ['هماهنگی رسیدن با مشتری', 'عکس پیش از کار', 'بررسی ابزار', 'عکس پس از کار', 'تأیید مشتری'];
export const DOCS = ['مدرک هویتی', 'سلفی با مدرک', 'گواهی محل سکونت', 'بیمهٔ مسئولیت مدنی', 'شمارهٔ SIRET'];
export const MODULES = [
  { t: 'پذیرایی درست از مشتری', d: '۱۰ دقیقه' },
  { t: 'تهیهٔ برآورد شفاف', d: '۱۵ دقیقه' },
  { t: 'ایمنی در محل کار', d: '۲۰ دقیقه' },
  { t: 'مدیریت اتفاق پیش‌بینی‌نشده', d: '۱۰ دقیقه' },
];

type State = {
  name: string;
  available: boolean;
  balance: number;
  offers: Offer[];
  missions: Mission[];
  threads: Thread[];
  txs: Tx[];
  docs: number[]; // 0 missing, 1 review, 2 ok
  modules: boolean[];
  radius: number;
};

const initial: State = {
  name: 'سارا احمدی',
  available: true,
  balance: 240,
  offers: [{ id: 'f1', oppId: 'o1', price: 180, note: 'مصالح محافظ کف همراه من است.', status: 'pending' }],
  missions: [{ id: 'm1', title: 'مونتاژ مبلمان', client: 'سوفی', when: 'شنبه، ساعت ۱۴', price: 60, step: 0, checks: [false, false, false, false, false] }],
  threads: [
    { id: 't1', name: 'سوفی', project: 'مونتاژ مبلمان', online: true, archived: false, messages: [
      { from: 'them', text: 'سلام! می‌توانید ابزارتان را بیاورید؟', time: '۱۰:۱۲' },
      { from: 'me', text: 'حتماً، همهٔ وسایل لازم را می‌آورم.', time: '۱۰:۱۵' },
    ] },
    { id: 't2', name: 'مارک', project: 'نقاشی اتاق خواب', online: false, archived: true, messages: [
      { from: 'me', text: 'مأموریت انجام شد، ممنون!', time: '۱۷:۴۰' },
      { from: 'them', text: 'ممنون از شما.', time: '۱۷:۴۲' },
    ] },
  ],
  txs: [
    { id: 'x1', label: 'مونتاژ مبلمان · سوفی', amount: 60, date: '۲۸ نوامبر' },
    { id: 'x2', label: 'برداشت', amount: -150, date: '۲۵ نوامبر' },
    { id: 'x3', label: 'نظافت آپارتمان · مارک', amount: 120, date: '۲۱ نوامبر' },
  ],
  docs: [2, 1, 0, 0, 0],
  modules: [true, false, false, false],
  radius: 10,
};

type Ctx = { s: State; set: (fn: (s: State) => State) => void };
const StoreCtx = createContext<Ctx | null>(null);
const KEY = 'vimos-pro-v1';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...initial, ...JSON.parse(raw) });
    } catch { /* ignore */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(s));
  }, [s, ready]);
  return <StoreCtx.Provider value={{ s, set: setS }}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

export const verifyPct = (s: State) => {
  const items = [...s.docs.map(d => d === 2), s.modules.every(Boolean)];
  return Math.round((items.filter(Boolean).length / items.length) * 100);
};

export const now = () => fa(new Date().toTimeString().slice(0, 5));
export const uid = () => Math.random().toString(36).slice(2, 9);
