import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ImagePlus, Loader2, Percent, Tags, Trash2, X } from 'lucide-react';
import { useState } from 'react';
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

function DealCard({ sv, upd }: { sv: Service; upd: (p: Partial<Service>) => void }) {
  const t = useT();
  const unit = t(UNITS.find(u => u[0] === sv.unit)![1]);
  const [oldP, setOld] = useState(String(sv.deal?.oldPrice ?? sv.price));
  const [newP, setNew] = useState(String(sv.deal?.newPrice ?? ''));
  const [err, setErr] = useState('');
  const save = (active: boolean) => {
    const o = num(oldP), n = num(newP);
    if (active && !(n > 0 && n < o)) { setErr(t('قیمت جدید باید کمتر باشد')); return; }
    setErr('');
    upd({ deal: { oldPrice: o, newPrice: n || o, active } });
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
      <p className="mb-1.5 mt-3 text-xs font-semibold text-muted-foreground">{t('پیش‌نمایش برای مشتری')}</p>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-secondary to-primary p-4 text-white">
        <motion.div className="absolute -end-6 -top-6 size-24 rounded-full bg-white/20 blur-xl" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 3, repeat: Infinity }} />
        <p className="relative text-sm opacity-90">⭐ {t(sv.name)}</p>
        <p className="relative mt-1 text-xl font-extrabold"><span className="num">{eur(n > 0 ? n : o)}</span> <span className="text-sm font-medium">{unit}</span> <span className="text-sm font-medium opacity-80">{t('به جای')} <s className="num">{eur(o)}</s></span></p>
        {n > 0 && n < o && <span className="num relative mt-2 inline-block rounded-full bg-white px-2 py-0.5 text-xs font-bold text-primary">−{fa(Math.round((1 - n / o) * 100))}٪</span>}
      </div>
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
