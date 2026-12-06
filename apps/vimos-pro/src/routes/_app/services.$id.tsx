import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ImagePlus, Loader2, Percent, Tags, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@project/components/ui/alert-dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Switch } from '@project/components/ui/switch';
import { Textarea } from '@project/components/ui/textarea';
import { Card, Empty, Item, Page, Stagger, TopBar } from '../../components/ui-kit';
import { CATS, eur, fa, useStore, type Service } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/services/$id')({ component: ServicePage });

const UNITS = [['hour', 'ساعتی'], ['job', 'هر کار'], ['m2', 'هر متر مربع']] as const;
const num = (v: string) => Number(v.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(',', '.'));

function Photos({ sv, upd }: { sv: Service; upd: (p: Partial<Service>) => void }) {
  const t = useT();
  const { upload, isUploading } = useUpload();
  const photos = sv.photos ?? [];
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try { const { url } = await upload(file); upd({ photos: [...photos, url] }); toast.success(t('عکس اضافه شد')); }
    catch { toast.error(t('بارگذاری ناموفق بود')); }
  };
  return (
    <Card>
      <b>{t('نمونه‌کارها')}</b>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {photos.map(p => (
          <motion.div key={p} layout className="relative aspect-square overflow-hidden rounded-2xl">
            <img src={p} alt="" className="size-full object-cover" />
            <button onClick={() => upd({ photos: photos.filter(x => x !== p) })} aria-label={t('حذف')} className="absolute end-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"><X className="size-3.5" /></button>
          </motion.div>
        ))}
        <label className="grid aspect-square cursor-pointer place-items-center content-center gap-1 rounded-2xl border-2 border-dashed text-xs text-muted-foreground">
          {isUploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {t('افزودن عکس')}
          <input type="file" accept="image/*" className="sr-only" disabled={isUploading} onChange={onFile} />
        </label>
      </div>
    </Card>
  );
}

const DURS: [number, string][] = [[24, '۲۴ ساعت'], [48, '۴۸ ساعت'], [72, '۳ روز'], [168, 'یک هفته']];

function useNow(ms = 1000) {
  const [n, setN] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setN(Date.now()), ms); return () => clearInterval(id); }, [ms]);
  return n;
}

