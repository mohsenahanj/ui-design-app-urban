import { createFileRoute, Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Bell, CalendarCheck, MapPin, ShieldCheck, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis } from 'recharts';
import { toast } from 'sonner';
import { Switch } from '@project/components/ui/switch';
import { Card, Item, Page, Progress, RowLink, Stagger } from '../../components/ui-kit';
import { eur, fa, OPPS, useStore, verifyPct } from '../../lib/store';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/home')({ head: () => ({ meta: [{ title: 'خانه · Vimos Pro' }] }), component: HomePage });

const EARN = [60, 0, 120, 90, 150, 60, 180, 120].map((v, i) => ({ w: fa(i + 1), v }));
const DAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const EVENTS: Record<number, { h: string; t: string }[]> = {
  1: [{ h: '۱۰:۰۰–۱۲:۰۰', t: 'نظافت آپارتمان · مارک' }],
  3: [{ h: '۱۷:۰۰–۱۸:۰۰', t: 'نصب ویندوز · هوگو' }],
  0: [{ h: '۱۴:۰۰–۱۶:۰۰', t: 'مونتاژ مبلمان · سوفی' }],
};

function HomePage() {
  const { s, set } = useStore();
  const [day, setDay] = useState(0);
  const pct = verifyPct(s);
  return (
    <Page>
      <header className="flex items-center justify-between pt-[max(env(safe-area-inset-top),24px)] pb-4">
        <div>
          <p className="text-sm text-muted-foreground">سلام 👋</p>
          <h1 className="text-2xl font-extrabold">{s.name}</h1>
        </div>
        <button onClick={() => toast('اعلان تازه‌ای ندارید')} aria-label="اعلان‌ها" className="relative grid size-11 place-items-center rounded-full border bg-card">
          <Bell className="size-5" />
          <span className="absolute right-3 top-2.5 size-2 rounded-full bg-secondary" />
        </button>
      </header>

      <Stagger className="grid gap-4">
        <Item>
          <div className="hero-grad relative overflow-hidden rounded-[28px] p-5 text-white shadow-xl">
            <motion.div className="absolute -left-10 -top-10 size-40 rounded-full bg-secondary/40 blur-3xl" animate={{ x: [0, 30, 0], y: [0, 20, 0] }} transition={{ duration: 8, repeat: Infinity }} />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm text-white/70">درآمد قابل برداشت</p>
                <p className="num mt-1 text-4xl font-extrabold">{eur(s.balance)}</p>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs"><TrendingUp className="size-3.5" /> ۱۸٪+</span>
            </div>
            <div className="relative mt-3 h-24" dir="ltr">
              <ResponsiveContainer>
                <BarChart data={EARN}>
                  <XAxis dataKey="w" tick={{ fill: 'rgba(255,255,255,.6)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Bar dataKey="v" radius={[6, 6, 6, 6]} fill="hsl(40 100% 64%)" animationDuration={1200} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <Link to="/profile" hash="wallet" className="relative mt-2 inline-block rounded-full bg-white px-4 py-2 text-sm font-bold text-[hsl(230_50%_14%)]">کیف پول</Link>
          </div>
        </Item>

        <Item>
          <Card className="flex items-center gap-3">
            <span className={cn('relative grid size-11 place-items-center rounded-2xl', s.available ? 'bg-emerald-500/15 text-emerald-600' : 'bg-muted text-muted-foreground')}>
              {s.available && <motion.span className="absolute inset-0 rounded-2xl border-2 border-emerald-500" animate={{ scale: [1, 1.35], opacity: [0.7, 0] }} transition={{ duration: 1.8, repeat: Infinity }} />}
              <CalendarCheck className="size-5" />
            </span>
            <div className="flex-1">
              <b>{s.available ? 'آماده برای مأموریت' : 'در حالت توقف'}</b>
              <p className="text-xs text-muted-foreground">درخواست‌های نزدیک شما را دریافت می‌کنید.</p>
            </div>
            <Switch checked={s.available} onCheckedChange={v => { set(x => ({ ...x, available: v })); toast(v ? 'شما در دسترس هستید' : 'دریافت درخواست متوقف شد'); }} aria-label="در دسترس بودن" />
          </Card>
        </Item>

        {pct < 100 && (
          <Item>
            <Link to="/profile" hash="verify">
              <Card className="transition active:scale-[0.98]">
                <div className="mb-3 flex items-center gap-3">
                  <ShieldCheck className="size-5 text-primary" />
                  <b className="flex-1">تکمیل بررسی پروفایل</b>
                  <span className="num font-bold text-primary">{fa(pct)}٪</span>
                </div>
                <Progress value={pct} />
              </Card>
            </Link>
          </Item>
        )}

        <Item>
          <Card>
            <b>برنامهٔ این هفته</b>
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {DAYS.map((d, i) => (
                <button key={d} onClick={() => setDay(i)} className={cn('relative grid h-16 place-items-center content-center gap-1 rounded-2xl text-xs transition', day === i ? 'text-primary-foreground' : 'bg-muted/60 text-muted-foreground')}>
                  {day === i && <motion.span layoutId="day" className="absolute inset-0 rounded-2xl bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                  <span className="relative">{d}</span>
                  <b className="num relative text-base">{fa(i + 6)}</b>
                  <span className={cn('relative size-1.5 rounded-full', EVENTS[i] ? (day === i ? 'bg-secondary' : 'bg-primary') : 'bg-transparent')} />
                </button>
              ))}
            </div>
            <div className="mt-3 grid gap-2">
              {(EVENTS[day] ?? []).map(e => (
                <motion.div key={e.t} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 rounded-2xl bg-accent p-3 text-accent-foreground">
                  <span className="num text-sm font-bold">{e.h}</span><span className="text-sm">{e.t}</span>
                </motion.div>
              ))}
              {!EVENTS[day] && <p className="text-sm text-muted-foreground">این روز آزاد است.</p>}
            </div>
          </Card>
        </Item>

        <Item className="flex items-center justify-between pt-2">
          <h2 className="text-lg font-bold">درخواست‌های تازه</h2>
          <Link to="/requests" className="text-sm font-semibold text-primary">دیدن همه</Link>
        </Item>
        {OPPS.slice(0, 3).map(o => (
          <Item key={o.id}>
            <RowLink to="/requests/$id" params={{ id: o.id }} icon={<MapPin className="size-5" />} title={o.title} sub={`${o.area} · ${o.when} · ${o.budget}`} />
          </Item>
        ))}
      </Stagger>
    </Page>
  );
}
