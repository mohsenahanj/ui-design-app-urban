import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'fa' | 'en' | 'fr';
let LANG: Lang = 'fa';
export const setLangGlobal = (l: Lang) => { LANG = l; };
const LOCALE = { fa: 'fa-IR', en: 'en-GB', fr: 'fr-FR' };
export const eur = (n: number) => new Intl.NumberFormat(LOCALE[LANG], { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
export const fa = (n: number | string) => (LANG === 'fa' ? String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]) : String(n));

export type Opp = { id: string; title: string; area: string; when: string; details: string; category: string; budget: [number, number]; img?: string };
export type Offer = { id: string; oppId: string; price: number; note: string; status: 'pending' | 'accepted' | 'withdrawn' };
export type Mission = { id: string; title: string; client: string; when: string; price: number; step: number; checks: boolean[]; cancelled?: boolean; at?: number; alarm?: number; departedAt?: number; notified?: boolean };
export type Msg = { from: 'me' | 'them'; text: string; time: string };
export type Thread = { id: string; name: string; project: string; online: boolean; archived: boolean; messages: Msg[] };
export type Tx = { id: string; label: string; amount: number; date: string };

export const OPPS: Opp[] = [
  { id: 'o1', title: 'نقاشی سالن پذیرایی', area: 'شمال رن', when: 'این هفته', details: 'دیوار و سقف، حدود ۲۵ متر مربع. مصالح توسط مشتری.', category: 'نقاشی', budget: [150, 220], img: 'room' },
  { id: 'o2', title: 'نصب مجدد ویندوز', area: 'مرکز رن', when: 'فردا', details: 'نصب دوبارهٔ ویندوز روی لپ‌تاپ و انتقال فایل‌ها.', category: 'کامپیوتر', budget: [40, 70] },
  { id: 'o3', title: 'مونتاژ مبلمان', area: 'جنوب رن', when: 'شنبه', details: 'یک کمد و دو قفسهٔ دیواری.', category: 'تعمیرات', budget: [50, 90] },
  { id: 'o4', title: 'نظافت پس از بازسازی', area: 'شرق رن', when: 'دوشنبه', details: 'آپارتمان ۶۰ متری، شیشه‌ها و کف.', category: 'نظافت', budget: [100, 140] },
];

