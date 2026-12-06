import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, ChevronDown, Headphones } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Card, Page, TopBar } from '../../components/ui-kit';
import { now, useStore } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/support')({ component: Support });

const FAQ = [
  ['پول من کی واریز می‌شود؟', 'پس از تأیید پایان مأموریت توسط مشتری، مبلغ ظرف ۲۴ ساعت در کیف پول شماست. برداشت به حساب بانکی ۱ تا ۳ روز کاری طول می‌کشد.'],
  ['چطور یک مأموریت را لغو کنم؟', 'از صفحهٔ مأموریت گزینهٔ لغو را بزنید. لغو کمتر از ۲۴ ساعت مانده ممکن است روی امتیاز شما اثر بگذارد.'],
  ['مشتری پاسخ نمی‌دهد، چه کنم؟', 'از طریق پیام‌ها تماس بگیرید. اگر تا ۳۰ دقیقه پاسخی نیامد، به پشتیبانی پیام بدهید.'],
];

function Support() {
  const { s, set } = useStore();
  const t = useT();
  const [q, setQ] = useState('');
  const [faq, setFaq] = useState<number | null>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [s.support.length]);
  const send = () => {
    const text = q.trim();
    if (!text) return;
    setQ('');
    set(x => ({ ...x, support: [...x.support, { from: 'me', text, time: now() }] }));
    setTimeout(() => set(x => ({ ...x, support: [...x.support, { from: 'team', text: 'پیامتان رسید ✅ یکی از همکاران ما به‌زودی پاسخ می‌دهد. شمارهٔ پیگیری: #' + Math.floor(1000 + Math.random() * 9000), time: now() }] })), 1200);
  };
  return (
    <Page className="flex min-h-dvh flex-col">
      <TopBar title="پشتیبانی" back />
      <Card className="mb-4 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground"><Headphones className="size-5" /></span>
        <div><b>{t('تیم Vimos')}</b><p className="text-xs text-muted-foreground">{t('معمولاً در کمتر از یک ساعت پاسخ می‌دهیم.')}</p></div>
      </Card>
      <h2 className="mb-2 font-bold">{t('سؤالات رایج')}</h2>
      <div className="mb-4 grid gap-2">
        {FAQ.map(([a, b], i) => (
          <button key={a} onClick={() => setFaq(faq === i ? null : i)} className="rounded-2xl border bg-card p-3 text-start">
            <span className="flex items-center gap-2 text-sm font-semibold"><span className="flex-1">{a}</span><ChevronDown className={cn('size-4 transition', faq === i && 'rotate-180')} /></span>
            <AnimatePresence>{faq === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pt-2 text-sm text-muted-foreground">{b}</motion.p>}</AnimatePresence>
          </button>
        ))}
      </div>
      <h2 className="mb-2 font-bold">{t('پیام به پشتیبانی')}</h2>
      <div className="flex flex-1 flex-col gap-2">
        {s.support.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('max-w-[85%] rounded-3xl px-4 py-2.5 text-sm', m.from === 'me' ? 'self-start bg-primary text-primary-foreground' : 'self-end border bg-card')}>
            {m.text}<span className="num mt-1 block text-[10px] opacity-60">{m.time}</span>
          </motion.div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={e => { e.preventDefault(); send(); }} className="sticky bottom-24 mt-3 flex items-center gap-2 rounded-full border bg-card p-1.5 shadow-lg">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('پیامتان را بنویسید…')} aria-label="message" className="h-11 flex-1 bg-transparent px-4 outline-none" />
        <button aria-label="send" className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground"><ArrowUp className="size-5" /></button>
      </form>
    </Page>
  );
}
