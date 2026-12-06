import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, CheckCheck, Phone, PhoneCall } from 'lucide-react';
import { CallScreen, mmss } from '../../components/call';
import { useEffect, useRef, useState } from 'react';
import { Empty, TopBar } from '../../components/ui-kit';
import { fa, now, useStore } from '../../lib/store';
import { cn } from '@project/components/lib/utils';
import { useT } from '../../lib/i18n';

export const Route = createFileRoute('/_app/messages/$id')({ component: ThreadPage });

function ThreadPage() {
  const { id } = Route.useParams();
  const { s, set } = useStore();
  const t = useT();
  const th = s.threads.find(x => x.id === id);
  const [text, setText] = useState('');
  const [calling, setCalling] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [th?.messages.length]);
  if (!th) return <div className="mx-auto max-w-md px-5"><TopBar title="گفتگو" back /><Empty icon={null} title="گفتگو پیدا نشد" sub="" /></div>;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    set(x => ({ ...x, threads: x.threads.map(th => (th.id === id ? { ...th, messages: [...th.messages, { from: 'me', text: text.trim(), time: now() }] } : th)) }));
    setText('');
  };

  const endCall = (sec: number) => {
    setCalling(false);
    set(x => ({ ...x, threads: x.threads.map(th => (th.id === id ? { ...th, messages: [...th.messages, { from: 'me', text: `📞 ${t('تماس صوتی')} · ${fa(mmss(sec))}`, time: now() }] } : th)) }));
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-28 lg:max-w-2xl lg:px-10">
      <TopBar title={th.name} back action={<div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{t(th.archived ? 'بایگانی‌شده' : th.online ? '● آنلاین' : 'آفلاین')}</span>{!th.archived && <button onClick={() => setCalling(true)} aria-label="call" className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition active:scale-90"><Phone className="size-4" /></button>}</div>} />
      <CallScreen name={th.name} open={calling} onEnd={endCall} />
      <div className="mb-3 rounded-2xl bg-accent px-3 py-2 text-sm text-accent-foreground">{t(th.project)}</div>
      <div className="flex flex-1 flex-col gap-2">
        <AnimatePresence initial={false}>
          {th.messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn('max-w-[80%] rounded-3xl px-4 py-2.5', m.from === 'me' ? 'self-start rounded-ee-md bg-primary text-primary-foreground' : 'self-end rounded-es-md border bg-card')}
            >
              {m.text.startsWith('📞') ? <span className="flex items-center gap-2 font-semibold"><PhoneCall className="size-4" />{m.text.slice(2)}</span> : t(m.text)}
              <span className="mt-1 flex items-center justify-end gap-1 text-[11px] opacity-70">{fa(m.time)}{m.from === 'me' && <CheckCheck className="size-3.5" />}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={end} />
      </div>
      {th.archived ? (
        <p className="mt-4 text-center text-sm text-muted-foreground">{t('مأموریت انجام شد؛ این گفتگو بایگانی شده است.')}</p>
      ) : (
        <form onSubmit={send} className="glass fixed inset-x-0 bottom-24 mx-auto flex w-[min(420px,calc(100%-24px))] lg:bottom-6 lg:start-72 lg:w-[min(640px,calc(100%-320px))] items-center gap-2 rounded-full border p-1.5 shadow-lg">
          <input value={text} onChange={e => setText(e.target.value)} placeholder={t('پیام شما…')} aria-label="پیام" className="h-11 flex-1 bg-transparent px-4 outline-none" />
          <button aria-label="ارسال" className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground transition active:scale-90"><ArrowUp className="size-5" /></button>
        </form>
      )}
    </div>
  );
}
