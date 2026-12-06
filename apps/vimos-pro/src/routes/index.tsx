import { createFileRoute, Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ease } from '../components/ui-kit';

export const Route = createFileRoute('/')({ component: Welcome });

const SLIDES = [
  { t: 'درخواست‌های نزدیک شما', d: 'کارهایی که با مهارت و محدودهٔ شما جور است، مستقیم به دستتان می‌رسد.' },
  { t: 'پیشنهاد محرمانه بدهید', d: 'قیمتتان را خصوصی اعلام کنید؛ فقط مشتری آن را می‌بیند.' },
  { t: 'درآمد امن، برنامهٔ منظم', d: 'پرداخت از طریق پلتفرم و همهٔ مأموریت‌ها در یک تقویم.' },
];

function SlideImage({ i }: { i: number }) {
  const cls = 'absolute inset-0 h-full w-full object-cover';
  if (i === 0) return <img className={cls} alt="" src="https://images.fillout.com/947535/qmvrx8soqm/generated-images/d6ZSKGLvPc7Z7UVhr9MkKz/img_jTqAOGVu_GKMRkcU.jpg" />;
  if (i === 1) return <img className={cls} alt="" src="https://images.fillout.com/947535/qmvrx8soqm/generated-images/i4nAHmmJ6fJSZRnZqadUYp/img_B21fzcBr3bNoUgRk.jpg" />;
  return <img className={cls} alt="" src="https://images.fillout.com/947535/qmvrx8soqm/generated-images/barMLXKasvbhHcV2gtbD9E/img_fpo995cRz553Osf6.jpg" />;
}

function Welcome() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI(v => (v + 1) % SLIDES.length), 4200);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div className="relative mx-auto flex min-h-dvh max-w-md flex-col overflow-hidden bg-[hsl(165_60%_6%)] text-white">
      <AnimatePresence mode="sync">
        <motion.div
          key={i}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease }}
        >
          <SlideImage i={i} />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(165_60%_6%)] via-[hsl(165_60%_6%/0.55)] to-[hsl(165_60%_6%/0.2)]" />

      <div className="relative flex items-center justify-between px-6 pt-[max(env(safe-area-inset-top),24px)]">
        <div className="flex items-center gap-2">
          <motion.span
            className="grid size-10 place-items-center rounded-2xl bg-secondary text-secondary-foreground shadow-lg"
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Sparkles className="size-5" />
          </motion.span>
          <b className="num text-xl">Vimos Pro</b>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur">رن · فرانسه</span>
      </div>

      <div className="relative mt-auto px-6 pb-[max(env(safe-area-inset-bottom),24px)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease }}
          >
            <h1 className="text-[34px] font-extrabold leading-tight">{SLIDES[i].t}</h1>
            <p className="mt-3 text-white/75">{SLIDES[i].d}</p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex items-center gap-2">
          {SLIDES.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`اسلاید ${k + 1}`} className="h-6 py-2">
              <motion.span
                className="block h-1.5 rounded-full bg-white"
                animate={{ width: k === i ? 28 : 8, opacity: k === i ? 1 : 0.4 }}
                transition={{ duration: 0.4, ease }}
              />
            </button>
          ))}
          <button
            onClick={() => setPaused(p => !p)}
            aria-label={paused ? 'ادامه' : 'توقف'}
            className="ms-auto grid size-9 place-items-center rounded-full bg-white/10"
          >
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        </div>

        <div className="mt-6 grid gap-3">
          <Link
            to="/home"
            className="relative overflow-hidden rounded-full bg-secondary py-4 text-center font-bold text-secondary-foreground shadow-xl transition active:scale-[0.97]"
          >
            <motion.span
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
              animate={{ x: ['-150%', '350%'] }}
              transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.5 }}
            />
            <span className="relative">شروع کنید</span>
          </Link>
          <Link to="/home" className="rounded-full border border-white/25 py-4 text-center font-semibold backdrop-blur active:scale-[0.97]">
            ورود به حساب
          </Link>
        </div>
      </div>
    </div>
  );
}
