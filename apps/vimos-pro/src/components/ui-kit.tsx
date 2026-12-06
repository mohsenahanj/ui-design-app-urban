import { Link, useRouter } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';
import { useT } from '../lib/i18n';

export const ease = [0.22, 1, 0.36, 1] as const;

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease }}
      className={cn('mx-auto w-full min-w-0 max-w-md px-5 pb-32 lg:max-w-4xl lg:px-10 lg:pb-12', className)}
    >
      {children}
    </motion.main>
  );
}

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="h"
      animate="s"
      variants={{ s: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}
    >
      {children}
    </motion.div>
  );
}

export function Item({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ h: { opacity: 0, y: 16 }, s: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } }}
    >
      {children}
    </motion.div>
  );
}

export function TopBar({ title, back, action }: { title: string; back?: boolean; action?: ReactNode }) {
  const router = useRouter();
  const t = useT();
  return (
    <header className="liquid sticky top-2 z-20 mb-4 flex items-center gap-3 rounded-[24px] border border-white/50 px-3 py-2.5 dark:border-white/10 mt-[max(env(safe-area-inset-top),8px)]">
      {back && (
        <button
          onClick={() => router.history.back()}
          aria-label="بازگشت"
          className="grid size-10 place-items-center rounded-full border bg-card transition active:scale-90"
        >
          <ChevronRight className="size-5 ltr:rotate-180" />
        </button>
      )}
      <h1 className={cn('flex-1 font-bold', back ? 'text-base' : 'text-2xl tracking-tight')}>{t(title)}</h1>
      {action}
    </header>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-3xl border bg-card p-4 shadow-sm', className)}>{children}</div>;
}

// Frosted-glass duotone icon: a solid colour blob peeks out behind a blurred glass tile.
export function GlassIcon({ icon, tone = 'green', size = 'md', className }: { icon: ReactNode; tone?: 'green' | 'orange' | 'lime'; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const blob = { green: 'bg-primary', orange: 'bg-secondary', lime: 'bg-[hsl(84_75%_48%)]' }[tone];
  const ink = { green: 'text-primary', orange: 'text-[hsl(21_90%_42%)]', lime: 'text-[hsl(100_60%_25%)]' }[tone];
  const box = { sm: 'size-9', md: 'size-11', lg: 'size-14' }[size];
  return (
    <span className={cn('relative isolate inline-grid shrink-0 place-items-center', box, className)}>
      <span className={cn('absolute -end-0.5 -top-0.5 size-[58%] rounded-[38%] opacity-90', blob)} />
      <span className={cn('absolute bottom-0 start-0 grid size-[86%] place-items-center rounded-[34%] border border-white/60 bg-white/45 dark:border-white/15 dark:bg-white/10 shadow-[inset_0_1px_0_rgb(255_255_255/0.8),0_6px_16px_-6px_rgb(0_0_0/0.25)] backdrop-blur-md [&_svg]:size-[46%] [&_svg]:stroke-[2.2]', ink)}>
        {icon}
      </span>
    </span>
  );
}

export function IconTile({ icon, className }: { icon: ReactNode; className?: string }) {
  return <GlassIcon icon={icon} className={className} />;
}

export function RowLink({ to, params, icon, title, sub, end }: {
  to: string; params?: Record<string, string>; icon: ReactNode; title: string; sub?: string; end?: ReactNode;
}) {
  return (
    <Link
      to={to}
      params={params as never}
      className="flex items-center gap-3 rounded-3xl border bg-card p-3.5 shadow-sm transition hover:border-primary/40 active:scale-[0.98]"
    >
      <IconTile icon={icon} />
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{title}</div>
        {sub && <div className="truncate text-xs text-muted-foreground">{sub}</div>}
      </div>
      {end ?? <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" />}
    </Link>
  );
}

export function Pill({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'warn' | 'ok' | 'bad' }) {
  const tones = {
    default: 'bg-muted text-muted-foreground',
    warn: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    ok: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    bad: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  };
  return <span className={cn('inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold', tones[tone])}>{children}</span>;
}

export function Progress({ value }: { value: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-muted">
      <motion.div
        className="h-full rounded-full bg-gradient-to-l from-secondary to-primary"
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.9, ease }}
      />
    </div>
  );
}

export function Empty({ icon, title, sub }: { icon: ReactNode; title: string; sub: string }) {
  const t = useT();
  return (
    <div className="grid justify-items-center gap-2 rounded-3xl border border-dashed p-8 text-center">
      <IconTile icon={icon} className="size-14" />
      <b>{t(title)}</b>
      <p className="text-sm text-muted-foreground">{t(sub)}</p>
    </div>
  );
}