export const STEPS = ['پذیرفته شد', 'در راه', 'در حال انجام', 'انجام شد'];
export const CHECKS = ['هماهنگی رسیدن با مشتری', 'عکس پیش از کار', 'بررسی ابزار', 'عکس پس از کار', 'تأیید مشتری'];
export const DOCS = ['مدرک هویتی', 'سلفی با مدرک', 'گواهی محل سکونت', 'بیمهٔ مسئولیت مدنی', 'شمارهٔ SIRET'];
export const DOC_INFO = [
  { why: 'برای اطمینان از هویت واقعی شما.', how: ['کارت ملی، پاسپورت یا کارت اقامت معتبر', 'هر دو روی کارت', 'عکس واضح، بدون نور زیاد و برش'] },
  { why: 'تا مطمئن شویم مدرک متعلق به خود شماست.', how: ['چهره و مدرک هر دو دیده شوند', 'بدون عینک آفتابی و کلاه', 'نور کافی'] },
  { why: 'برای نمایش درخواست‌های نزدیک محل زندگی شما.', how: ['قبض برق، گاز یا اینترنت', 'کمتر از ۳ ماه پیش', 'نام شما روی سند'] },
  { why: 'برای پوشش خسارت‌های احتمالی به مشتری.', how: ['گواهی بیمهٔ RC Pro معتبر', 'تاریخ اعتبار مشخص', 'فایل PDF یا عکس'] },
  { why: 'برای فعالیت قانونی به‌عنوان مستقل در فرانسه.', how: ['شمارهٔ ۱۴ رقمی SIRET', 'گواهی INSEE یا Kbis', 'از سایت autoentrepreneur.urssaf.fr'] },
];
export type Q = { q: string; a: string[]; ok: number };
export type Module = { id: string; t: string; d: string; video: string; img: string; body: string; quiz: Q[] };
const V = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/';
export const MODULES: Module[] = [
  { id: 'a1', t: 'پذیرایی درست از مشتری', d: '۱۰ دقیقه', video: V + 'ForBiggerJoyrides.mp4', img: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=900&q=70',
    body: 'سر وقت برسید، خودتان را معرفی کنید و پیش از شروع، کار را با مشتری مرور کنید. در پایان محل را تمیز تحویل دهید.',
    quiz: [
      { q: 'اگر ۱۰ دقیقه دیر برسید چه کار می‌کنید؟', a: ['هیچ کاری', 'از قبل به مشتری پیام می‌دهم', 'مأموریت را لغو می‌کنم'], ok: 1 },
      { q: 'پیش از شروع کار چه کار کنیم؟', a: ['کار را با مشتری مرور کنیم', 'مستقیم شروع کنیم', 'قیمت را بالا ببریم'], ok: 0 },
    ] },
  { id: 'a2', t: 'تهیهٔ برآورد شفاف', d: '۱۵ دقیقه', video: V + 'ForBiggerMeltdowns.mp4', img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900&q=70',
    body: 'قیمت را به بخش‌های دستمزد، مصالح و جابه‌جایی تقسیم کنید. هر هزینهٔ احتمالی را از قبل بگویید.',
    quiz: [
      { q: 'برآورد خوب شامل چیست؟', a: ['فقط عدد نهایی', 'دستمزد، مصالح و جابه‌جایی', 'هیچ‌چیز'], ok: 1 },
      { q: 'هزینهٔ پیش‌بینی‌نشده را کی بگوییم؟', a: ['بعد از کار', 'هرگز', 'پیش از شروع'], ok: 2 },
    ] },
  { id: 'a3', t: 'ایمنی در محل کار', d: '۲۰ دقیقه', video: V + 'ForBiggerBlazes.mp4', img: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=900&q=70',
    body: 'از تجهیزات محافظ استفاده کنید، برق را پیش از کار قطع کنید و نردبان را روی سطح صاف بگذارید.',
    quiz: [
      { q: 'پیش از کار برقی چه کنیم؟', a: ['برق را قطع کنیم', 'سریع کار کنیم', 'دستکش نپوشیم'], ok: 0 },
      { q: 'نردبان کجا گذاشته شود؟', a: ['روی فرش', 'روی سطح صاف و محکم', 'روی صندلی'], ok: 1 },
    ] },
  { id: 'a4', t: 'مدیریت اتفاق پیش‌بینی‌نشده', d: '۱۰ دقیقه', video: V + 'ForBiggerEscapes.mp4', img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=70',
    body: 'آرام بمانید، از مشکل عکس بگیرید، فوراً به مشتری اطلاع دهید و راه‌حل را با هم انتخاب کنید.',
    quiz: [
      { q: 'اگر وسیله‌ای شکست؟', a: ['پنهان کنم', 'عکس بگیرم و به مشتری بگویم', 'بروم'], ok: 1 },
      { q: 'راه‌حل را چطور انتخاب کنیم؟', a: ['با مشتری', 'تنهایی', 'بعداً'], ok: 0 },
    ] },
];

export type Deal = { oldPrice: number; newPrice: number; active: boolean; until?: number; hours?: number };
export type Service = { id: string; name: string; cat: string; sub?: string; unit: 'hour' | 'job' | 'm2'; price: number; active: boolean; desc?: string; photos?: string[]; deal?: Deal };
export type Bank = { id: string; holder: string; iban: string; bank: string; status: 'pending' | 'verified' };
export type AiSession = { id: string; title: string; date: string; msgs: AiMsg[] };
export type AiMsg = { me: boolean; text: string; acts?: { to: string; label: string }[]; stats?: [string, string][]; next?: string[] };

