import { createFileRoute, Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Car, Check, CheckCircle2, ClipboardCheck, MessageCircle, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@project/components/ui/alert-dialog';
import { Button } from '@project/components/ui/button';
import { Checkbox } from '@project/components/ui/checkbox';
import { Card, Empty, Page, TopBar } from '../../components/ui-kit';
import { CHECKS, eur, STEPS, useStore, type Mission } from '../../lib/store';
import { cn } from '@project/components/lib/utils';
import { useT } from '../../lib/i18n';

export const Route = createFileRoute('/_app/missions/$id')({ component: MissionPage });

const ICONS = [ClipboardCheck, Car, Wrench, CheckCircle2];
const NEXT = ['در راه هستم', 'مأموریت را شروع می‌کنم', 'مأموریت را تمام می‌کنم'];

function MissionPage() {
  const { id } = Route.useParams();
  const { s, set } = useStore();
  const t = useT();
  const m = s.missions.find(x => x.id === id);
  if (!m) return <Page><TopBar title="مأموریت" back /><Empty icon={<ClipboardCheck className="size-6" />} title="مأموریت پیدا نشد" sub="ممکن است حذف شده باشد." /></Page>;
  const upd = (fn: (mm: Mission) => Mission) => set(x => ({ ...x, missions: x.missions.map(mm => (mm.id === id ? fn(mm) : mm)) }));
  const thread = s.threads.find(th => th.name === m.client);

  const advance = () => {
    const step = m.step + 1;
    upd(mm => ({ ...mm, step }));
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
      <Card className="mb-4">
        <b className="text-lg">{t(m.title)}</b>
        <p className="text-sm text-muted-foreground">{t(m.client)} · {t(m.when)} · {eur(m.price)}</p>
      </Card>

      {m.cancelled ? (
        <Empty icon={<ClipboardCheck className="size-6" />} title="مأموریت لغو شد" sub="مشتری مطلع شد." />
      ) : (
        <>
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
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button variant="ghost" className="h-12 rounded-full text-destructive">{t('لغو مأموریت')}</Button></AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>{t('مأموریت لغو شود؟')}</AlertDialogTitle><AlertDialogDescription>{t('مشتری مطلع می‌شود و این کار قابل بازگشت نیست.')}</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>{t('نگه داشتن')}</AlertDialogCancel><AlertDialogAction onClick={() => { upd(mm => ({ ...mm, cancelled: true })); toast(t('مأموریت لغو شد')); }}>{t('بله، لغو شود')}</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button onClick={advance} className="h-14 rounded-full text-base font-bold">{t(NEXT[m.step])}</Button>
              </>
            )}
          </div>
        </>
      )}
    </Page>
  );
}
