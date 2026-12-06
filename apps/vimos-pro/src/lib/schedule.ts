export type Appt = { id: string; day: number; h: string; title: string; client: string; address: string; price: number; note: string; missionId?: string; threadId?: string };

export const DAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
export const APPTS: Appt[] = [
  { id: 'e1', day: 0, h: '۱۴:۰۰–۱۶:۰۰', title: 'مونتاژ مبلمان', client: 'سوفی', address: '۱۲ خیابان سن‌ملن، رن', price: 60, note: 'یک کمد و دو قفسه. ابزار همراه باشد.', missionId: 'm1', threadId: 't1' },
  { id: 'e2', day: 1, h: '۱۰:۰۰–۱۲:۰۰', title: 'نظافت آپارتمان', client: 'مارک', address: '۴ میدان سنت‌آن، رن', price: 120, note: 'آپارتمان ۶۰ متری، طبقهٔ سوم بدون آسانسور.', threadId: 't2' },
  { id: 'e3', day: 3, h: '۱۷:۰۰–۱۸:۰۰', title: 'نصب ویندوز', client: 'هوگو', address: '۳۰ بلوار ویل، رن', price: 55, note: 'لپ‌تاپ Dell، پشتیبان‌گیری از فایل‌ها لازم است.' },
  { id: 'e4', day: 3, h: '۰۹:۰۰–۱۰:۰۰', title: 'بازدید برای نقاشی', client: 'لئا', address: '۸ کوچهٔ ژان ژورس، رن', price: 0, note: 'بازدید رایگان برای برآورد قیمت.' },
];

export const EARN = {
  week: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((x, i) => ({ x, v: [60, 120, 0, 55, 90, 0, 40][i] })),
  month: [1, 2, 3, 4].map((i) => ({ x: String(i), v: [210, 340, 180, 365][i - 1] })),
  year: ['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۱۰', '۱۱', '۱۲'].map((x, i) => ({ x, v: [620, 540, 880, 760, 940, 1010, 720, 480, 990, 1120, 1095, 365][i] })),
};