// Category → subcategories (Persian keys are translated by t())
export const CATS: Record<string, string[]> = {
  'کامپیوتر': ['نرم‌افزار', 'سخت‌افزار', 'شبکه و اینترنت'],
  'نقاشی': ['نقاشی داخلی', 'نقاشی نما', 'کاغذ دیواری'],
  'تعمیرات': ['مونتاژ مبلمان', 'لوله‌کشی', 'برق‌کاری'],
  'نظافت': ['نظافت منزل', 'نظافت پس از بازسازی', 'شیشه'],
  'حیوانات خانگی': ['گرداندن سگ', 'نگهداری حیوان'],
  'باغبانی': ['چمن‌زنی', 'هرس درخت'],
};
export type Ticket = { from: 'me' | 'team'; text: string; time: string };
export type Promo = { id: string; kind: 'star' | 'banner' | 'top'; label: string; until: string };

type State = {
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  lang: Lang;
  services: Service[];
  promos: Promo[];
  quiz: Record<string, number>;
  support: Ticket[];
  banks: Bank[];
  seen: string[];
  chat: AiMsg[];
  history: AiSession[];
  readNotes: boolean;
  prep: Record<string, boolean[]>;
  pwdChanged?: string;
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
  firstName: 'سارا',
  lastName: 'احمدی',
  email: 'sara.ahmadi@mail.fr',
  phone: '+33 6 12 34 56 78',
  lang: 'fa',
  services: [
    { id: 'sv1', name: 'نقاشی داخلی', cat: 'نقاشی', sub: 'نقاشی داخلی', unit: 'm2', price: 8, active: true, desc: '', photos: [] },
    { id: 'sv2', name: 'مونتاژ مبلمان', cat: 'تعمیرات', sub: 'مونتاژ مبلمان', unit: 'hour', price: 30, active: true, desc: '', photos: [] },
    { id: 'sv3', name: 'گرداندن سگ', cat: 'حیوانات خانگی', sub: 'گرداندن سگ', unit: 'hour', price: 15, active: true, desc: '', photos: [], deal: { oldPrice: 15, newPrice: 7, active: true } },
  ],
  banks: [],
  seen: ['o3'],
  chat: [],
  history: [],
  readNotes: false,
  prep: {},
  promos: [],
  quiz: {},
  support: [{ from: 'team', text: 'سلام! تیم پشتیبانی Vimos اینجاست. چطور کمکتان کنیم؟', time: '09:00' }],
  available: true,
  balance: 240,
  offers: [{ id: 'f1', oppId: 'o1', price: 180, note: 'مصالح محافظ کف همراه من است.', status: 'pending' }],
  missions: [{ id: 'm1', title: 'مونتاژ مبلمان', client: 'سوفی', when: 'شنبه، ساعت ۱۴', price: 60, at: Date.now() + 2 * 864e5, step: 0, checks: [false, false, false, false, false] }],
  threads: [
    { id: 't1', name: 'سوفی', project: 'مونتاژ مبلمان', online: true, archived: false, messages: [
      { from: 'them', text: 'سلام! می‌توانید ابزارتان را بیاورید؟', time: '10:12' },
      { from: 'me', text: 'حتماً، همهٔ وسایل لازم را می‌آورم.', time: '10:15' },
    ] },
    { id: 't2', name: 'مارک', project: 'نقاشی اتاق خواب', online: false, archived: true, messages: [
      { from: 'me', text: 'مأموریت انجام شد، ممنون!', time: '17:40' },
      { from: 'them', text: 'ممنون از شما.', time: '17:42' },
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
const KEY = 'vimos-pro-v2';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const p = { ...initial, ...JSON.parse(raw) } as State; p.missions = p.missions.map((m, i) => (m.at ? m : { ...m, at: Date.now() + (i === p.missions.length - 1 ? 2 * 864e5 : 4 * 36e5) })); setS(p); }
    } catch { /* ignore */ }
    setReady(true);
  }, []);
  setLangGlobal(s.lang);
  useEffect(() => {
    document.documentElement.lang = s.lang;
    document.documentElement.dir = s.lang === 'fa' ? 'rtl' : 'ltr';
  }, [s.lang]);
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
  const items = [...s.docs.map(d => d === 2), MODULES.every(m => (s.quiz[m.id] ?? 0) >= 2)];
  return Math.round((items.filter(Boolean).length / items.length) * 100);
};

export const now = () => new Date().toTimeString().slice(0, 5);
export const uid = () => Math.random().toString(36).slice(2, 9);
