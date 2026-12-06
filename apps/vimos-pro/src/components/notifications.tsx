import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Bell, Briefcase, MessageCircle, Wallet } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import { TodayBrief } from './today-brief';
import { GlassIcon } from './ui-kit';
import { OPPS, eur, useStore } from '../lib/store';
import { useT } from '../lib/i18n';

/** Bell button; notifications and today's checklist open in a pop-up. */
export function NotificationsButton() {
  const { s, set } = useStore();
  const t = useT();
  const fresh = OPPS.filter(o => !s.seen.includes(o.id));
  const notes = [
    ...fresh.slice(0, 2).map(o => ({ to: `/requests/${o.id}`, icon: <Briefcase />, tone: 'orange' as const, title: t('درخواست تازه'), sub: `${t(o.title)} · ${eur(o.budget[0])}–${eur(o.budget[1])}` })),
    { to: '/messages', icon: <MessageCircle />, tone: 'green' as const, title: t('پیام‌ها'), sub: t('سلام! می‌توانید ابزارتان را بیاورید؟') },
    { to: '/wallet', icon: <Wallet />, tone: 'lime' as const, title: t('کیف پول'), sub: `${t('موجودی قابل برداشت')}: ${eur(s.balance)}` },
  ];
  return (
    <Popover onOpenChange={o => o && set(x => ({ ...x, readNotes: true }))}>
      <PopoverTrigger aria-label="notifications" className="relative grid size-11 place-items-center rounded-2xl border bg-card shadow-sm transition active:scale-90">
        <Bell className="size-5" />
        {!s.readNotes && (
          <span className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full bg-secondary text-[10px] font-bold text-white ring-2 ring-background">
            <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>{notes.length}</motion.span>
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="max-h-[75dvh] w-[min(380px,calc(100vw-24px))] overflow-y-auto rounded-3xl p-3">
        <b className="block px-1 pb-2">{t('اعلان‌ها')}</b>
        <div className="grid gap-1">
          {notes.map(n => (
            <Link key={n.to + n.title} to={n.to} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-muted">
              <GlassIcon icon={n.icon} tone={n.tone} size="sm" />
              <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{n.title}</p><p className="truncate text-xs text-muted-foreground">{n.sub}</p></div>
            </Link>
          ))}
        </div>
        <div className="mt-3"><TodayBrief /></div>
      </PopoverContent>
    </Popover>
  );
}
