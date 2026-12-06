export type Appt = { id: string; day: number; h: string; title: string; cat: string; client: string; address: string; price: number; note: string; missionId?: string; threadId?: string };

export const DAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
export const APPTS: Appt[] = [
  { id: 'e0', day: 0, h: '09:00–12:00', title: 'نقاشی سالن پذیرایی', cat: 'نقاشی', client: 'لئا', address: '8 Rue Jean Jaurès, Rennes', price: 180, note: 'دیوار و سقف، حدود ۲۵ متر مربع. مصالح توسط مشتری.' },
  { id: 'e1', day: 0, h: '14:00–16:00', title: 'مونتاژ مبلمان', cat: 'تعمیرات', client: 'سوفی', address: '12 Rue Saint-Melaine, Rennes', price: 60, note: 'یک کمد و دو قفسه. ابزار همراه باشد.', missionId: 'm1', threadId: 't1' },
  { id: 'e2', day: 1, h: '10:00–12:00', title: 'نظافت آپارتمان', cat: 'نظافت', client: 'مارک', address: '4 Place Sainte-Anne, Rennes', price: 120, note: 'آپارتمان ۶۰ متری، طبقهٔ سوم بدون آسانسور.', threadId: 't2' },
  { id: 'e3', day: 3, h: '17:00–18:00', title: 'نصب ویندوز', cat: 'کامپیوتر', client: 'هوگو', address: '30 Boulevard de la Liberté, Rennes', price: 55, note: 'لپ‌تاپ Dell، پشتیبان‌گیری از فایل‌ها لازم است.' },
  { id: 'e4', day: 3, h: '09:00–10:00', title: 'بازدید برای نقاشی', cat: 'نقاشی', client: 'لئا', address: '8 Rue Jean Jaurès, Rennes', price: 0, note: 'بازدید رایگان برای برآورد قیمت.' },
];

// What not to forget, by category
export const PREP: Record<string, string[]> = {
  'نقاشی': ['غلتک، قلم‌مو و سینی رنگ', 'نوار چسب و پوشش محافظ کف', 'عکس پیش از کار بگیرید', 'پنجره‌ها را برای تهویه باز کنید', 'پس از کار محل را تمیز کنید'],
  'تعمیرات': ['جعبه‌ابزار و دریل شارژی', 'پیچ و رول‌پلاک اضافه', 'تراز', 'عکس پیش و پس از کار'],
  'نظافت': ['مواد شوینده و دستکش', 'جاروبرقی', 'دستمال میکروفایبر', 'عکس پس از کار'],
  'کامپیوتر': ['هارد اکسترنال برای پشتیبان', 'فلش نصب ویندوز', 'شارژر'],
};

export const EARN = {
  week: DAYS.map((x, i) => ({ x, v: [60, 120, 0, 55, 90, 0, 40][i] })),
  month: [1, 2, 3, 4].map(i => ({ x: String(i), v: [210, 340, 180, 365][i - 1] })),
  // weekly breakdown for each month of the year (Jan..Dec)
  months: Array.from({ length: 12 }, (_, mi) => [0, 1, 2, 3].map(w => Math.round(80 + ((mi * 37 + w * 53) % 200)))),
  year: Array.from({ length: 12 }, (_, i) => ({ x: String(i + 1), v: [620, 540, 880, 760, 940, 1010, 720, 480, 990, 1120, 1095, 365][i] })),
};
