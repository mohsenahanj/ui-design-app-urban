import { createFileRoute, Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, Euro, MapPin, MessageCircle, Navigation, StickyNote, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@project/components/ui/button';
import { Card, Empty, Item, Page, Stagger, TopBar } from '../../components/ui-kit';
import { APPTS, DAYS } from '../../lib/schedule';
import { eur, fa } from '../../lib/store';
import { useT } from '../../lib/i18n';

export const Route = createFileRoute('/_app/schedule/$id')({ component: ApptPage });

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">{icon}</span>
      <div><p className="text-xs text-muted-foreground">{label}</p><p className="font-semibold">{children}</p></div>
    </div>
  );
}

function ApptPage() {
  const { id } = Route.useParams();
  const t = useT();
  const a = APPTS.find(x => x.id === id);
  if (!a) return <Page><TopBar title="جزئیات قرار" back /><Empty icon={<CalendarDays className="size-6" />} title="قرار پیدا نشد" sub="ممکن است حذف شده باشد." /></Page>;
  return (
    <Page>
      <TopBar title="جزئیات قرار" back />
      <Stagger className="grid gap-4">
        <Item>
          <div className="hero-grad rounded-[28px] p-5 text-white shadow-xl">
            <p className="text-sm text-white/70">{t(DAYS[a.day])} {fa(a.day + 6)} · <span className="num">{fa(a.h)}</span></p>
            <h2 className="mt-1 text-2xl font-extrabold">{t(a.title)}</h2>
          </div>
        </Item>
        <Item>
          <Card className="divide-y">
            <Row icon={<User className="size-4" />} label={t('مشتری')}>{t(a.client)}</Row>
            <Row icon={<Clock className="size-4" />} label={t('زمان')}><span className="num">{fa(a.h)}</span></Row>
            <Row icon={<MapPin className="size-4" />} label={t('آدرس')}><span dir="ltr">{a.address}</span></Row>
            <Row icon={<Euro className="size-4" />} label={t('مبلغ')}><span className="num">{eur(a.price)}</span></Row>
            <Row icon={<StickyNote className="size-4" />} label={t('توضیحات')}>{t(a.note)}</Row>
          </Card>
        </Item>
        <Item>
          <div className="relative overflow-hidden rounded-3xl border shadow-sm">
            <iframe title={t('نقشه')} src={`https://maps.google.com/maps?q=${encodeURIComponent(a.address)}&z=15&output=embed`} className="h-56 w-full border-0 [filter:grayscale(1)_contrast(1.1)_brightness(1.05)] dark:[filter:grayscale(1)_invert(0.92)_contrast(0.9)]" loading="lazy" />
            <div className="pointer-events-none absolute inset-0 bg-primary/25 mix-blend-multiply dark:bg-primary/40 dark:mix-blend-color" />
            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_40px_hsl(var(--primary)/0.35)]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
              <motion.span className="absolute left-1/2 top-full size-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary/40" animate={{ scale: [0.6, 1.8], opacity: [0.8, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
              <span className="relative grid size-10 place-items-center rounded-full rounded-br-none bg-secondary shadow-lg ring-4 ring-white [transform:rotate(45deg)]"><span className="size-3 rounded-full bg-white" /></span>
            </div>
          </div>
        </Item>
        <Item className="grid grid-cols-2 gap-2">
          <Button asChild variant="outline" className="h-12 rounded-full">
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.address)}`} target="_blank" rel="noreferrer"><Navigation className="size-4" /> {t('مسیریابی')}</a>
          </Button>
          {a.threadId ? (
            <Button asChild variant="outline" className="h-12 rounded-full"><Link to="/messages/$id" params={{ id: a.threadId }}><MessageCircle className="size-4" /> {t('پیام به مشتری')}</Link></Button>
          ) : (
            <Button asChild variant="outline" className="h-12 rounded-full"><Link to="/messages"><MessageCircle className="size-4" /> {t('پیام‌ها')}</Link></Button>
          )}
          {a.missionId && (
            <Button asChild className="col-span-2 h-12 rounded-full font-bold"><Link to="/missions/$id" params={{ id: a.missionId }}>{t('شروع مأموریت')}</Link></Button>
          )}
        </Item>
      </Stagger>
    </Page>
  );
}
