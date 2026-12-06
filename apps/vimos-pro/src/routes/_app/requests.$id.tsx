import { MediaSlider } from '../../components/media';
import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Lock, MapPin, Wallet } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Textarea } from '@project/components/ui/textarea';
import { Card, ease, Page, Pill, TopBar } from '../../components/ui-kit';
import { eur, OPPS, uid, now, useStore } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { useEffect } from 'react';

export const Route = createFileRoute('/_app/requests/$id')({
  loader: ({ params }) => {
    const o = OPPS.find(x => x.id === params.id);
    if (!o) throw notFound();
    return o;
  },
  component: OppDetail,
});

const schema = z.object({
  price: z.coerce.number({ error: 'قیمت را وارد کنید' }).min(1, { error: 'قیمت را وارد کنید' }).max(5000, { error: 'قیمت بیش از حد است' }),
  note: z.string().max(300, { error: 'حداکثر ۳۰۰ نویسه' }),
});

function OppDetail() {
  const o = Route.useLoaderData();
  const { s, set } = useStore();
  const t = useT();
  const nav = useNavigate();
  useEffect(() => { if (!s.seen.includes(o.id)) set(x => ({ ...x, seen: [...x.seen, o.id] })); }, [o.id]); // eslint-disable-line
  const existing = s.offers.find(f => f.oppId === o.id && f.status !== 'withdrawn');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [err, setErr] = useState<string | null>(null);

  const submit = () => {
    const r = schema.safeParse({ price, note });
    if (!r.success) return setErr(t(r.error.issues[0].message));
    setErr(null);
    set(x => ({
      ...x,
      offers: existing
        ? x.offers.map(f => (f.id === existing.id ? { ...f, price: r.data.price, note: r.data.note } : f))
        : [{ id: uid(), oppId: o.id, price: r.data.price, note: r.data.note, status: 'pending' }, ...x.offers],
    }));
    toast.success(t(existing ? 'پیشنهاد به‌روز شد' : 'پیشنهاد محرمانه ارسال شد'));
    nav({ to: '/requests' });
  };

  const accept = () => {
    if (!existing) return;
    const mid = uid();
    set(x => ({
      ...x,
      offers: x.offers.map(f => (f.id === existing.id ? { ...f, status: 'accepted' } : f)),
      missions: [{ id: mid, title: o.title, client: 'لئا', when: 'شنبه، ساعت ۱۰', price: existing.price, at: Date.now() + 4 * 36e5, step: 0, checks: [false, false, false, false, false] }, ...x.missions],
      threads: [{ id: uid(), name: 'لئا', project: o.title, online: true, archived: false, messages: [{ from: 'them', text: 'سلام! پیشنهاد شما را می‌پذیرم.', time: now() }] }, ...x.threads],
    }));
    toast.success(t('پیشنهاد پذیرفته شد · مأموریت اضافه شد'));
    nav({ to: '/missions/$id', params: { id: mid } });
  };

  const withdraw = () => {
    if (!existing) return;
    set(x => ({ ...x, offers: x.offers.map(f => (f.id === existing.id ? { ...f, status: 'withdrawn' } : f)) }));
    toast(t('پیشنهاد پس گرفته شد'));
  };

  return (
    <Page>
      <TopBar title={o.title} back />
      {o.img === 'room' ? (
        <MediaSlider label={t('عکس مشتری')} items={[
          { type: 'img', src: 'https://images.fillout.com/947535/qmvrx8soqm/generated-images/p2usWdwWB475j1shd8VpxU/img_8MZYoUIn6uKGB5-k.jpg' },
          { type: 'img', src: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=900&q=70' },
          { type: 'video', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', poster: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=900&q=70' },
        ]} />
      ) : (
        <div className="hero-grad mb-4 grid aspect-[16/7] place-items-center rounded-[28px] text-white"><Pill>{t(o.category)}</Pill></div>
      )}
      <Card className="grid gap-3">
        <div className="flex items-center gap-3"><MapPin className="size-5 text-primary" /><span>{t(o.area)} · <span className="text-muted-foreground">{t('آدرس دقیق پس از پذیرش')}</span></span></div>
        <div className="flex items-center gap-3"><Calendar className="size-5 text-primary" />{t(o.when)}</div>
        <div className="flex items-center gap-3"><Wallet className="size-5 text-primary" />{t('بودجهٔ تخمینی')}: {eur(o.budget[0])}–{eur(o.budget[1])}</div>
        <p className="text-sm text-muted-foreground">{t(o.details)}</p>
      </Card>

      <div className="mt-4 flex items-center gap-2 rounded-2xl bg-accent p-3 text-sm text-accent-foreground">
        <Lock className="size-4" /> {t('پیشنهاد شما محرمانه است و فقط مشتری آن را می‌بیند.')}
      </div>

      {existing?.status === 'accepted' ? (
        <Card className="mt-4 flex items-center gap-3"><CheckCircle2 className="size-6 text-emerald-500" /><b>{t('این پیشنهاد پذیرفته شده است.')}</b></Card>
      ) : (
        <div className="mt-4 grid gap-3">
          <label className="grid gap-1.5 text-sm font-semibold">{t('قیمت شما (€)')}
            <Input inputMode="numeric" value={price} onChange={e => setPrice(e.target.value)} placeholder={t('مثلاً ۱۸۰')} className="h-12 rounded-2xl" />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">{t('پیام به مشتری')}
            <Textarea value={note} onChange={e => setNote(e.target.value)} placeholder={t('خودتان را در یک جمله معرفی کنید.')} className="rounded-2xl" />
          </label>
          {err && <motion.p initial={{ x: -6 }} animate={{ x: [6, -4, 0] }} className="text-sm text-destructive">{err}</motion.p>}
          <Button onClick={submit} className="h-14 rounded-full text-base font-bold">{existing ? `${t('به‌روزرسانی پیشنهاد')} (${eur(existing.price)})` : t('ارسال پیشنهاد محرمانه')}</Button>
          {existing?.status === 'pending' && (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={accept} className="h-12 rounded-full">{t('شبیه‌سازی پذیرش')}</Button>
              <Button variant="outline" onClick={withdraw} className="h-12 rounded-full text-destructive">{t('پس گرفتن')}</Button>
            </div>
          )}
        </div>
      )}
    </Page>
  );
}
