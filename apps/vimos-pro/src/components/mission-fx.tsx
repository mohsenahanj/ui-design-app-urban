import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { fa } from '../lib/store';
import { useT } from '../lib/i18n';

export function useNow(ms = 1000) {
  const [n, setN] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setN(Date.now()), ms); return () => clearInterval(id); }, [ms]);
  return n;
}

export const split = (ms: number) => {
  const v = Math.max(0, ms);
  return { d: Math.floor(v / 864e5), h: Math.floor(v / 36e5) % 24, m: Math.floor(v / 6e4) % 60, s: Math.floor(v / 1e3) % 60 };
};

/** Line-art rocket that blasts off, with "great, let's go!" */
export function RocketLaunch({ show, onDone }: { show: boolean; onDone: () => void }) {
  const t = useT();
  useEffect(() => { if (!show) return; const id = setTimeout(onDone, 2600); return () => clearTimeout(id); }, [show, onDone]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onDone} className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-background/95 backdrop-blur">
          {Array.from({ length: 9 }, (_, i) => (
            <motion.span key={i} className="absolute h-10 w-[3px] rounded-full bg-foreground/70" style={{ left: `${10 + i * 10}%`, rotate: 35 }}
              initial={{ top: '-15%' }} animate={{ top: '115%' }} transition={{ duration: 0.7 + (i % 3) * 0.2, repeat: Infinity, delay: i * 0.08, ease: 'linear' }} />
          ))}
          <div className="relative grid justify-items-center gap-6">
            <motion.div initial={{ y: 80, scale: 0.6 }} animate={{ y: [80, 0, -6, 0, -700], x: [0, 0, 2, -2, 400], scale: [0.6, 1, 1, 1, 0.9] }} transition={{ duration: 2.5, times: [0, 0.25, 0.4, 0.55, 1], ease: 'easeIn' }}>
              <motion.svg width="150" height="150" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="rotate-[35deg] text-foreground" animate={{ x: [-1, 1, -1] }} transition={{ duration: 0.12, repeat: Infinity }}>
                <path d="M60 10c14 12 18 32 16 56H44c-2-24 2-44 16-56Z" fill="hsl(var(--card))" />
                <path d="M54 36c2 2 6 2 8 0" />
                <path d="M44 50 30 66v12l14-8" fill="hsl(var(--card))" /><path d="M76 50l14 16v12l-14-8" fill="hsl(var(--card))" />
                <rect x="38" y="44" width="10" height="38" rx="5" fill="hsl(var(--card))" /><rect x="72" y="44" width="10" height="38" rx="5" fill="hsl(var(--card))" />
                <rect x="41" y="52" width="4" height="5" fill="hsl(var(--secondary))" stroke="none" /><rect x="75" y="52" width="4" height="5" fill="hsl(var(--secondary))" stroke="none" />
                <path d="M52 66h16l-3 8H55Z" fill="hsl(var(--card))" />
                <motion.path d="M56 78c0 10 4 16 4 22 0-6 4-12 4-22" fill="hsl(var(--secondary))" stroke="hsl(var(--secondary))" animate={{ scaleY: [1, 1.5, 1] }} transition={{ duration: 0.2, repeat: Infinity }} style={{ originY: '78px' }} />
              </motion.svg>
            </motion.div>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="text-3xl font-black">{t('عالیه، بزن بریم! 🚀')}</motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="text-sm text-muted-foreground">{t('تایمر مسیر شروع شد')}</motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Countdown({ at }: { at: number }) {
  const t = useT();
  const now = useNow();
  const { d, h, m, s } = split(at - now);
  const cells: [number, string][] = d > 0 ? [[d, 'روز'], [h, 'ساعت'], [m, 'دقیقه'], [s, 'ثانیه']] : [[h, 'ساعت'], [m, 'دقیقه'], [s, 'ثانیه']];
  const text = at <= now ? t('زمان مأموریت رسیده') : d > 0 ? `${fa(d)} ${t('روز دیگر')}` : `${fa(h)} ${t('ساعت دیگر')}`;
  return (
    <div>
      <p className="text-sm text-white/75">{t('این مأموریت')} <b className="text-white">{text}</b></p>
      <div className="mt-2 flex gap-1.5" dir="ltr">
        {cells.map(([v, l]) => (
          <div key={l} className="grid min-w-14 justify-items-center rounded-2xl bg-white/12 px-2 py-1.5 backdrop-blur">
            <motion.b key={v} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="num text-2xl">{fa(String(v).padStart(2, '0'))}</motion.b>
            <span className="text-[10px] text-white/70">{t(l)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
