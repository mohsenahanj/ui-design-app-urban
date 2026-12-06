import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { BellRing, Check, ClipboardCheck } from 'lucide-react';
import { useStore, fa } from '../lib/store';
import { APPTS, PREP } from '../lib/schedule';
import { useT } from '../lib/i18n';
import { cn } from '@project/components/lib/utils';

/** Proactive "don't forget" card for today's appointments */
export function TodayBrief() {
  const { s, set } = useStore();
  const t = useT();
  const today = APPTS.filter(a => a.day === 0 && PREP[a.cat]);
  if (!today.length) return null;
  return (
    <div className="grid gap-3">
      {today.map((a, ai) => {
        const items = PREP[a.cat];
        const checks = s.prep[a.id] ?? items.map(() => false);
        const done = checks.filter(Boolean).length;
        const toggle = (i: number) => set(x => ({ ...x, prep: { ...x.prep, [a.id]: items.map((_, j) => (j === i ? !checks[j] : checks[j])) } }));
        return (
          <motion.div key={a.id} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ai * 0.1 }} className="overflow-hidden rounded-3xl border border-secondary/50 bg-card shadow-md">
            <div className="flex items-center gap-2 bg-secondary/20 px-4 py-2.5">
              <motion.span animate={{ rotate: [0, -15, 15, 0] }} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 2.5 }}><BellRing className="size-4 text-secondary-foreground" /></motion.span>
              <b className="flex-1 text-sm">{t('چیزهایی که امروز نباید فراموش کنی')}</b>
              <span className="num text-xs font-bold">{fa(done)}/{fa(items.length)}</span>
            </div>
            <div className="px-4 pt-2 text-sm"><b>{t(a.title)}</b> <span className="num text-muted-foreground">· {fa(a.h)} · {t(a.client)}</span></div>
            <div className="grid gap-1 p-2">
              {items.map((it, i) => (
                <button key={it} onClick={() => toggle(i)} className="flex items-center gap-3 rounded-2xl px-2 py-2 text-start text-sm hover:bg-muted/50">
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-full border-2 transition', checks[i] ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40')}>{checks[i] && <Check className="size-3.5" />}</span>
                  <span className={cn(checks[i] && 'text-muted-foreground line-through')}>{t(it)}</span>
                </button>
              ))}
            </div>
            {a.missionId && (
              <Link to="/missions/$id" params={{ id: a.missionId }} className="flex items-center justify-center gap-2 border-t py-2.5 text-sm font-semibold text-primary"><ClipboardCheck className="size-4" />{t('دستیار مأموریت را چک کن')}</Link>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
