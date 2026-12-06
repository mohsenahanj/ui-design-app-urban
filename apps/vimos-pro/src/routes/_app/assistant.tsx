import { createFileRoute, Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Bot } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Page, TopBar } from '../../components/ui-kit';
import { useStore, verifyPct } from '../../lib/store';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/assistant')({ head: () => ({ meta: [{ title: 'دستیار · Vimos Pro' }] }), component: Assistant });

type M = { me: boolean; text: string; link?: { to: string; label: string } };
const QUICK = ['الان چه کار کنم؟', 'پرداخت‌ها چطور است؟', 'چطور درخواست بیشتری بگیرم؟'];

function Assistant() {
  const { s } = useStore();
  const [msgs, setMsgs] = useState<M[]>([{ me: false, text: 'سلام! من دستیار Vimos هستم. می‌توانم بگویم قدم بعدی شما چیست.' }]);
  const [typing, setTyping] = useState(false);
  const [q, setQ] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, typing]);

  const reply = (text: string): M => {
    if (/پرداخت|پول|برداشت/.test(text)) return { me: false, text: 'درآمد هر مأموریت پس از پایان به کیف پول شما می‌آید و می‌توانید آن را برداشت کنید.', link: { to: '/profile', label: 'کیف پول' } };
    if (/بیشتر|درخواست/.test(text)) return { me: false, text: 'پروفایل را کامل کنید، شعاع فعالیت را بزرگ‌تر کنید و در دسترس بمانید.', link: { to: '/requests', label: 'دیدن درخواست‌ها' } };
    if (verifyPct(s) < 100) return { me: false, text: 'اول مدارک بررسی را کامل کنید تا به همهٔ مأموریت‌ها دسترسی داشته باشید.', link: { to: '/profile', label: 'تکمیل مدارک' } };
    return { me: false, text: 'همه‌چیز آماده است! درخواست‌های تازه را ببینید و پیشنهاد بدهید.', link: { to: '/requests', label: 'درخواست‌ها' } };
  };
  const ask = (text: string) => {
    if (!text.trim()) return;
    setMsgs(m => [...m, { me: true, text }]);
    setQ(''); setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs(m => [...m, reply(text)]); }, 900);
  };

  return (
    <Page className="flex min-h-dvh flex-col">
      <TopBar title="دستیار" back />
      <div className="mb-4 grid place-items-center">
        <motion.span className="relative grid size-24 place-items-center rounded-[32px] bg-gradient-to-br from-primary to-secondary text-white shadow-xl" animate={{ y: [0, -8, 0] }} transition={{ duration: 3.5, repeat: Infinity }}>
          {[0, 1].map(k => <motion.span key={k} className="absolute inset-0 rounded-[32px] border-2 border-secondary" animate={{ scale: [1, 1.5], opacity: [0.6, 0] }} transition={{ duration: 2.6, repeat: Infinity, delay: k * 1.3 }} />)}
          <Bot className="size-11" />
        </motion.span>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <AnimatePresence initial={false}>
          {msgs.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cn('max-w-[85%] rounded-3xl px-4 py-2.5', m.me ? 'self-start bg-primary text-primary-foreground' : 'self-end border bg-card')}>
              {m.text}
              {m.link && <Link to={m.link.to} className="mt-2 block w-fit rounded-full bg-secondary px-3 py-1.5 text-sm font-bold text-secondary-foreground">{m.link.label}</Link>}
            </motion.div>
          ))}
          {typing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-1 self-end rounded-3xl border bg-card px-4 py-3">
              {[0, 1, 2].map(k => <motion.i key={k} className="size-2 rounded-full bg-muted-foreground" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: k * 0.15 }} />)}
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={end} />
      </div>
      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
        {QUICK.map(t => <button key={t} onClick={() => ask(t)} className="shrink-0 rounded-full border bg-card px-4 py-2 text-sm">{t}</button>)}
      </div>
      <form onSubmit={e => { e.preventDefault(); ask(q); }} className="mt-3 flex items-center gap-2 rounded-full border bg-card p-1.5">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="سؤالتان را بپرسید…" aria-label="سؤال" className="h-11 flex-1 bg-transparent px-4 outline-none" />
        <button aria-label="ارسال" className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground"><ArrowUp className="size-5" /></button>
      </form>
    </Page>
  );
}
