import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, Play, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { cn } from '@project/components/lib/utils';
import { fa } from '../lib/store';
import { useT } from '../lib/i18n';

export type Media = { type: 'img' | 'video'; src: string; poster?: string };
const MAX_VIDEO = 10;

/** Clips videos to 10 seconds. */
function Clip({ m, className, autoPlay }: { m: Media; className?: string; autoPlay?: boolean }) {
  return (
    <video src={m.src} poster={m.poster} playsInline controls autoPlay={autoPlay} className={className}
      onTimeUpdate={e => { const v = e.currentTarget; if (v.currentTime >= MAX_VIDEO) { v.pause(); v.currentTime = 0; } }} />
  );
}

/** Swipeable slider; tap opens full screen. */
export function MediaSlider({ items, label }: { items: Media[]; label?: string }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const go = (d: number) => setI(v => (v + d + items.length) % items.length);
  const m = items[i];
  return (
    <>
      <div className="relative mb-4 overflow-hidden rounded-[28px] bg-black shadow-lg">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 50) go(info.offset.x < 0 ? 1 : -1); }}
            onClick={() => m.type === 'img' && setOpen(true)} className="aspect-[4/3] cursor-zoom-in">
            {m.type === 'img' ? <img src={m.src} alt="" draggable={false} className="size-full object-cover" /> : <Clip m={m} className="size-full object-cover" />}
          </motion.div>
        </AnimatePresence>
        {label && <span className="pointer-events-none absolute start-3 top-3 rounded-full bg-black/55 px-3 py-1 text-xs text-white backdrop-blur">{label}</span>}
        <button aria-label="fullscreen" onClick={() => setOpen(true)} className="absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur"><Expand className="size-4" /></button>
        {items.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {items.map((x, k) => (
              <button key={k} aria-label={`slide ${k + 1}`} onClick={() => setI(k)} className={cn('grid h-2 place-items-center rounded-full bg-white/60 transition-all', k === i ? 'w-6 bg-white' : 'w-2')}>
                {x.type === 'video' && k !== i && <Play className="size-1.5 fill-black" />}
              </button>
            ))}
          </div>
        )}
      </div>
      {items.length > 1 && (
        <div className="no-scrollbar -mt-2 mb-4 flex gap-2 overflow-x-auto">
          {items.map((x, k) => (
            <button key={k} onClick={() => setI(k)} className={cn('relative h-14 w-20 shrink-0 overflow-hidden rounded-xl ring-2 transition', k === i ? 'ring-secondary' : 'opacity-60 ring-transparent')}>
              <img src={x.poster ?? x.src} alt="" className="size-full object-cover" />
              {x.type === 'video' && <span className="absolute inset-0 grid place-items-center bg-black/30 text-white"><Play className="size-4 fill-white" /><span className="num absolute bottom-0.5 end-1 text-[9px]">0:{MAX_VIDEO}</span></span>}
            </button>
          ))}
        </div>
      )}
      <Viewer items={items} index={open ? i : null} onIndex={setI} onClose={() => setOpen(false)} hint={t('ویدیو حداکثر ۱۰ ثانیه')} />
    </>
  );
}

export function Viewer({ items, index, onIndex, onClose, hint }: { items: Media[]; index: number | null; onIndex: (i: number) => void; onClose: () => void; hint?: string }) {
  const ref = useRef(0);
  if (index !== null) ref.current = index;
  const go = (d: number) => index !== null && onIndex((index + d + items.length) % items.length);
  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4">
          <motion.div key={index} initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={e => e.stopPropagation()}
            drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 60) go(i.offset.x < 0 ? 1 : -1); }}>
            {items[index].type === 'img'
              ? <img src={items[index].src.replace('w=900', 'w=1600')} alt="" draggable={false} className="max-h-[80dvh] max-w-full rounded-2xl object-contain" />
              : <Clip m={items[index]} autoPlay className="max-h-[80dvh] max-w-full rounded-2xl" />}
          </motion.div>
          <button aria-label="close" onClick={onClose} className="absolute end-4 top-4 grid size-11 place-items-center rounded-full bg-white/15 text-white"><X className="size-5" /></button>
          {items[index].type === 'video' && hint && <span className="absolute top-6 rounded-full bg-white/15 px-3 py-1 text-xs text-white">{hint}</span>}
          {items.length > 1 && (
            <div className="absolute bottom-8 flex items-center gap-4 text-white" onClick={e => e.stopPropagation()}>
              <button aria-label="prev" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full bg-white/15"><ChevronLeft className="size-5" /></button>
              <span className="num text-sm">{fa(index + 1)} / {fa(items.length)}</span>
              <button aria-label="next" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full bg-white/15"><ChevronRight className="size-5" /></button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
