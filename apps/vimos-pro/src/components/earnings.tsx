import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { eur, fa } from '../lib/store';
import { EARN } from '../lib/schedule';
import { useT } from '../lib/i18n';
import { cn } from '@project/components/lib/utils';

const R = [['week', 'هفته'], ['month', 'ماه'], ['year', 'سال']] as const;
const TREND = { week: 12, month: 18, year: 24 };

export function EarningsCard() {
  const t = useT();
  const [r, setR] = useState<keyof typeof EARN>('week');
  const data = EARN[r].map(d => ({ ...d, x: r === 'week' ? t(d.x) : fa(d.x) }));
  const total = EARN[r].reduce((a, b) => a + b.v, 0);
  return (
    <div className="hero-grad relative overflow-hidden rounded-[28px] p-5 text-white shadow-xl">
      <motion.div className="absolute -left-10 -top-10 size-40 rounded-full bg-secondary/40 blur-3xl" animate={{ x: [0, 30, 0], y: [0, 20, 0] }} transition={{ duration: 8, repeat: Infinity }} />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-white/70">{t('درآمد')} · {t(R.find(x => x[0] === r)![1])}</p>
          <motion.p key={r} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="num mt-1 text-4xl font-extrabold">{eur(total)}</motion.p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs"><TrendingUp className="size-3.5" /> {fa(TREND[r])}٪+</span>
      </div>
      <div className="relative mt-4 grid grid-cols-3 rounded-full bg-white/10 p-1 text-sm">
        {R.map(([k, l]) => (
          <button key={k} onClick={() => setR(k)} className={cn('relative h-8 rounded-full font-semibold', r === k ? 'text-[hsl(230_50%_14%)]' : 'text-white/80')}>
            {r === k && <motion.span layoutId="range" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative">{t(l)}</span>
          </button>
        ))}
      </div>
      <div className="relative mt-3 h-28" dir="ltr">
        <ResponsiveContainer>
          <BarChart data={data}>
            <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,.6)', fontSize: 11 }} axisLine={false} tickLine={false} interval={0} />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,.08)' }} formatter={(v: number) => eur(v)} contentStyle={{ borderRadius: 12, border: 'none', color: '#111' }} />
            <Bar key={r} dataKey="v" radius={[6, 6, 6, 6]} fill="hsl(40 100% 64%)" animationDuration={900} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
