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
      className={cn('mx-auto w-full max-w-md px-5 pb-32', className)}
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
    <header className="glass sticky top-0 z-20 -mx-5 mb-4 flex items-center gap-3 px-5 pb-3 pt-[max(env(safe-area-inset-top),20px)]">
      {back && (
        <button
          onClick={() => router.history.back()}
          aria-label="بازگشت"
          className="grid size-10 place-items-center rounded-full border bg-card transition active:scale-90"
        >
          <ChevronRight className="size-5 ltr:rotate-180" />
        </button>
      )}
      <h1 className={cn('flex-1 font-bold', back ? 'text-base' : 'text-2xl tracking-tight')}>{title}</h1>
      {action}
    </header>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-3xl border bg-card p-4 shadow-sm', className)}>{children}</div>;
}

export function IconTile({ icon, className }: { icon: ReactNode; className?: string }) {
  return (
    <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground', className)}>
      {icon}
    </span>
  );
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
