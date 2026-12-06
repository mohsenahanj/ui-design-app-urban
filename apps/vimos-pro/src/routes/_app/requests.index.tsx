import { createFileRoute, Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, ClipboardList, Search, Tag } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@project/components/ui/input';
import { Empty, Item, Page, Pill, RowLink, Stagger, TopBar } from '../../components/ui-kit';
import { eur, OPPS, STEPS, useStore } from '../../lib/store';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/requests/')({ head: () => ({ meta: [{ title: 'درخواست‌ها · Vimos Pro' }] }), component: Requests });

const TABS = ['فرصت‌ها', 'پیشنهادهای من', 'مأموریت‌ها'];
const OST = { pending: ['در انتظار', 'warn'], accepted: ['پذیرفته‌شده', 'ok'], withdrawn: ['پس‌گرفته', 'bad'] } as const;

function Requests() {
  const { s } = useStore();
  const [tab, setTab] = useState(0);
  const [q, setQ] = useState('');
  const opps = OPPS.filter(o => (o.title + o.area + o.category).includes(q.trim()));
  return (
    <Page>
      <TopBar title="درخواست‌ها" />
      <div className="relative mb-4 grid grid-cols-3 rounded-full bg-muted p-1">
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} className={cn('relative z-10 h-10 rounded-full text-sm font-semibold transition-colors', tab === i ? 'text-primary-foreground' : 'text-muted-foreground')}>
            {tab === i && <motion.span layoutId="rtab" className="absolute inset-0 -z-10 rounded-full bg-primary shadow" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            {t}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.25 }}>
          {tab === 0 && (
            <>
              <div className="relative mb-3">
                <Search className="absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={e => setQ(e.target.value)} placeholder="جستجو در درخواست‌ها…" className="h-12 rounded-full pr-11" />
              </div>
              <Stagger className="grid gap-2.5">
                {opps.map(o => (
                  <Item key={o.id}>
                    <RowLink to="/requests/$id" params={{ id: o.id }} icon={<Briefcase className="size-5" />} title={o.title} sub={`${o.area} · ${o.when}`} end={<Pill>{o.category}</Pill>} />
                  </Item>
                ))}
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
                    <RowLink to="/requests/$id" params={{ id: o.id }} icon={<Tag className="size-5" />} title={o.title} sub={`پیشنهاد شما: ${eur(f.price)}`} end={<Pill tone={OST[f.status][1]}>{OST[f.status][0]}</Pill>} />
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
                  <RowLink to="/missions/$id" params={{ id: m.id }} icon={<ClipboardList className="size-5" />} title={m.title} sub={`${m.client} · ${m.when}`} end={<Pill tone={m.cancelled ? 'bad' : m.step === 3 ? 'ok' : 'warn'}>{m.cancelled ? 'لغوشده' : STEPS[m.step]}</Pill>} />
                </Item>
              ))}
              {!s.missions.length && <Empty icon={<ClipboardList className="size-6" />} title="مأموریتی نیست" sub="مأموریت‌های پذیرفته‌شده اینجا می‌آیند." />}
              <Link to="/home" className="hidden" />
            </Stagger>
          )}
        </motion.div>
      </AnimatePresence>
    </Page>
  );
}
