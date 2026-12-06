import { createFileRoute, Link, Outlet, useRouterState } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Briefcase, Home, MessageCircle, Sparkles, User } from 'lucide-react';
import { StoreProvider } from '../lib/store';
import { useT } from '../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app')({ ssr: false, component: AppLayout });

const TABS = [
  { to: '/home', label: 'خانه', icon: Home },
  { to: '/requests', label: 'درخواست‌ها', icon: Briefcase },
  null,
  { to: '/messages', label: 'پیام‌ها', icon: MessageCircle },
  { to: '/profile', label: 'پروفایل', icon: User },
] as const;

function AppLayout() {
  return <StoreProvider><Shell /></StoreProvider>;
}

function Shell() {
  const tr = useT();
  const path = useRouterState({ select: s => s.location.pathname });
  const active = TABS.findIndex(t => t && (path === t.to || path.startsWith(t.to + '/')));
  return (
    <>
      <div className="min-h-dvh bg-[radial-gradient(70%_40%_at_100%_0%,hsl(var(--secondary)/0.18),transparent),radial-gradient(60%_40%_at_0%_10%,hsl(var(--primary)/0.12),transparent)]">
        <Outlet />
      </div>
      <nav className="glass fixed inset-x-0 bottom-3 z-30 mx-auto grid h-16 w-[min(420px,calc(100%-24px))] grid-cols-5 items-center rounded-full border shadow-xl">
        {TABS.map((t, i) =>
          t ? (
            <Link key={t.to} to={t.to} className="relative grid h-full place-items-center content-center gap-0.5 text-[11px]">
              {active === i && (
                <motion.span layoutId="tab" className="absolute inset-1.5 rounded-full bg-primary/10" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
              )}
              <t.icon className={cn('relative size-5', active === i ? 'text-primary' : 'text-muted-foreground')} />
              <span className={cn('relative', active === i ? 'font-bold text-primary' : 'text-muted-foreground')}>{tr(t.label)}</span>
            </Link>
          ) : (
            <Link key="c" to="/assistant" aria-label="دستیار" className="mx-auto -mt-7 grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground shadow-[0_8px_24px_hsl(var(--secondary)/0.6)] ring-4 ring-background transition active:scale-90">
              <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 2.4, repeat: Infinity }}>
                <Sparkles className="size-6" />
              </motion.span>
            </Link>
          ),
        )}
      </nav>
    </>
  );
}
