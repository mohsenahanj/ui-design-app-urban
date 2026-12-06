import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, CheckCheck, ClipboardList, Eye, Search, Tag } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@project/components/ui/input';
import { Empty, Item, Page, Pill, RowLink, Stagger, TopBar } from '../../components/ui-kit';
import { eur, fa, OPPS, STEPS, useStore } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/requests/')({ component: Requests });

const TABS = ['فرصت‌ها', 'پیشنهادهای من', 'مأموریت‌ها'];
const OST = { pending: ['در انتظار', 'warn'], accepted: ['پذیرفته‌شده', 'ok'], withdrawn: ['پس‌گرفته', 'bad'] } as const;

function Requests() {
  const { s, set } = useStore();
  const t = useT();
  const [tab, setTab] = useState(0);
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const opps = OPPS.filter(o => [o.title, o.area, o.category].some(x => x.includes(query) || t(x).toLowerCase().includes(query)));
  const unseen = OPPS.filter(o => !s.seen.includes(o.id)).length;
  return (
    <Page>
      <TopBar title="درخواست‌ها" action={unseen > 0 ? (
        <button onClick={() => set(x => ({ ...x, seen: OPPS.map(o => o.id) }))} className="flex items-center gap-1 rounded-full border bg-card px-3 py-1.5 text-xs font-semibold"><CheckCheck className="size-4" />{t('همه دیده شد')}</button>
      ) : undefined} />
      <div className="relative mb-4 grid grid-cols-3 rounded-full bg-muted p-1">
        {TABS.map((l, i) => (
          <button key={l} onClick={() => setTab(i)} className={cn('relative z-10 h-10 rounded-full text-sm font-semibold transition-colors', tab === i ? 'text-primary-foreground' : 'text-muted-foreground')}>
            {tab === i && <motion.span layoutId="rtab" className="absolute inset-0 -z-10 rounded-full bg-primary shadow" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            {t(l)}
            {i === 0 && unseen > 0 && <span className="num ms-1 rounded-full bg-secondary px-1.5 text-[10px] text-secondary-foreground">{fa(unseen)}</span>}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
          {tab === 0 && (
            <>
              <div className="relative mb-3">
                <Search className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={e => setQ(e.target.value)} placeholder={t('جستجو در درخواست‌ها…')} className="h-12 rounded-full ps-11" />
              </div>
              <Stagger className="grid gap-2.5">
                {opps.map(o => {
                  const isNew = !s.seen.includes(o.id);
                  return (
                    <Item key={o.id}>
                      <RowLink to="/requests/$id" params={{ id: o.id }}
                        icon={<span className="relative"><Briefcase className="size-5" />{isNew && <motion.i className="absolute -end-2 -top-2 size-2.5 rounded-full bg-secondary" animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 1.4, repeat: Infinity }} />}</span>}
                        title={t(o.title)} sub={`${t(o.area)} · ${t(o.when)} · ${eur(o.budget[0])}–${eur(o.budget[1])}`}
                        end={isNew ? <Pill tone="warn">{t('جدید')}</Pill> : <span className="flex items-center gap-1 text-[11px] text-muted-foreground"><Eye className="size-3.5" />{t('دیده شد')}</span>} />
                    </Item>
                  );
                })}
                {!opps.length && <Empty icon={<Search className="size-6" />} title="نتیجه‌ای پیدا نشد" sub="عبارت دیگری را امتحان کنید." />}
              </Stagger>
            </>
          )}
          {tab === 1 && (
            <Stagger className="grid gap-2.5">
              {s.offers.map(f => {
                const o = OPPS.find(x => x.id === f.oppId)!;
                return (
                  <Item key={f.id}>
                    <RowLink to="/requests/$id" params={{ id: o.id }} icon={<Tag className="size-5" />} title={t(o.title)} sub={`${t('پیشنهاد شما')}: ${eur(f.price)}`} end={<Pill tone={OST[f.status][1]}>{t(OST[f.status][0])}</Pill>} />
                  </Item>
                );
              })}
              {!s.offers.length && <Empty icon={<Tag className="size-6" />} title="پیشنهادی ارسال نشده" sub="پیشنهادهای محرمانهٔ شما اینجا نمایش داده می‌شود." />}
            </Stagger>
          )}
          {tab === 2 && (
            <Stagger className="grid gap-2.5">
              {s.missions.map(m => (
                <Item key={m.id}>
                  <RowLink to="/missions/$id" params={{ id: m.id }} icon={<ClipboardList className="size-5" />} title={t(m.title)} sub={`${t(m.client)} · ${t(m.when)}`} end={<Pill tone={m.cancelled ? 'bad' : m.step === 3 ? 'ok' : 'warn'}>{t(m.cancelled ? 'لغوشده' : STEPS[m.step])}</Pill>} />
                </Item>
              ))}
              {!s.missions.length && <Empty icon={<ClipboardList className="size-6" />} title="مأموریتی نیست" sub="مأموریت‌های پذیرفته‌شده اینجا می‌آیند." />}
            </Stagger>
          )}
        </motion.div>
      </AnimatePresence>
    </Page>
  );
}
