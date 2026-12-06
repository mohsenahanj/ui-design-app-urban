import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { Switch } from '@project/components/ui/switch';
import { Empty, Page, TopBar } from '../../components/ui-kit';
import { eur, uid, useStore, type Service } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/services')({ component: Services });

const UNITS = [['hour', 'ساعتی'], ['job', 'هر کار'], ['m2', 'هر متر مربع']] as const;
const SUGGEST = ['نقاشی ساختمان', 'مونتاژ مبلمان', 'نظافت منزل', 'لوله‌کشی', 'برق‌کاری', 'باغبانی', 'تعمیر کامپیوتر', 'اسباب‌کشی'];
const AVG: Record<string, number> = { 'نقاشی ساختمان': 9, 'مونتاژ مبلمان': 28, 'نظافت منزل': 20, 'لوله‌کشی': 45, 'برق‌کاری': 45 };
const num = (v: string) => Number(v.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(',', '.'));

function Editor({ sv, onClose }: { sv: Service | null; onClose: () => void }) {
  const { set } = useStore();
  const t = useT();
  const [name, setName] = useState(sv?.name ?? '');
  const [unit, setUnit] = useState<Service['unit']>(sv?.unit ?? 'hour');
  const [price, setPrice] = useState(sv ? String(sv.price) : '');
  const [err, setErr] = useState('');
  const save = () => {
    const p = num(price);
    if (name.trim().length < 2 || !(p > 0)) return setErr(t('نام و قیمت را وارد کنید'));
    const rec = { id: sv?.id ?? uid(), name: name.trim(), unit, price: p, active: sv?.active ?? true };
    set(x => ({ ...x, services: sv ? x.services.map(y => (y.id === sv.id ? rec : y)) : [...x.services, rec] }));
    toast.success(t('خدمت ذخیره شد'));
    onClose();
  };
  return (
    <div className="mt-4 grid gap-3">
      <Label>{t('نام خدمت')}</Label>
      <Input value={name} onChange={e => setName(e.target.value)} className="h-12 rounded-2xl" />
      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
        {SUGGEST.map(x => <button key={x} onClick={() => setName(x)} className={cn('shrink-0 rounded-full border px-3 py-1.5 text-xs', name === x && 'border-primary bg-primary/10 text-primary')}>{x}</button>)}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {UNITS.map(([k, l]) => <button key={k} onClick={() => setUnit(k)} className={cn('h-10 rounded-full border text-xs font-semibold', unit === k ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{t(l)}</button>)}
      </div>
      <Label>{t('قیمت (€)')}</Label>
      <Input inputMode="decimal" value={price} onChange={e => setPrice(e.target.value)} className="h-12 rounded-2xl" />
      {AVG[name] && <p className="text-xs text-muted-foreground">{t('میانگین قیمت در رن')}: <b className="num">{eur(AVG[name])}</b></p>}
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button onClick={save} className="h-12 rounded-full font-bold">{t('ذخیره')}</Button>
    </div>
  );
}

function Services() {
  const { s, set } = useStore();
  const t = useT();
  const [open, setOpen] = useState<Service | 'new' | null>(null);
  return (
    <Page>
      <TopBar title="خدمات من" back action={<Button size="sm" className="rounded-full" onClick={() => setOpen('new')}><Plus className="size-4" /> {t('افزودن خدمت')}</Button>} />
      {!s.services.length && <Empty icon={<Tags className="size-6" />} title="خدمتی ندارید" sub="اولین خدمت خود را اضافه کنید." />}
      <div className="grid gap-2">
        <AnimatePresence initial={false}>
          {s.services.map(sv => (
            <motion.div key={sv.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40 }} className={cn('flex items-center gap-3 rounded-3xl border bg-card p-3.5 shadow-sm', !sv.active && 'opacity-60')}>
              <div className="min-w-0 flex-1">
                <b className="block truncate">{sv.name}</b>
                <span className="num text-sm text-primary">{eur(sv.price)}</span> <span className="text-xs text-muted-foreground">{t(UNITS.find(u => u[0] === sv.unit)![1])}</span>
              </div>
              <Switch checked={sv.active} onCheckedChange={v => set(x => ({ ...x, services: x.services.map(y => (y.id === sv.id ? { ...y, active: v } : y)) }))} aria-label={t('فعال')} />
              <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setOpen(sv)} aria-label={t('ویرایش')}><Pencil className="size-4" /></Button>
              <Button size="icon" variant="ghost" className="rounded-full text-destructive" onClick={() => { set(x => ({ ...x, services: x.services.filter(y => y.id !== sv.id) })); toast(t('خدمت حذف شد')); }} aria-label={t('حذف')}><Trash2 className="size-4" /></Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Sheet open={!!open} onOpenChange={v => !v && setOpen(null)}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]">
          <SheetHeader><SheetTitle>{t(open === 'new' ? 'افزودن خدمت' : 'ویرایش')}</SheetTitle></SheetHeader>
          {open && <Editor key={open === 'new' ? 'new' : open.id} sv={open === 'new' ? null : open} onClose={() => setOpen(null)} />}
        </SheetContent>
      </Sheet>
    </Page>
  );
}
