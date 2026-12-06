import { createFileRoute, Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, CalendarDays, GraduationCap, Lightbulb, Megaphone, ShieldCheck, Sparkles, Tags, Wallet, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Page, TopBar } from '../../components/ui-kit';
import { eur, fa, MODULES, OPPS, useStore, verifyPct } from '../../lib/store';
import { APPTS, DAYS, EARN } from '../../lib/schedule';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/assistant')({ component: Assistant });

type Act = { to: string; label: string };
type M = { me: boolean; text: string; acts?: Act[]; stats?: [string, string][]; next?: string[] };
type S = ReturnType<typeof useStore>['s'];

const TOPICS: { q: string; icon: LucideIcon }[] = [
  { q: 'امروز چه برنامه‌ای دارم؟', icon: CalendarDays },
  { q: 'درآمدم چطور است؟', icon: Wallet },
  { q: 'قیمت‌هایم مناسب است؟', icon: Tags },
  { q: 'چطور درخواست بیشتری بگیرم؟', icon: Megaphone },
  { q: 'بررسی هویتم کجاست؟', icon: ShieldCheck },
  { q: 'یک نکتهٔ حرفه‌ای بده', icon: Lightbulb },
];
const TIPS = [
  'پیشنهادهایی که در ۱۵ دقیقهٔ اول ارسال می‌شوند ۳ برابر بیشتر پذیرفته می‌شوند.',
  'یک عکس قبل و بعد از کار، امتیاز شما را به‌طور میانگین ۰٫۴ ستاره بالا می‌برد.',
  'در پیام پیشنهاد، مدت تقریبی کار را بنویسید؛ مشتری‌ها شفافیت را دوست دارند.',
];

function brain(text: string, s: S): M {
  const pct = verifyPct(s);
  if (/برنامه|امروز|قرار|هفته/.test(text)) {
    const a = APPTS.filter(x => x.day === 0);
    return { me: false, text: a.length ? `امروز ${fa(a.length)} قرار دارید. اولی: ${a[0].title} با ${a[0].client} ساعت ${a[0].h}.` : 'امروز قراری ندارید؛ زمان خوبی برای پیشنهاد دادن است.',
      stats: [['این هفته', `${fa(APPTS.length)} قرار`], ['پیشنهاد در انتظار', fa(s.offers.filter(o => o.status === 'pending').length)]],
      acts: a.length ? [{ to: `/schedule/${a[0].id}`, label: 'جزئیات قرار' }] : [{ to: '/requests', label: 'درخواست‌ها' }], next: ['درآمدم چطور است؟', 'یک نکتهٔ حرفه‌ای بده'] };
  }
  if (/درآمد|پول|پرداخت|برداشت|کیف/.test(text)) {
    const w = EARN.week.reduce((a, b) => a + b.v, 0), m = EARN.month.reduce((a, b) => a + b.v, 0);
    return { me: false, text: `این هفته ${eur(w)} درآمد داشتید که ۱۲٪ بیشتر از هفتهٔ قبل است 🎉 بهترین روز شما یکشنبه بود.`,
      stats: [['این ماه', eur(m)], ['قابل برداشت', eur(s.balance)]], acts: [{ to: '/wallet', label: 'کیف پول' }], next: ['قیمت‌هایم مناسب است؟'] };
  }
  if (/قیمت|خدمت/.test(text)) {
    const sv = s.services.filter(x => x.active);
    return { me: false, text: sv.length ? `${fa(sv.length)} خدمت فعال دارید. قیمت «${sv[0].name}» (${eur(sv[0].price)}) نزدیک میانگین رن است. برای کارهای فوری می‌توانید ۱۰ تا ۱۵٪ بیشتر پیشنهاد دهید.` : 'هنوز خدمتی تعریف نکرده‌اید. با تعریف خدمات و قیمت، مشتری‌ها راحت‌تر شما را پیدا می‌کنند.',
      acts: [{ to: '/services', label: 'خدمات و قیمت' }], next: ['چطور درخواست بیشتری بگیرم؟'] };
  }
  if (/بیشتر|تبلیغ|ستاره|دیده/.test(text)) {
    return { me: false, text: `سه کار: ۱) بررسی هویت را کامل کنید (الان ${fa(pct)}٪) ۲) شعاع را از ${fa(s.radius)} به ۲۰ کیلومتر برسانید ۳) «ستاره طلایی» بخرید تا در نتایج برجسته شوید. ${fa(OPPS.length)} درخواست باز نزدیک شما هست.`,
      acts: [{ to: '/promote', label: 'تبلیغات' }, { to: '/requests', label: 'درخواست‌ها' }], next: ['بررسی هویتم کجاست؟'] };
  }
  if (/هویت|مدرک|بررسی|تأیید/.test(text)) {
    const missing = s.docs.filter(d => d === 0).length;
    return { me: false, text: pct === 100 ? 'پروفایل شما کاملاً تأیید شده ✅' : `${fa(pct)}٪ کامل است. ${fa(missing)} مدرک هنوز ارسال نشده. روی هر مدرک بزنید تا توضیح کامل ببینید.`,
      acts: [{ to: '/profile#verify', label: 'تکمیل مدارک' }, { to: '/academy', label: 'آکادمی' }], next: ['یک نکتهٔ حرفه‌ای بده'] };
  }
  if (/آکادمی|آموزش|درس|آزمون/.test(text)) {
    const n = MODULES.filter(m => (s.quiz[m.id] ?? 0) >= 2).length;
    return { me: false, text: `${fa(n)} از ۴ درس را قبول شده‌اید. هر درس یک ویدیوی کوتاه و آزمون دوسؤالی دارد.`, acts: [{ to: '/academy', label: 'آکادمی' }] };
  }
  if (/نکته|راهنما|توصیه/.test(text)) return { me: false, text: '💡 ' + TIPS[Math.floor(Math.random() * TIPS.length)], next: ['یک نکتهٔ دیگر', 'امروز چه برنامه‌ای دارم؟'] };
  return { me: false, text: 'متوجه شدم. اگر مشکلی دارید تیم پشتیبانی کمکتان می‌کند، یا یکی از موضوعات زیر را انتخاب کنید.', acts: [{ to: '/support', label: 'پشتیبانی' }], next: TOPICS.slice(0, 3).map(x => x.q) };
}

