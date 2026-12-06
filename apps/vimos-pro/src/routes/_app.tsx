import { createFileRoute, Link, Outlet, useRouterState } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Briefcase, GraduationCap, Home, LifeBuoy, Megaphone, MessageCircle, Sparkles, Tags, User, Wallet } from 'lucide-react';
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
const MORE = [
  { to: '/wallet', label: 'کیف پول', icon: Wallet },
  { to: '/services', label: 'خدمات و قیمت', icon: Tags },
  { to: '/promote', label: 'تبلیغات', icon: Megaphone },
  { to: '/academy', label: 'آکادمی', icon: GraduationCap },
  { to: '/support', label: 'پشتیبانی', icon: LifeBuoy },
] as const;

const isOn = (path: string, to: string) => path === to || path.startsWith(to + '/');

function AppLayout() {
  return <StoreProvider><Shell /></StoreProvider>;
}

function Shell() {
  const path = useRouterState({ select: s => s.location.pathname });
  return (
    <>
      <div className="min-h-dvh bg-[radial-gradient(60%_35%_at_100%_0%,hsl(var(--secondary)/0.12),transparent),radial-gradient(60%_40%_at_0%_10%,hsl(var(--primary)/0.10),transparent)] lg:ps-72">
        <Outlet />
      </div>
      <Sidebar path={path} />
      <BottomBar path={path} />
    </>
  );
}

function BottomBar({ path }: { path: string }) {
  const tr = useT();
  const active = TABS.findIndex(t => t && isOn(path, t.to));
  return (
    <>
    <div className="bottom-fade pointer-events-none fixed inset-x-0 bottom-0 z-20 h-28 lg:hidden" />
    <nav className="liquid fixed inset-x-0 bottom-3 z-30 mx-auto grid h-[68px] w-[min(420px,calc(100%-24px))] grid-cols-5 items-center rounded-[26px] border border-white/50 dark:border-white/10 lg:hidden">
      {TABS.map((t, i) =>
        t ? (
          <Link key={t.to} to={t.to} className="relative grid h-full place-items-center content-center gap-1 text-[10.5px]">
            <motion.span animate={{ y: active === i ? -1 : 0 }} className={cn('relative grid size-9 place-items-center rounded-2xl transition-colors', active === i ? 'bg-primary/10 text-primary' : 'text-foreground/50')}>
              <t.icon className="size-[21px]" strokeWidth={active === i ? 2.3 : 1.8} />
            </motion.span>
            <span className={cn('relative', active === i ? 'font-bold text-primary' : 'text-foreground/50')}>{tr(t.label)}</span>
            {active === i && <motion.span layoutId="tabdot" className="absolute bottom-1 h-1 w-4 rounded-full bg-secondary" transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
          </Link>
        ) : (
          <Link key="c" to="/assistant" aria-label="دستیار" className="mx-auto -mt-8 grid size-[58px] place-items-center rounded-[20px] bg-gradient-to-br from-[hsl(28_100%_62%)] to-[hsl(14_95%_50%)] text-white shadow-[0_10px_28px_-4px_hsl(var(--secondary)/0.7),inset_0_1px_0_rgb(255_255_255/0.4)] ring-[5px] ring-background transition active:scale-90 rotate-45">
            <motion.span className="-rotate-45" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 2.4, repeat: Infinity }}>
              <Sparkles className="size-6" />
            </motion.span>
          </Link>
        ),
      )}
    </nav>
    </>
  );
}

function Sidebar({ path }: { path: string }) {
  const tr = useT();
  const Row = ({ to, label, icon: Icon }: { to: string; label: string; icon: typeof Home }) => {
    const on = isOn(path, to);
    return (
      <Link to={to} className={cn('relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition', on ? 'text-white' : 'text-white/55 hover:bg-white/5 hover:text-white')}>
        {on && <motion.span layoutId="side" className="absolute inset-0 rounded-2xl bg-white/10" transition={{ type: 'spring', stiffness: 450, damping: 36 }} />}
        {on && <motion.span layoutId="sidebar-dot" className="absolute -start-3 h-6 w-1 rounded-e-full bg-secondary" />}
        <Icon className="relative size-[18px]" strokeWidth={on ? 2.3 : 1.8} />
        <span className={cn('relative', on && 'font-bold')}>{tr(label)}</span>
      </Link>
    );
  };
  return (
    <aside className="nav-dark fixed inset-y-3 start-3 z-30 hidden w-[264px] flex-col rounded-[28px] border border-white/10 p-5 text-white lg:flex">
      <div className="mb-8 flex items-center gap-2.5 px-1">
        <span className="grid size-9 place-items-center rounded-xl bg-secondary font-black">V</span>
        <b className="num text-lg tracking-tight">Vimos <span className="text-secondary">Pro</span></b>
      </div>
      <nav className="grid gap-1">{TABS.filter(Boolean).map(t => <Row key={t!.to} {...t!} />)}</nav>
      <p className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/35">{tr('ابزارها')}</p>
      <nav className="grid gap-1">{MORE.map(t => <Row key={t.to} {...t} />)}</nav>
      <Link to="/assistant" className="mt-auto overflow-hidden rounded-3xl bg-gradient-to-br from-[hsl(28_100%_60%)] to-[hsl(14_95%_48%)] p-4 shadow-lg transition hover:brightness-110">
        <Sparkles className="size-6" />
        <b className="mt-2 block">{tr('دستیار هوشمند')}</b>
        <span className="text-xs text-white/80">{tr('سؤالتان را بپرسید…')}</span>
      </Link>
    </aside>
  );
}
