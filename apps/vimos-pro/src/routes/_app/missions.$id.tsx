import { createFileRoute, Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { AlarmClock, BellRing, Car, Check, CheckCircle2, ClipboardCheck, LifeBuoy, MapPinCheck, MessageCircle, Wrench } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@project/components/ui/alert-dialog';
import { Button } from '@project/components/ui/button';
import { Checkbox } from '@project/components/ui/checkbox';
import { Card, Empty, Page, TopBar } from '../../components/ui-kit';
import { Countdown, RocketLaunch, split, useNow } from '../../components/mission-fx';
import { CHECKS, eur, fa, now, STEPS, useStore, type Mission } from '../../lib/store';
import { cn } from '@project/components/lib/utils';
import { useT } from '../../lib/i18n';

export const Route = createFileRoute('/_app/missions/$id')({ component: MissionPage });

const ICONS = [ClipboardCheck, Car, Wrench, CheckCircle2];
const NEXT = ['در راه هستم', 'مأموریت را شروع می‌کنم', 'مأموریت را تمام می‌کنم'];
const ALARMS: [number, string][] = [[15, '۱۵ دقیقه قبل'], [60, '۱ ساعت قبل'], [180, '۳ ساعت قبل'], [1440, '۱ روز قبل']];

function AlarmCard({ m, upd }: { m: Mission; upd: (fn: (mm: Mission) => Mission) => void }) {
  const t = useT();
  const nowMs = useNow(5000);
  const fired = useRef(false);
  useEffect(() => {
    if (!m.alarm || !m.at || fired.current || m.step > 0) return;
    if (nowMs >= m.at - m.alarm * 6e4) {
      fired.current = true;
      toast(`⏰ ${t(m.title)} · ${t('یادآور مأموریت')}`, { duration: 10000 });
      if ('Notification' in window && Notification.permission === 'granted') new Notification('Vimos Pro', { body: t(m.title) });
    }
  }, [nowMs, m, t]);
  const pick = (min: number) => {
    upd(mm => ({ ...mm, alarm: mm.alarm === min ? undefined : min }));
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission();
    toast.success(m.alarm === min ? t('یادآور خاموش شد') : `${t('یادآور تنظیم شد')} · ${t(ALARMS.find(a => a[0] === min)![1])}`);
  };
  return (
    <Card className="mb-4">
      <div className="mb-2 flex items-center gap-2">
        <motion.span animate={m.alarm ? { rotate: [0, -14, 14, 0] } : {}} transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2 }}><AlarmClock className={cn('size-5', m.alarm ? 'text-secondary' : 'text-muted-foreground')} /></motion.span>
        <b className="flex-1 text-sm">{t('آلارم یادآور')}</b>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {ALARMS.map(([v, l]) => (
          <button key={v} onClick={() => pick(v)} className={cn('h-10 rounded-2xl border text-[11px] font-semibold transition', m.alarm === v ? 'border-secondary bg-secondary text-white' : 'bg-card')}>{t(l)}</button>
        ))}
      </div>
    </Card>
  );
}

