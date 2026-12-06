import { createFileRoute, Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, CalendarDays, Lightbulb, Megaphone, History, MessageSquare, RotateCcw, ShieldCheck, Trash2, Sparkles, Tags, Wallet, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Page, TopBar } from '../../components/ui-kit';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { eur, fa, MODULES, OPPS, useStore, verifyPct, type AiMsg, type AiSession } from '../../lib/store';
import { APPTS, EARN } from '../../lib/schedule';
import { useL, useT } from '../../lib/i18n';

export const Route = createFileRoute('/_app/assistant')({ component: Assistant });

type S = ReturnType<typeof useStore>['s'];
type Tr = (k: string) => string;
type Lx = (fa: string, en: string, fr: string) => string;

const TOPICS: { q: string; icon: LucideIcon }[] = [
  { q: 'امروز چه برنامه‌ای دارم؟', icon: CalendarDays },
  { q: 'درآمدم چطور است؟', icon: Wallet },
  { q: 'قیمت‌هایم مناسب است؟', icon: Tags },
  { q: 'چطور درخواست بیشتری بگیرم؟', icon: Megaphone },
  { q: 'بررسی هویتم کجاست؟', icon: ShieldCheck },
  { q: 'یک نکتهٔ حرفه‌ای بده', icon: Lightbulb },
];
const TIPS: [string, string, string][] = [
  ['پیشنهادهایی که در ۱۵ دقیقهٔ اول ارسال می‌شوند ۳ برابر بیشتر پذیرفته می‌شوند.', 'Offers sent in the first 15 minutes are accepted 3× more often.', 'Les offres envoyées dans les 15 premières minutes sont 3× plus acceptées.'],
  ['یک عکس قبل و بعد از کار، امتیاز شما را به‌طور میانگین ۰٫۴ ستاره بالا می‌برد.', 'Before/after photos raise your rating by 0.4 stars on average.', 'Des photos avant/après augmentent votre note de 0,4 étoile en moyenne.'],
  ['در پیام پیشنهاد، مدت تقریبی کار را بنویسید؛ مشتری‌ها شفافیت را دوست دارند.', 'Mention the estimated duration in your offer; clients love clarity.', 'Indiquez la durée estimée dans votre offre ; les clients aiment la clarté.'],
];