function DealBanner({ name, unit, o, n, until }: { name: string; unit: string; o: number; n: number; until: number }) {
  const t = useT();
  const now = useNow();
  const left = Math.max(0, until - now);
  const d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, mi = Math.floor(left / 6e4) % 60, se = Math.floor(left / 1e3) % 60;
  const off = n > 0 && n < o ? Math.round((1 - n / o) * 100) : 0;
  return (
    <div className="relative overflow-hidden rounded-[24px] bg-[hsl(160_55%_9%)] p-4 text-white shadow-xl">
      <svg className="absolute inset-0 size-full opacity-[0.18]" aria-hidden><defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="white" /></pattern></defs><rect width="100%" height="100%" fill="url(#dots)" /></svg>
      <motion.div className="absolute -end-10 -top-16 size-48 rounded-full bg-secondary" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 4, repeat: Infinity }} />
      <div className="absolute -bottom-12 -start-8 size-32 rounded-full bg-[hsl(84_75%_48%)] opacity-70 blur-xl" />
      <motion.div className="absolute end-4 top-3 grid size-[72px] rotate-12 place-items-center rounded-full border-2 border-dashed border-white/80 bg-white text-[hsl(21_90%_45%)] shadow-lg" animate={{ rotate: [12, -6, 12] }} transition={{ duration: 3, repeat: Infinity }}>
        <span className="num text-center leading-none"><b className="block text-xl">{off ? `−${fa(off)}٪` : '%'}</b><span className="text-[9px] font-bold">{t('ویژه')}</span></span>
      </motion.div>
      <div className="relative max-w-[65%]">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur">⚡ {t('پیشنهاد محدود')}</span>
        <p className="mt-2 text-sm font-semibold">{name}</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2"><b className="num text-3xl">{eur(n > 0 ? n : o)}</b><span className="text-xs opacity-80">{unit}</span><s className="num text-sm opacity-60">{eur(o)}</s></p>
      </div>
      <div className="relative mt-3 flex items-center gap-1.5" dir="ltr">
        {[[d, t('روز')], [h, t('ساعت')], [mi, t('دقیقه')], [se, t('ثانیه')]].map(([v, l]) => (
          <div key={String(l)} className="grid min-w-12 justify-items-center rounded-xl bg-white/10 px-2 py-1 backdrop-blur">
            <b className="num text-base">{fa(String(v).padStart(2, '0'))}</b><span className="text-[9px] opacity-70">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DealCard({ sv, upd }: { sv: Service; upd: (p: Partial<Service>) => void }) {
  const t = useT();
  const unit = t(UNITS.find(u => u[0] === sv.unit)![1]);
  const [oldP, setOld] = useState(String(sv.deal?.oldPrice ?? sv.price));
  const [newP, setNew] = useState(String(sv.deal?.newPrice ?? ''));
  const [err, setErr] = useState('');
  const [hours, setHours] = useState(sv.deal?.hours ?? 48);
  const save = (active: boolean) => {
    const o = num(oldP), n = num(newP);
    if (active && !(n > 0 && n < o)) { setErr(t('قیمت جدید باید کمتر باشد')); return; }
    setErr('');
    upd({ deal: { oldPrice: o, newPrice: n || o, active, hours, until: Date.now() + hours * 36e5 } });
    toast.success(t('تغییرات ذخیره شد'));
  };
  const o = num(oldP), n = num(newP);
  return (
    <Card>
      <div className="flex items-center gap-2"><Percent className="size-5 text-secondary" /><b className="flex-1">{t('تخفیف ویژه')}</b><Switch checked={!!sv.deal?.active} onCheckedChange={save} aria-label={t('تخفیف ویژه')} /></div>
      <p className="mt-1 text-xs text-muted-foreground">{t('این تخفیف به‌صورت بنر به مشتری‌ها نمایش داده می‌شود.')}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="grid gap-1"><Label>{t('قیمت قبلی')}</Label><Input inputMode="decimal" value={oldP} onChange={e => setOld(e.target.value)} className="h-11 rounded-2xl" /></div>
        <div className="grid gap-1"><Label>{t('قیمت جدید')}</Label><Input inputMode="decimal" value={newP} onChange={e => setNew(e.target.value)} className="h-11 rounded-2xl" /></div>
      </div>
      {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
      <p className="mb-1.5 mt-3 text-xs font-semibold text-muted-foreground">{t('مدت تخفیف')}</p>
      <div className="grid grid-cols-4 gap-1.5">
        {DURS.map(([h, l]) => (
          <button key={h} onClick={() => setHours(h)} className={cn('h-10 rounded-2xl border text-xs font-semibold transition', hours === h ? 'border-secondary bg-secondary text-white' : 'bg-card')}>{t(l)}</button>
        ))}
      </div>
      <p className="mb-1.5 mt-3 text-xs font-semibold text-muted-foreground">{t('پیش‌نمایش برای مشتری')}</p>
      <DealBanner name={t(sv.name)} unit={unit} o={o} n={n} until={sv.deal?.active && sv.deal.until ? sv.deal.until : Date.now() + hours * 36e5} />
      <Button variant="outline" className="mt-3 h-11 w-full rounded-full" onClick={() => save(true)}>{t('ذخیره')}</Button>
    </Card>
  );
}

function ServicePage() {
  const { id } = Route.useParams();
  const { s, set } = useStore();
  const t = useT();
  const nav = useNavigate();
  const sv = s.services.find(x => x.id === id);
  const [price, setPrice] = useState(sv ? String(sv.price) : '');
  if (!sv) return <Page><TopBar title="خدمت پیدا نشد" back /><Empty icon={<Tags className="size-6" />} title="خدمت پیدا نشد" sub="" /></Page>;
  const upd = (p: Partial<Service>) => set(x => ({ ...x, services: x.services.map(y => (y.id === id ? { ...y, ...p } : y)) }));
  return (
    <Page>
      <TopBar title={sv.name} back />
      <Stagger className="grid gap-4">
        <Item>
          <Card className="grid gap-3">
            <div className="flex items-center gap-2"><span className="text-sm text-muted-foreground">{t(sv.cat)} › {t(sv.sub ?? sv.name)}</span><span className="flex-1" /><Switch checked={sv.active} onCheckedChange={v => upd({ active: v })} aria-label={t('فعال')} /></div>
            <div className="grid gap-1.5"><Label>{t('زیرشاخه')}</Label>
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto">{CATS[sv.cat]?.map(x => <button key={x} onClick={() => upd({ sub: x, name: x })} className={cn('shrink-0 rounded-full border px-3 py-1.5 text-xs', sv.sub === x && 'border-primary bg-primary text-primary-foreground')}>{t(x)}</button>)}</div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {UNITS.map(([k, l]) => <button key={k} onClick={() => upd({ unit: k })} className={cn('h-10 rounded-full border text-xs font-semibold', sv.unit === k ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{t(l)}</button>)}
            </div>
            <div className="grid gap-1.5"><Label>{t('قیمت (€)')}</Label><Input inputMode="decimal" value={price} onChange={e => setPrice(e.target.value)} onBlur={() => num(price) > 0 && upd({ price: num(price) })} className="h-12 rounded-2xl" /></div>
          </Card>
        </Item>
        <Item>
          <Card className="grid gap-2">
            <Label htmlFor="desc">{t('دربارهٔ این خدمت')}</Label>
            <Textarea id="desc" rows={5} value={sv.desc ?? ''} onChange={e => upd({ desc: e.target.value })} placeholder={t('توضیح دهید چه کاری انجام می‌دهید، تجربه و ابزارتان…')} className="rounded-2xl" />
          </Card>
        </Item>
        <Item><Photos sv={sv} upd={upd} /></Item>
        <Item><DealCard sv={sv} upd={upd} /></Item>
        <Item>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="ghost" className="h-12 w-full rounded-full text-destructive"><Trash2 className="size-4" />{t('حذف')}</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>{t('حذف')} «{t(sv.name)}»؟</AlertDialogTitle></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>{t('نگه داشتن')}</AlertDialogCancel><AlertDialogAction onClick={() => { set(x => ({ ...x, services: x.services.filter(y => y.id !== id) })); toast(t('خدمت حذف شد')); nav({ to: '/services' }); }}>{t('حذف')}</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Item>
      </Stagger>
    </Page>
  );
}
