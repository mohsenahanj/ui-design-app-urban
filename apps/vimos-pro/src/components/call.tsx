import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, PhoneOff, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@project/components/lib/utils';
import { useT } from '../lib/i18n';
import { fa } from '../lib/store';

export const mmss = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

/** Full-screen voice call (simulated: rings, then connects). */
export function CallScreen({ name, open, onEnd }: { name: string; open: boolean; onEnd: (seconds: number) => void }) {
  const t = useT();
  const [sec, setSec] = useState(-1);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  useEffect(() => {
    if (!open) return;
    setSec(-1); setMuted(false); setSpeaker(false);
    const ring = setTimeout(() => setSec(0), 2500);
    const tick = setInterval(() => setSec(v => (v >= 0 ? v + 1 : v)), 1000);
    return () => { clearTimeout(ring); clearInterval(tick); };
  }, [open]);
  const live = sec >= 0;
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} className="hero-grad fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-16 text-white">
          <div className="grid justify-items-center gap-2 text-center">
            <span className="text-sm text-white/60">{t('تماس صوتی')}</span>
            <h2 className="text-3xl font-extrabold">{name}</h2>
            <span className="num text-white/80">{live ? fa(mmss(sec)) : t('در حال برقراری تماس…')}</span>
          </div>
          <div className="relative grid size-40 place-items-center">
            {[0, 1, 2].map(i => (
              <motion.span key={i} className="absolute inset-0 rounded-full border-2 border-secondary" animate={{ scale: [1, 1.7], opacity: [0.6, 0] }} transition={{ duration: live ? 2.4 : 1.4, repeat: Infinity, delay: i * 0.5 }} />
            ))}
            <span className="grid size-32 place-items-center rounded-full bg-white/15 text-5xl font-black backdrop-blur">{name.charAt(0)}</span>
          </div>
          <div className="flex items-center gap-6">
            <Ctl on={muted} onClick={() => setMuted(v => !v)} label={t('بی‌صدا')}>{muted ? <MicOff /> : <Mic />}</Ctl>
            <button onClick={() => onEnd(Math.max(sec, 0))} aria-label="end" className="grid size-[72px] place-items-center rounded-full bg-red-500 shadow-[0_10px_30px_rgb(239_68_68/0.5)] transition active:scale-90"><PhoneOff className="size-7" /></button>
            <Ctl on={speaker} onClick={() => setSpeaker(v => !v)} label={t('بلندگو')}><Volume2 /></Ctl>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Ctl({ on, onClick, label, children }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="grid justify-items-center gap-1.5 text-xs text-white/75">
      <span className={cn('grid size-14 place-items-center rounded-full transition [&_svg]:size-6', on ? 'bg-white text-primary' : 'bg-white/15')}>{children}</span>
      {label}
    </button>
  );
}