// Answers are built at the moment of asking, in the current language, and saved.
function brain(text: string, s: S, t: Tr, L: Lx): AiMsg {
  const pct = verifyPct(s);
  const has = (...k: string[]) => k.some(x => text.toLowerCase().includes(x));
  if (has('برنامه', 'امروز', 'قرار', 'today', 'schedule', "aujourd", 'planning')) {
    const a = APPTS.filter(x => x.day === 0);
    return { me: false, text: a.length ? L(`امروز ${fa(a.length)} قرار دارید. اولی: ${t(a[0].title)} با ${t(a[0].client)} ساعت ${fa(a[0].h)}. لیست وسایل را بالای همین صفحه تیک بزنید.`, `You have ${a.length} appointments today. First: ${t(a[0].title)} with ${t(a[0].client)} at ${a[0].h}. Tick the prep list at the top.`, `Vous avez ${a.length} rendez-vous aujourd'hui. Premier : ${t(a[0].title)} avec ${t(a[0].client)} à ${a[0].h}. Cochez la liste en haut.`) : L('امروز قراری ندارید؛ زمان خوبی برای پیشنهاد دادن است.', 'No appointments today — a good time to send offers.', "Aucun rendez-vous aujourd'hui — idéal pour envoyer des offres."),
      stats: [[t('این هفته'), fa(APPTS.length)], [t('در انتظار'), fa(s.offers.filter(o => o.status === 'pending').length)]],
      acts: a.length ? [{ to: `/schedule/${a[0].id}`, label: 'جزئیات قرار' }] : [{ to: '/requests', label: 'درخواست‌ها' }], next: ['درآمدم چطور است؟', 'یک نکتهٔ حرفه‌ای بده'] };
  }
  if (has('درآمد', 'پول', 'پرداخت', 'برداشت', 'کیف', 'earn', 'money', 'wallet', 'revenu', 'argent')) {
    const w = EARN.week.reduce((a, b) => a + b.v, 0), m = EARN.month.reduce((a, b) => a + b.v, 0);
    return { me: false, text: L(`این هفته ${eur(w)} درآمد داشتید که ۱۲٪ بیشتر از هفتهٔ قبل است 🎉`, `You earned ${eur(w)} this week, 12% more than last week 🎉`, `Vous avez gagné ${eur(w)} cette semaine, +12 % 🎉`),
      stats: [[t('ماه'), eur(m)], [t('موجودی'), eur(s.balance)]], acts: [{ to: '/wallet', label: 'کیف پول' }], next: ['قیمت‌هایم مناسب است؟'] };
  }
  if (has('قیمت', 'خدمت', 'price', 'service', 'prix', 'tarif')) {
    const sv = s.services.filter(x => x.active);
    return { me: false, text: sv.length ? L(`${fa(sv.length)} خدمت فعال دارید. قیمت «${t(sv[0].name)}» (${eur(sv[0].price)}) نزدیک میانگین رن است. برای کارهای فوری ۱۰ تا ۱۵٪ بیشتر پیشنهاد دهید.`, `You have ${sv.length} active services. "${t(sv[0].name)}" at ${eur(sv[0].price)} is close to the Rennes average. Charge 10–15% more for urgent jobs.`, `${sv.length} services actifs. « ${t(sv[0].name)} » à ${eur(sv[0].price)} est proche de la moyenne à Rennes. +10–15 % pour l'urgent.`) : L('هنوز خدمتی تعریف نکرده‌اید.', "You haven't added services yet.", "Vous n'avez pas encore de services."),
      acts: [{ to: '/services', label: 'خدمات و قیمت' }], next: ['چطور درخواست بیشتری بگیرم؟'] };
  }
  if (has('بیشتر', 'تبلیغ', 'ستاره', 'more', 'promo', 'plus', 'star', 'étoile')) {
    return { me: false, text: L(`سه کار: ۱) بررسی هویت را کامل کنید (${fa(pct)}٪) ۲) شعاع را از ${fa(s.radius)} به ۲۰ کیلومتر برسانید ۳) یک تخفیف ویژه یا ستاره طلایی فعال کنید. ${fa(OPPS.length)} درخواست باز نزدیک شماست.`, `Three things: 1) finish verification (${pct}%) 2) raise your radius from ${s.radius} to 20 km 3) add a special offer or gold star. ${OPPS.length} open requests nearby.`, `Trois actions : 1) finir la vérification (${pct} %) 2) passer le rayon de ${s.radius} à 20 km 3) ajouter une offre spéciale ou une étoile. ${OPPS.length} demandes proches.`),
      acts: [{ to: '/promote', label: 'تبلیغات' }, { to: '/requests', label: 'درخواست‌ها' }], next: ['بررسی هویتم کجاست؟'] };
  }
  if (has('هویت', 'مدرک', 'بررسی', 'verif', 'document', 'identit')) {
    const missing = s.docs.filter(d => d === 0).length;
    return { me: false, text: pct === 100 ? L('پروفایل شما کاملاً تأیید شده ✅', 'Your profile is fully verified ✅', 'Profil entièrement vérifié ✅') : L(`${fa(pct)}٪ کامل است. ${fa(missing)} مدرک هنوز ارسال نشده. روی هر مدرک بزنید تا توضیح کامل ببینید.`, `${pct}% complete. ${missing} documents missing. Tap each one for details.`, `${pct} % complété. ${missing} documents manquants. Touchez-les pour les détails.`),
      acts: [{ to: '/profile', label: 'تکمیل مدارک' }, { to: '/academy', label: 'آکادمی' }], next: ['یک نکتهٔ حرفه‌ای بده'] };
  }
  if (has('آکادمی', 'آموزش', 'academy', 'académie', 'quiz')) {
    const n = MODULES.filter(m => (s.quiz[m.id] ?? 0) >= 2).length;
    return { me: false, text: L(`${fa(n)} از ۴ درس را قبول شده‌اید.`, `You passed ${n} of 4 lessons.`, `${n} leçons sur 4 réussies.`), acts: [{ to: '/academy', label: 'آکادمی' }] };
  }
  if (has('نکته', 'tip', 'conseil')) { const tip = TIPS[Math.floor(Math.random() * TIPS.length)]; return { me: false, text: '💡 ' + L(...tip), next: ['یک نکتهٔ دیگر', 'امروز چه برنامه‌ای دارم؟'] }; }
  return { me: false, text: L('متوجه شدم. برای این مورد تیم پشتیبانی کمکتان می‌کند، یا یکی از موضوعات را انتخاب کنید.', 'Got it. Our support team can help with that, or pick a topic.', "Compris. Le support peut vous aider, ou choisissez un sujet."), acts: [{ to: '/support', label: 'پشتیبانی' }], next: TOPICS.slice(0, 3).map(x => x.q) };
}