function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN(v => (v >= text.length ? (clearInterval(id), v) : v + 2)), 18); return () => clearInterval(id); }, [text]);
  return <>{text.slice(0, n)}</>;
}

function Bubble({ m, last, onAsk }: { m: M; last: boolean; onAsk: (q: string) => void }) {
  const t = useT();
  if (m.me) return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-[85%] self-start rounded-3xl rounded-ss-md bg-primary px-4 py-2.5 text-primary-foreground">{m.text}</motion.div>;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex max-w-[92%] gap-2 self-end">
      <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white"><Sparkles className="size-4" /></span>
      <div className="grid gap-2">
        <div className="rounded-3xl rounded-se-md border bg-card px-4 py-2.5 leading-7 shadow-sm">{last ? <Typed text={m.text} /> : m.text}</div>
        {m.stats && <div className="grid grid-cols-2 gap-2">{m.stats.map(([a, b]) => <div key={a} className="rounded-2xl bg-accent p-2.5 text-accent-foreground"><p className="text-[11px] opacity-70">{a}</p><b className="num">{b}</b></div>)}</div>}
        {m.acts && <div className="flex flex-wrap gap-2">{m.acts.map(a => <Link key={a.to} to={a.to} className="rounded-full bg-secondary px-3 py-1.5 text-sm font-bold text-secondary-foreground">{t(a.label)} ←</Link>)}</div>}
        {last && m.next && <div className="flex flex-wrap gap-1.5">{m.next.map(q => <button key={q} onClick={() => onAsk(q)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary">{q}</button>)}</div>}
      </div>
    </motion.div>
  );
}

function Assistant() {
  const { s } = useStore();
  const t = useT();
  const [msgs, setMsgs] = useState<M[]>([]);
  const [typing, setTyping] = useState(false);
  const [q, setQ] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, typing]);
  const ask = (text: string) => {
    if (!text.trim() || typing) return;
    setMsgs(m => [...m, { me: true, text }]);
    setQ(''); setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs(m => [...m, brain(text, s)]); }, 700 + Math.random() * 500);
  };
  const next = APPTS.find(a => a.day === 0);
  return (
    <Page className="flex min-h-dvh flex-col">
      <TopBar title="دستیار هوشمند" back />
      {!msgs.length && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-4">
          <div className="hero-grad relative overflow-hidden rounded-[28px] p-5 text-white">
            <motion.div className="absolute -left-10 -top-10 size-40 rounded-full bg-secondary/50 blur-3xl" animate={{ x: [0, 30, 0] }} transition={{ duration: 6, repeat: Infinity }} />
            <Sparkles className="relative size-8 text-secondary" />
            <h2 className="relative mt-2 text-xl font-extrabold">سلام {s.firstName}، چطور کمکتان کنم؟</h2>
            <div className="relative mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-2xl bg-white/10 p-2"><b className="num block text-base">{eur(s.balance)}</b>موجودی</div>
              <div className="rounded-2xl bg-white/10 p-2"><b className="num block text-base">{fa(verifyPct(s))}٪</b>پروفایل</div>
              <div className="rounded-2xl bg-white/10 p-2"><b className="num block text-base">{next ? next.h.split('–')[0] : '—'}</b>قرار بعدی · {DAYS[0]}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TOPICS.map((x, i) => (
              <motion.button key={x.q} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} onClick={() => ask(x.q)} className="flex items-start gap-2 rounded-3xl border bg-card p-3 text-start text-sm font-medium shadow-sm active:scale-95">
                <x.icon className="size-5 shrink-0 text-primary" />{x.q}
              </motion.button>
            ))}
          </div>
          <Link to="/academy" className="flex items-center gap-2 rounded-3xl bg-accent p-3 text-sm text-accent-foreground"><GraduationCap className="size-5" />{t('آکادمی Vimos')}</Link>
        </motion.div>
      )}
      <div className="flex flex-1 flex-col gap-3 pt-2">
        {msgs.map((m, i) => <Bubble key={i} m={m} last={i === msgs.length - 1} onAsk={ask} />)}
        <AnimatePresence>
          {typing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-1 self-end rounded-3xl border bg-card px-4 py-3">
              {[0, 1, 2].map(k => <motion.i key={k} className="size-2 rounded-full bg-primary" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: k * 0.12 }} />)}
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={end} />
      </div>
      <form onSubmit={e => { e.preventDefault(); ask(q); }} className={cn('sticky bottom-24 mt-3 flex items-center gap-2 rounded-full border bg-card p-1.5 shadow-lg')}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('سؤالتان را بپرسید…')} aria-label="question" className="h-11 flex-1 bg-transparent px-4 outline-none" />
        <button aria-label="send" disabled={!q.trim()} className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"><ArrowUp className="size-5" /></button>
      </form>
    </Page>
  );
}
