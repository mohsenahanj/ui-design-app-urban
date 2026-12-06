import { createFileRoute, Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Bell, CalendarCheck, ChevronLeft, GraduationCap, LifeBuoy, MapPin, Megaphone, ShieldCheck, Tags, Wallet } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Switch } from '@project/components/ui/switch';
import { Card, Item, Page, Progress, RowLink, Stagger } from '../../components/ui-kit';
import { EarningsCard } from '../../components/earnings';
import { TodayBrief } from '../../components/today-brief';
import { eur, fa, MODULES, OPPS, useStore, verifyPct } from '../../lib/store';
import { APPTS, DAYS } from '../../lib/schedule';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/home')({ head: () => ({ meta: [{ title: 'Vimos Pro' }] }), component: HomePage });

const TOOLS = [
  { to: '/services', label: 'خدمات و قیمت', icon: Tags },
  { to: '/promote', label: 'تبلیغات', icon: Megaphone },
  { to: '/support', label: 'پشتیبانی', icon: LifeBuoy },
] as const;

function HomePage() {
  const { s, set } = useStore();
  const t = useT();
  const pct = verifyPct(s);
  const passed = MODULES.filter(m => (s.quiz[m.id] ?? 0) >= 2).length;
  return (
    <Page>
      <header className="flex items-center justify-between pb-4 pt-[max(env(safe-area-inset-top),24px)]">
        <div>
          <p className="text-sm text-muted-foreground">{t('سلام 👋')}</p>
          <h1 className="text-2xl font-extrabold">{t(s.firstName)} {t(s.lastName)}</h1>
        </div>
        <button onClick={() => toast(t('اعلان تازه‌ای ندارید'))} aria-label="notifications" className="relative grid size-11 place-items-center rounded-full border bg-card">
          <Bell className="size-5" />
          <span className="absolute right-3 top-2.5 size-2 rounded-full bg-secondary" />
        </button>
      </header>

      <Stagger className="grid gap-4">
        <Item><TodayBrief /></Item>
        <Item><EarningsCard /></Item>

        <Item>
          <Link to="/wallet">
            <Card className="flex items-center gap-3 transition active:scale-[0.98]">
              <span className="grid size-11 place-items-center rounded-2xl bg-secondary/20 text-secondary-foreground"><Wallet className="size-5" /></span>
              <div className="flex-1"><p className="text-xs text-muted-foreground">{t('موجودی قابل برداشت')}</p><b className="num text-xl">{eur(s.balance)}</b></div>
              <span className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">{t('کیف پول')}</span>
            </Card>
          </Link>
        </Item>

        <Item>
          <Card className="flex items-center gap-3">
            <span className={cn('relative grid size-11 place-items-center rounded-2xl', s.available ? 'bg-emerald-500/15 text-emerald-600' : 'bg-muted text-muted-foreground')}>
              {s.available && <motion.span className="absolute inset-0 rounded-2xl border-2 border-emerald-500" animate={{ scale: [1, 1.35], opacity: [0.7, 0] }} transition={{ duration: 1.8, repeat: Infinity }} />}
              <CalendarCheck className="size-5" />
            </span>
            <div className="flex-1">
              <b>{t(s.available ? 'آماده برای مأموریت' : 'در حالت توقف')}</b>
              <p className="text-xs text-muted-foreground">{t('درخواست‌های نزدیک شما را دریافت می‌کنید.')}</p>
            </div>
            <Switch checked={s.available} onCheckedChange={v => { set(x => ({ ...x, available: v })); toast(t(v ? 'شما در دسترس هستید' : 'دریافت درخواست متوقف شد')); }} aria-label="available" />
          </Card>
        </Item>

        <Item>
          <div className="grid grid-cols-3 gap-2">
            {TOOLS.map(x => (
              <Link key={x.to} to={x.to} className="grid justify-items-center gap-1.5 rounded-3xl border bg-card p-3 text-center text-[11px] font-semibold shadow-sm transition active:scale-95">
                <span className="grid size-10 place-items-center rounded-2xl bg-accent text-accent-foreground"><x.icon className="size-5" /></span>
                {t(x.label)}
              </Link>
            ))}
          </div>
        </Item>

        {pct < 100 && (
          <Item>
            <Link to="/profile" hash="verify">
              <Card className="transition active:scale-[0.98]">
                <div className="mb-3 flex items-center gap-3">
                  <ShieldCheck className="size-5 text-primary" />
                  <b className="flex-1">{t('تکمیل بررسی پروفایل')}</b>
                  <span className="num font-bold text-primary">{fa(pct)}٪</span>
                </div>
                <Progress value={pct} />
              </Card>
            </Link>
          </Item>
        )}

        <Item>
          <Link to="/academy" className="hero-grad flex items-center gap-3 rounded-3xl p-4 text-white shadow-lg transition active:scale-[0.98]">
            <GraduationCap className="size-8 text-secondary" />
            <div className="flex-1"><b>{t('آکادمی Vimos')}</b><p className="text-xs text-white/70">{fa(passed)} {t('از ۴ درس')}</p></div>
            <ChevronLeft className="size-5 ltr:rotate-180" />
          </Link>
        </Item>

        <Item><WeekCard /></Item>

        <Item className="flex items-center justify-between pt-2">
          <h2 className="text-lg font-bold">{t('درخواست‌های تازه')}</h2>
          <Link to="/requests" className="text-sm font-semibold text-primary">{t('دیدن همه')}</Link>
        </Item>
        {OPPS.slice(0, 3).map(o => (
          <Item key={o.id}>
            <RowLink to="/requests/$id" params={{ id: o.id }} icon={<MapPin className="size-5" />} title={t(o.title)} sub={`${t(o.area)} · ${t(o.when)} · ${eur(o.budget[0])}–${eur(o.budget[1])}`} />
          </Item>
        ))}
      </Stagger>
    </Page>
  );
}

function WeekCard() {
  const t = useT();
  const [day, setDay] = useState(0);
  const list = APPTS.filter(a => a.day === day).sort((a, b) => a.h.localeCompare(b.h));
  return (
    <Card>
      <b>{t('برنامهٔ این هفته')}</b>
      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {DAYS.map((d, i) => (
          <button key={d} onClick={() => setDay(i)} className={cn('relative grid h-16 place-items-center content-center gap-1 rounded-2xl text-xs transition', day === i ? 'text-primary-foreground' : 'bg-muted/60 text-muted-foreground')}>
            {day === i && <motion.span layoutId="day" className="absolute inset-0 rounded-2xl bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
            <span className="relative">{t(d)}</span>
            <b className="num relative text-base">{fa(i + 6)}</b>
            <span className={cn('relative size-1.5 rounded-full', APPTS.some(a => a.day === i) ? (day === i ? 'bg-secondary' : 'bg-primary') : 'bg-transparent')} />
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-2">
        {list.map(e => (
          <motion.div key={e.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
            <Link to="/schedule/$id" params={{ id: e.id }} className="flex items-center gap-3 rounded-2xl bg-accent p-3 text-accent-foreground transition active:scale-[0.98]">
              <span className="num text-sm font-bold">{fa(e.h)}</span>
              <span className="flex-1 text-sm">{t(e.title)} · {t(e.client)}</span>
              <ChevronLeft className="size-4 ltr:rotate-180" />
            </Link>
          </motion.div>
        ))}
        {!list.length && <p className="text-sm text-muted-foreground">{t('این روز آزاد است.')}</p>}
      </div>
    </Card>
  );
}