function OnTheWay({ m, upd, threadId }: { m: Mission; upd: (fn: (mm: Mission) => Mission) => void; threadId?: string }) {
  const t = useT();
  const { set } = useStore();
  const nowMs = useNow();
  const { h, m: mi, s } = split(nowMs - (m.departedAt ?? nowMs));
  const notify = () => {
    if (threadId) set(x => ({ ...x, threads: x.threads.map(th => (th.id === threadId ? { ...th, messages: [...th.messages, { from: 'me', text: '📍 سلام! من رسیدم و جلوی در هستم.', time: now() }] } : th)) }));
    upd(mm => ({ ...mm, notified: true }));
    toast.success(t('به مشتری خبر داده شد'));
  };
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className="flex items-center gap-3 p-4">
        <div className="relative grid size-12 place-items-center rounded-2xl bg-secondary/15 text-secondary">
          <motion.span animate={{ x: [-3, 3, -3] }} transition={{ duration: 1, repeat: Infinity }}><Car className="size-6" /></motion.span>
        </div>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground">{t('مدت در مسیر')}</p>
          <b className="num text-2xl" dir="ltr">{h > 0 && `${fa(h)}:`}{fa(String(mi).padStart(2, '0'))}:{fa(String(s).padStart(2, '0'))}</b>
        </div>
        <span className="text-xs text-muted-foreground">{fa(mi + h * 60)} {t('دقیقه')}</span>
      </div>
      <div className="h-1 overflow-hidden bg-muted"><motion.div className="h-full w-1/3 bg-secondary" animate={{ x: ['-100%', '300%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} /></div>
      <div className="p-3">
        {m.notified
          ? <p className="flex items-center justify-center gap-2 py-2 text-sm font-semibold text-primary"><Check className="size-4" />{t('مشتری مطلع شد که رسیدید')}</p>
          : <Button onClick={notify} variant="outline" className="h-12 w-full rounded-full border-secondary font-bold text-secondary"><MapPinCheck className="size-5" />{t('رسیدم · به مشتری خبر بده')}</Button>}
      </div>
    </motion.div>
  );
}

function CancelButton({ m, onCancel }: { m: Mission; onCancel: () => void }) {
  const t = useT();
  const late = !!m.at && m.at - Date.now() < 864e5;
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="ghost" className="h-12 rounded-full text-destructive">{t('لغو مأموریت')}</Button></AlertDialogTrigger>
      <AlertDialogContent className="rounded-3xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{t(late ? 'لغو مستقیم ممکن نیست' : 'مأموریت لغو شود؟')}</AlertDialogTitle>
          <AlertDialogDescription className="leading-7">
            {t(late
              ? 'کمتر از ۲۴ ساعت به شروع این مأموریت مانده است. طبق قوانین Vimos، لغو فقط تا ۲۴ ساعت قبل از شروع ممکن است. برای لغو باید به پشتیبانی اطلاع دهید تا مشتری را هماهنگ کنند. لغوهای دیرهنگام ممکن است روی امتیاز شما اثر بگذارد.'
              : 'لغو تا ۲۴ ساعت قبل از شروع بدون جریمه است. مشتری فوراً مطلع می‌شود و این کار قابل بازگشت نیست.')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('نگه داشتن')}</AlertDialogCancel>
          {late
            ? <AlertDialogAction asChild><Link to="/support"><LifeBuoy className="size-4" />{t('اطلاع به پشتیبانی')}</Link></AlertDialogAction>
            : <AlertDialogAction onClick={onCancel}>{t('بله، لغو شود')}</AlertDialogAction>}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function MissionPage() {
  const { id } = Route.useParams();
  const { s, set } = useStore();
  const t = useT();
  const [rocket, setRocket] = useState(false);
  const endRocket = useCallback(() => setRocket(false), []);
  const m = s.missions.find(x => x.id === id);
  if (!m) return <Page><TopBar title="مأموریت" back /><Empty icon={<ClipboardCheck className="size-6" />} title="مأموریت پیدا نشد" sub="ممکن است حذف شده باشد." /></Page>;
  const upd = (fn: (mm: Mission) => Mission) => set(x => ({ ...x, missions: x.missions.map(mm => (mm.id === id ? fn(mm) : mm)) }));
  const thread = s.threads.find(th => th.name === m.client);

  const advance = () => {
    const step = m.step + 1;
    upd(mm => ({ ...mm, step, ...(step === 1 ? { departedAt: Date.now(), notified: false } : {}) }));
    if (step === 1) setRocket(true);
    if (step === 3) {
      set(x => ({
        ...x,
        balance: x.balance + m.price,
        txs: [{ id: m.id + 'p', label: `${m.title} · ${m.client}`, amount: m.price, date: 'امروز' }, ...x.txs],
        threads: x.threads.map(th => (th.name === m.client ? { ...th, archived: true, online: false } : th)),
      }));
      toast.success(`${t('مأموریت انجام شد · به کیف پول اضافه شد')} (${eur(m.price)})`);
    }
  };

  return (
    <Page>
      <TopBar title="دستیار مأموریت" back />
      <RocketLaunch show={rocket} onDone={endRocket} />
      <div className="hero-grad relative mb-4 overflow-hidden rounded-[28px] p-5 text-white shadow-xl">
        <b className="text-lg">{t(m.title)}</b>
        <p className="mb-3 text-sm text-white/70">{t(m.client)} · {t(m.when)} · {eur(m.price)}</p>
        {m.step === 0 && !m.cancelled && m.at ? <Countdown at={m.at} /> : <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs"><BellRing className="size-3.5" />{t(STEPS[Math.min(m.step, 3)])}</span>}
      </div>

      {m.cancelled ? (
        <Empty icon={<ClipboardCheck className="size-6" />} title="مأموریت لغو شد" sub="مشتری مطلع شد." />
      ) : (
        <>
          {m.step === 0 && m.at && <AlarmCard m={m} upd={upd} />}
          {m.step === 1 && <OnTheWay m={m} upd={upd} threadId={thread?.id} />}
          <div className="relative grid gap-3">
            <div className="absolute bottom-8 start-[33px] top-8 w-0.5 bg-border" />
            {STEPS.map((label, i) => {
              const Icon = ICONS[i];
              const done = i < m.step, cur = i === m.step;
              return (
                <motion.div key={label} layout className={cn('relative flex items-center gap-3 rounded-3xl border bg-card p-3', cur && 'border-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.12)]', i > m.step && 'opacity-50')}>
                  <span className={cn('relative grid size-11 place-items-center rounded-2xl', done ? 'bg-primary text-primary-foreground' : cur ? 'bg-accent text-accent-foreground' : 'bg-muted')}>
                    {cur && <motion.span className="absolute inset-0 rounded-2xl border-2 border-primary" animate={{ scale: [1, 1.3], opacity: [0.8, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />}
                    {done ? <Check className="size-5" /> : <Icon className="size-5" />}
                  </span>
                  <b>{t(label)}</b>
                </motion.div>
              );
            })}
          </div>

          <h2 className="mb-2 mt-6 font-bold">{t('چک‌لیست')}</h2>
          <Card className="grid gap-1 p-2">
            {CHECKS.map((c, i) => (
              <label key={c} className="flex min-h-11 items-center gap-3 rounded-2xl px-2 hover:bg-muted/50">
                <Checkbox checked={m.checks[i]} onCheckedChange={v => upd(mm => ({ ...mm, checks: mm.checks.map((x, j) => (j === i ? !!v : x)) }))} />
                <span className={cn('text-sm', m.checks[i] && 'text-muted-foreground line-through')}>{t(c)}</span>
              </label>
            ))}
          </Card>

          <div className="mt-4 grid gap-2">
            {thread && (
              <Button asChild variant="outline" className="h-12 rounded-full">
                <Link to="/messages/$id" params={{ id: thread.id }}><MessageCircle className="size-4" /> {t('پیام به مشتری')}</Link>
              </Button>
            )}
            {m.step < 3 && (
              <>
                {m.step === 0 && <CancelButton m={m} onCancel={() => { upd(mm => ({ ...mm, cancelled: true })); toast(t('مأموریت لغو شد')); }} />}
                <Button onClick={advance} className="h-14 rounded-full text-base font-bold">{t(NEXT[m.step])}{m.step === 0 && ' 🚀'}</Button>
              </>
            )}
          </div>
        </>
      )}
    </Page>
  );
}
