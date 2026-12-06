import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { eur, fa } from '../lib/store';
import { EARN } from '../lib/schedule';
import { useL, useT } from '../lib/i18n';
import { cn } from '@project/components/lib/utils';

const R = [['week', 'هفته'], ['month', 'ماه'], ['year', 'سال']] as const;
const TREND = { week: 12, month: 18, year: 24 };
export const MONTHS: [string, string, string][] = [['ژانویه', 'Jan', 'janv.'], ['فوریه', 'Feb', 'févr.'], ['مارس', 'Mar', 'mars'], ['آوریل', 'Apr', 'avr.'], ['مه', 'May', 'mai'], ['ژوئن', 'Jun', 'juin'], ['ژوئیه', 'Jul', 'juil.'], ['اوت', 'Aug', 'août'], ['سپتامبر', 'Sep', 'sept.'], ['اکتبر', 'Oct', 'oct.'], ['نوامبر', 'Nov', 'nov.'], ['دسامبر', 'Dec', 'déc.']];
const CUR = 11;

function MonthPicker({ m, setM }: { m: number; setM: (i: number) => void }) {
  const L = useL();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector<HTMLElement>(`[data-m="${m}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [m]);
  return (
    <div ref={ref} className="no-scrollbar relative mt-3 flex snap-x gap-1.5 overflow-x-auto" dir="ltr">
      {MONTHS.map((x, i) => (
        <button key={i} data-m={i} disabled={i > CUR} onClick={() => setM(i)} className={cn('shrink-0 snap-center rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-30', m === i ? 'bg-secondary text-white' : 'bg-white/10 text-white/80')}>{L(...x)}</button>
      ))}
    </div>
  );
}

export function EarningsCard() {
  const t = useT();
  const L = useL();
  const [r, setR] = useState<'week' | 'month' | 'year'>('week');
  const [mo, setMo] = useState(CUR);
  const src = r === 'month' ? EARN.months[mo].map((v, w) => ({ x: `${t('هفته')} ${fa(w + 1)}`, v })) : r === 'year' ? EARN.year.map((d, i) => ({ ...d, x: L(...MONTHS[i]) })) : EARN.week.map(d => ({ ...d, x: t(d.x) }));
  const data = src;
  const total = src.reduce((a, b) => a + b.v, 0);
  return (
    <div className="hero-grad relative overflow-hidden rounded-[28px] p-5 text-white shadow-xl">
      <motion.div className="absolute -left-10 -top-10 size-40 rounded-full bg-secondary/40 blur-3xl" animate={{ x: [0, 30, 0], y: [0, 20, 0] }} transition={{ duration: 8, repeat: Infinity }} />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-white/70">{t('درآمد')} · {r === 'month' ? L(...MONTHS[mo]) : t(R.find(x => x[0] === r)![1])}</p>
          <motion.p key={r + mo} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="num mt-1 text-4xl font-extrabold">{eur(total)}</motion.p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs"><TrendingUp className="size-3.5" /> {fa(TREND[r])}٪+</span>
      </div>
      <div className="relative mt-4 grid grid-cols-3 rounded-full bg-white/10 p-1 text-sm">
        {R.map(([k, l]) => (
          <button key={k} onClick={() => setR(k)} className={cn('relative h-8 rounded-full font-semibold', r === k ? 'text-[hsl(165_60%_10%)]' : 'text-white/80')}>
            {r === k && <motion.span layoutId="range" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative">{t(l)}</span>
          </button>
        ))}
      </div>
      {r === 'month' && <MonthPicker m={mo} setM={setMo} />}
      <div className="no-scrollbar relative mt-3 overflow-x-auto" dir="ltr">
       <div className="h-28" style={{ minWidth: r === 'year' ? 560 : undefined }}>
        <ResponsiveContainer>
          <BarChart data={data} onClick={e => { if (r === 'year' && e?.activeTooltipIndex != null) { setMo(Number(e.activeTooltipIndex)); setR('month'); } }}>
            <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,.6)', fontSize: 11 }} axisLine={false} tickLine={false} interval={0} />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,.08)' }} formatter={(v: number) => eur(v)} contentStyle={{ borderRadius: 12, border: 'none', color: '#111' }} />
            <Bar key={r + mo} dataKey="v" className="cursor-pointer" radius={[6, 6, 6, 6]} fill="hsl(21 100% 58%)" animationDuration={900} />
          </BarChart>
        </ResponsiveContainer>
       </div>
      </div>
    </div>
  );
}