function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN(v => Math.min(v + 2, text.length)), 18); return () => clearInterval(id); }, [text]);
  return <>{text.slice(0, n)}</>;
}

function Bubble({ m, animate, last, onAsk }: { m: AiMsg; animate: boolean; last: boolean; onAsk: (q: string) => void }) {
  const t = useT();
  if (m.me) return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-[85%] self-start rounded-3xl rounded-ss-md bg-primary px-4 py-2.5 text-primary-foreground">{t(m.text)}</motion.div>;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex max-w-[92%] gap-2 self-end">
      <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white"><Sparkles className="size-4" /></span>
      <div className="grid gap-2">
        <div className="rounded-3xl rounded-se-md border bg-card px-4 py-2.5 leading-7 shadow-sm">{animate ? <Typed text={m.text} /> : m.text}</div>
        {m.stats && <div className="grid grid-cols-2 gap-2">{m.stats.map(([a, b]) => <div key={a} className="rounded-2xl bg-accent p-2.5 text-accent-foreground"><p className="text-[11px] opacity-70">{a}</p><b className="num">{b}</b></div>)}</div>}
        {m.acts && <div className="flex flex-wrap gap-2">{m.acts.map(a => <Link key={a.to} to={a.to} className="rounded-full bg-secondary px-3 py-1.5 text-sm font-bold text-secondary-foreground">{t(a.label)}</Link>)}</div>}
        {last && m.next && <div className="flex flex-wrap gap-1.5">{m.next.map(q => <button key={q} onClick={() => onAsk(q)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary">{t(q)}</button>)}</div>}
      </div>
    </motion.div>
  );
}

function Assistant() {
  const { s, set } = useStore();
  const t = useT();
  const L = useL();
  const [typing, setTyping] = useState(false);
  const [fresh, setFresh] = useState(-1);
  const [q, setQ] = useState('');
  const [histOpen, setHistOpen] = useState(false);
  const archive = (x: S): AiSession[] => x.chat.length ? [{ id: String(Date.now()), title: x.chat.find(m => m.me)?.text ?? '…', date: new Date().toLocaleDateString(x.lang === 'fa' ? 'fa-IR' : x.lang), msgs: x.chat }, ...x.history].slice(0, 30) : x.history;
  const newChat = () => { set(x => ({ ...x, history: archive(x), chat: [] })); setFresh(-1); };
  const openSession = (h: AiSession) => { set(x => ({ ...x, history: archive({ ...x, history: x.history.filter(y => y.id !== h.id) }), chat: h.msgs })); setFresh(-1); setHistOpen(false); };
  const end = useRef<HTMLDivElement>(null);
  const msgs = s.chat;
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs.length, typing]);
  const ask = (text: string) => {
    if (!text.trim() || typing) return;
    const asked = t(text);
    set(x => ({ ...x, chat: [...x.chat, { me: true, text: asked }] }));
    setQ(''); setTyping(true);
    setTimeout(() => {
      setTyping(false);
      set(x => { setFresh(x.chat.length); return { ...x, chat: [...x.chat, brain(asked, x, t, L)] }; });
    }, 700 + Math.random() * 500);
  };
  return (
    <Page className="flex min-h-dvh flex-col">
      <TopBar title="دستیار هوشمند" back action={
        <div className="flex gap-1.5">
          <button onClick={() => setHistOpen(true)} aria-label="history" className="relative grid size-10 place-items-center rounded-full border bg-card"><History className="size-4" />{!!s.history.length && <span className="absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-secondary text-[9px] font-bold text-white">{s.history.length}</span>}</button>
          {!!msgs.length && <button onClick={newChat} className="flex items-center gap-1 rounded-full border bg-card px-3 text-xs font-semibold"><RotateCcw className="size-3.5" />{t('گفتگوی تازه')}</button>}
        </div>} />
      <Sheet open={histOpen} onOpenChange={setHistOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[80dvh] max-w-lg overflow-y-auto rounded-t-[28px]">
          <SheetHeader><SheetTitle>{t('تاریخچهٔ گفتگوها')}</SheetTitle></SheetHeader>
          <div className="mt-4 grid gap-2">
            {s.history.map(h => (
              <div key={h.id} className="flex items-center gap-2 rounded-2xl border bg-card p-2">
                <button onClick={() => openSession(h)} className="flex min-w-0 flex-1 items-center gap-3 text-start">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"><MessageSquare className="size-4" /></span>
                  <span className="min-w-0"><b className="block truncate text-sm">{h.title}</b><span className="text-xs text-muted-foreground">{h.date} · {fa(h.msgs.length)} {t('پیام')}</span></span>
                </button>
                <button aria-label="delete" onClick={() => set(x => ({ ...x, history: x.history.filter(y => y.id !== h.id) }))} className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /></button>
              </div>
            ))}
            {!s.history.length && <p className="py-8 text-center text-sm text-muted-foreground">{t('هنوز گفتگوی قبلی ندارید.')}</p>}
          </div>
        </SheetContent>
      </Sheet>
      {!msgs.length && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 grid gap-4">
          <div className="hero-grad relative overflow-hidden rounded-[28px] p-5 text-white">
            <motion.div className="absolute -left-10 -top-10 size-40 rounded-full bg-secondary/50 blur-3xl" animate={{ x: [0, 30, 0] }} transition={{ duration: 6, repeat: Infinity }} />
            <Sparkles className="relative size-8 text-secondary" />
            <h2 className="relative mt-2 text-xl font-extrabold">{L(`سلام ${s.firstName}، چطور کمکتان کنم؟`, `Hi ${t(s.firstName)}, how can I help?`, `Bonjour ${t(s.firstName)}, comment puis-je aider ?`)}</h2>
            <div className="relative mt-4 grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-2xl bg-white/10 p-2"><b className="num block text-base">{eur(s.balance)}</b>{t('موجودی')}</div>
              <div className="rounded-2xl bg-white/10 p-2"><b className="num block text-base">{fa(verifyPct(s))}٪</b>{t('پروفایل')}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TOPICS.map((x, i) => (
              <motion.button key={x.q} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} onClick={() => ask(x.q)} className="flex items-start gap-2 rounded-3xl border bg-card p-3 text-start text-sm font-medium shadow-sm active:scale-95">
                <x.icon className="size-5 shrink-0 text-primary" />{t(x.q)}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
      <div className="flex flex-1 flex-col gap-3 pt-4">
        {msgs.map((m, i) => <Bubble key={i} m={m} animate={i === fresh} last={i === msgs.length - 1} onAsk={ask} />)}
        <AnimatePresence>
          {typing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-1 self-end rounded-3xl border bg-card px-4 py-3">
              {[0, 1, 2].map(k => <motion.i key={k} className="size-2 rounded-full bg-primary" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: k * 0.12 }} />)}
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={end} />
      </div>
      <form onSubmit={e => { e.preventDefault(); ask(q); }} className="sticky bottom-24 mt-3 lg:bottom-6 flex items-center gap-2 rounded-full border bg-card p-1.5 shadow-lg">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('سؤالتان را بپرسید…')} aria-label="question" className="h-11 flex-1 bg-transparent px-4 outline-none" />
        <button aria-label="send" disabled={!q.trim()} className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"><ArrowUp className="size-5 rtl:rotate-0" /></button>
      </form>
    </Page>
  );
}
