import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, GraduationCap, RotateCcw, Trophy, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@project/components/ui/button';
import { Card, Empty, Item, Page, Progress, Stagger, TopBar } from '../../components/ui-kit';
import { fa, MODULES, useStore } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/academy/$id')({ component: Lesson });

function Quiz({ id }: { id: string }) {
  const { s, set } = useStore();
  const t = useT();
  const m = MODULES.find(x => x.id === id)!;
  const total = m.quiz.length;
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<(number | null)[]>(m.quiz.map(() => null));
  const [shown, setShown] = useState(false);
  const best = s.quiz[id] ?? 0;
  const done = step >= total;
  const score = ans.filter((a, i) => a === m.quiz[i].ok).length;
  const restart = () => { setStep(0); setAns(m.quiz.map(() => null)); setShown(false); };
  const next = () => {
    if (step === total - 1) set(x => ({ ...x, quiz: { ...x.quiz, [id]: Math.max(score, x.quiz[id] ?? 0) } }));
    setShown(false); setStep(v => v + 1);
  };
  const q = m.quiz[step];
  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <GraduationCap className="size-5 text-primary" />
        <b className="flex-1">{t('آزمون')}</b>
        {best >= total && <span className="text-xs font-semibold text-primary">✓ {t('قبول شد')}</span>}
        {(step > 0 || done) && <button onClick={restart} className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold"><RotateCcw className="size-3.5" />{t('شروع مجدد')}</button>}
      </div>
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div key="r" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid justify-items-center gap-3 py-4 text-center">
            <motion.span initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', delay: 0.1 }} className={cn('grid size-20 place-items-center rounded-full', score === total ? 'bg-secondary text-white' : 'bg-muted text-muted-foreground')}><Trophy className="size-9" /></motion.span>
            <b className="num text-3xl">{fa(score)} / {fa(total)}</b>
            <p className="text-sm text-muted-foreground">{t(score === total ? 'عالی! آزمون را قبول شدید' : 'چند پاسخ نادرست است')}</p>
            <div className="grid w-full gap-1.5 text-start text-sm">
              {m.quiz.map((x, i) => (
                <div key={x.q} className="flex items-center gap-2 rounded-2xl bg-muted/60 p-2.5">
                  {ans[i] === x.ok ? <Check className="size-4 shrink-0 text-primary" /> : <X className="size-4 shrink-0 text-destructive" />}
                  <span className="flex-1">{t(x.q)}</span>
                </div>
              ))}
            </div>
            <Button className="mt-2 h-12 w-full rounded-full font-bold" onClick={restart}><RotateCcw className="size-4" />{t('شروع مجدد')}</Button>
          </motion.div>
        ) : (
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <div className="mb-3 flex items-center gap-3 text-xs text-muted-foreground"><span className="num">{fa(step + 1)} / {fa(total)}</span><div className="flex-1"><Progress value={((step + (shown ? 1 : 0)) / total) * 100} /></div></div>
            <p className="mb-3 font-semibold">{t(q.q)}</p>
            <div className="grid gap-2">
              {q.a.map((a, ai) => {
                const sel = ans[step] === ai;
                const right = shown && ai === q.ok;
                const wrong = shown && sel && ai !== q.ok;
                return (
                  <button key={a} disabled={shown} onClick={() => setAns(p => p.map((v, j) => (j === step ? ai : v)))}
                    className={cn('flex items-center gap-2 rounded-2xl border p-3.5 text-start text-sm transition', sel && !shown && 'border-primary bg-primary/10', right && 'border-primary bg-primary/10', wrong && 'border-destructive bg-destructive/10')}>
                    <span className="flex-1">{t(a)}</span>{right && <Check className="size-4 text-primary" />}{wrong && <X className="size-4 text-destructive" />}
                  </button>
                );
              })}
            </div>
            {shown
              ? <Button className="mt-4 h-12 w-full rounded-full font-bold" onClick={next}>{t(step === total - 1 ? 'دیدن نتیجه' : 'سؤال بعدی')}</Button>
              : <Button disabled={ans[step] === null} className="mt-4 h-12 w-full rounded-full font-bold" onClick={() => setShown(true)}>{t('ثبت پاسخ')}</Button>}
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function Gallery({ imgs }: { imgs: string[] }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 200, behavior: 'smooth' });
  const go = (d: number) => setOpen(v => (v === null ? v : (v + d + imgs.length) % imgs.length));
  return (
    <>
      <div className="mb-2 flex items-center">
        <p className="flex-1 text-sm font-semibold text-muted-foreground">{t('گالری')}</p>
        <button aria-label="prev" onClick={() => scroll(-1)} className="grid size-8 place-items-center rounded-full border bg-card"><ChevronLeft className="size-4" /></button>
        <button aria-label="next" onClick={() => scroll(1)} className="ms-1 grid size-8 place-items-center rounded-full border bg-card"><ChevronRight className="size-4" /></button>
      </div>
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-1 [touch-action:pan-x_pan-y]">
        {imgs.map((src, i) => (
          <button key={src} onClick={() => setOpen(i)} className="shrink-0 snap-start overflow-hidden rounded-2xl">
            <img src={src} alt="" loading="lazy" className="h-32 w-48 object-cover transition hover:scale-105" />
          </button>
        ))}
      </div>
      <AnimatePresence>
        {open !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4">
            <motion.img key={open} src={imgs[open].replace('w=900', 'w=1600')} alt="" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 60) go(i.offset.x < 0 ? 1 : -1); }}
              onClick={e => e.stopPropagation()} className="max-h-[80dvh] max-w-full rounded-2xl object-contain" />
            <button aria-label="close" onClick={() => setOpen(null)} className="absolute end-4 top-4 grid size-11 place-items-center rounded-full bg-white/15 text-white"><X className="size-5" /></button>
            <div className="absolute bottom-8 flex items-center gap-4 text-white" onClick={e => e.stopPropagation()}>
              <button aria-label="prev" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full bg-white/15"><ChevronLeft className="size-5" /></button>
              <span className="num text-sm">{fa(open + 1)} / {fa(imgs.length)}</span>
              <button aria-label="next" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full bg-white/15"><ChevronRight className="size-5" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Lesson() {
  const { id } = Route.useParams();
  const t = useT();
  const m = MODULES.find(x => x.id === id);
  if (!m) return <Page><TopBar title="آکادمی" back /><Empty icon={<GraduationCap className="size-6" />} title="درس پیدا نشد" sub="" /></Page>;
  const imgs = [m.img, ...MODULES.filter(x => x.id !== m.id).map(x => x.img)];
  return (
    <Page>
      <TopBar title={m.t} back />
      <Stagger className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Item className="min-w-0">
          <p className="mb-2 text-sm font-semibold text-muted-foreground">{t('ویدیو')}</p>
          <video src={m.video} poster={m.img} controls playsInline className="aspect-video w-full max-w-full rounded-3xl bg-black object-cover shadow-lg" />
        </Item>
        <Item className="min-w-0"><Card><p className="break-words leading-7">{t(m.body)}</p></Card></Item>
        <Item className="min-w-0"><Gallery imgs={imgs} /></Item>
        <Item className="min-w-0 lg:col-start-2 lg:row-span-3 lg:row-start-1"><Quiz key={m.id} id={m.id} /></Item>
      </Stagger>
    </Page>
  );
}
