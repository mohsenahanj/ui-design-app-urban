import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Percent, Plus, Search, Tags } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { Switch } from '@project/components/ui/switch';
import { Empty, Page, TopBar } from '../../components/ui-kit';
import { CATS, eur, uid, useStore, type Service } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/services/')({ component: Services });

const UNITS = [['hour', 'ساعتی'], ['job', 'هر کار'], ['m2', 'هر متر مربع']] as const;
const num = (v: string) => Number(v.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(',', '.'));

function Chips({ items, value, onPick }: { items: string[]; value: string; onPick: (v: string) => void }) {
  const t = useT();
  return (
    <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {items.map(x => <button key={x} onClick={() => onPick(x)} className={cn('shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition', value === x ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{t(x)}</button>)}
    </div>
  );
}

function AddService({ onDone }: { onDone: (id: string) => void }) {
  const { set } = useStore();
  const t = useT();
  const [cat, setCat] = useState(Object.keys(CATS)[0]);
  const [sub, setSub] = useState(CATS[Object.keys(CATS)[0]][0]);
  const [unit, setUnit] = useState<Service['unit']>('hour');
  const [price, setPrice] = useState('');
  const [err, setErr] = useState('');
  const save = () => {
    const p = num(price);
    if (!(p > 0)) return setErr(t('نام و قیمت را وارد کنید'));
    const id = uid();
    set(x => ({ ...x, services: [...x.services, { id, name: sub, cat, sub, unit, price: p, active: true, desc: '', photos: [] }] }));
    toast.success(t('خدمت ذخیره شد'));
    onDone(id);
  };
  return (
    <div className="mt-4 grid gap-3">
      <Label>{t('دسته')}</Label>
      <Chips items={Object.keys(CATS)} value={cat} onPick={c => { setCat(c); setSub(CATS[c][0]); }} />
      <Label>{t('زیرشاخه')}</Label>
      <Chips items={CATS[cat]} value={sub} onPick={setSub} />
      <div className="grid grid-cols-3 gap-2">
        {UNITS.map(([k, l]) => <button key={k} onClick={() => setUnit(k)} className={cn('h-10 rounded-full border text-xs font-semibold', unit === k ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{t(l)}</button>)}
      </div>
      <Label>{t('قیمت (€)')}</Label>
      <Input inputMode="decimal" value={price} onChange={e => setPrice(e.target.value)} className="h-12 rounded-2xl" />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button onClick={save} className="h-12 rounded-full font-bold">{t('ذخیره')}</Button>
    </div>
  );
}

function Services() {
  const { s, set } = useStore();
  const t = useT();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('همه');
  const query = q.trim().toLowerCase();
  const list = s.services.filter(sv => (cat === 'همه' || sv.cat === cat) && [sv.name, sv.cat, sv.sub ?? ''].some(x => x.includes(query) || t(x).toLowerCase().includes(query)));
  return (
    <Page>
      <TopBar title="خدمات من" back action={<Button size="sm" className="rounded-full" onClick={() => setOpen(true)}><Plus className="size-4" /> {t('افزودن خدمت')}</Button>} />
      <div className="relative mb-3">
        <Search className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder={t('جستجوی خدمات…')} className="h-12 rounded-full ps-11" />
      </div>
      <div className="mb-3"><Chips items={['همه', ...Object.keys(CATS)]} value={cat} onPick={setCat} /></div>
      {!list.length && <Empty icon={<Tags className="size-6" />} title={s.services.length ? 'نتیجه‌ای پیدا نشد' : 'خدمتی ندارید'} sub={s.services.length ? 'عبارت دیگری را امتحان کنید.' : 'اولین خدمت خود را اضافه کنید.'} />}
      <div className="grid gap-2">
        <AnimatePresence initial={false}>
          {list.map(sv => (
            <motion.div key={sv.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cn('flex items-center gap-3 rounded-3xl border bg-card p-3.5 shadow-sm', !sv.active && 'opacity-60')}>
              <Link to="/services/$id" params={{ id: sv.id }} className="min-w-0 flex-1">
                <b className="block truncate">{t(sv.name)}</b>
                <span className="text-xs text-muted-foreground">{t(sv.cat)}{sv.sub && sv.sub !== sv.name ? ` › ${t(sv.sub)}` : ''}</span>
                <div className="mt-0.5 flex items-center gap-1.5 text-sm">
                  {sv.deal?.active ? <><s className="num text-muted-foreground">{eur(sv.deal.oldPrice)}</s><b className="num text-primary">{eur(sv.deal.newPrice)}</b><Percent className="size-3.5 text-secondary" /></> : <b className="num text-primary">{eur(sv.price)}</b>}
                  <span className="text-xs text-muted-foreground">{t(UNITS.find(u => u[0] === sv.unit)![1])}</span>
                </div>
              </Link>
              <Switch checked={sv.active} onCheckedChange={v => set(x => ({ ...x, services: x.services.map(y => (y.id === sv.id ? { ...y, active: v } : y)) }))} aria-label={t('فعال')} />
              <Link to="/services/$id" params={{ id: sv.id }} aria-label={t('ویرایش')}><ChevronLeft className="size-5 text-muted-foreground ltr:rotate-180" /></Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]">
          <SheetHeader><SheetTitle>{t('افزودن خدمت')}</SheetTitle></SheetHeader>
          {open && <AddService onDone={id => { setOpen(false); nav({ to: '/services/$id', params: { id } }); }} />}
        </SheetContent>
      </Sheet>
    </Page>
  );
}
