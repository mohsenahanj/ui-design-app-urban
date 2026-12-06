import { createFileRoute, Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Crown, Eye, Megaphone, MousePointerClick, Star, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Card, Item, Page, Stagger, TopBar } from '../../components/ui-kit';
import { eur, fa, uid, useStore, type Promo } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/promote')({ component: Promote });

const PLANS: { kind: Promo['kind']; title: string; sub: string; icon: LucideIcon; prices: [number, number] }[] = [
  { kind: 'star', title: 'ستاره طلایی', sub: 'نشان ستاره کنار نام شما در نتایج.', icon: Star, prices: [5, 15] },
  { kind: 'top', title: 'صدر نتایج', sub: 'پروفایل شما در بالای جستجوی منطقه.', icon: Crown, prices: [9, 29] },
  { kind: 'banner', title: 'بنر ویژه', sub: 'بنر شما در صفحهٔ اول مشتری‌ها.', icon: Megaphone, prices: [15, 49] },
];

function addDays(n: number) {
  const d = new Date(); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function Promote() {
  const { s, set } = useStore();
  const t = useT();
  const [dur, setDur] = useState<0 | 1>(0);
  const [banner, setBanner] = useState(`${s.firstName} · ${s.services[0]?.name ?? ''}`);
  const buy = (p: (typeof PLANS)[number]) => {
    const price = p.prices[dur];
    if (price > s.balance) return toast.error(t('موجودی کافی نیست'));
    set(x => ({
      ...x,
      balance: x.balance - price,
      promos: [{ id: uid(), kind: p.kind, label: p.kind === 'banner' ? banner : p.title, until: addDays(dur ? 30 : 7) }, ...x.promos],
      txs: [{ id: uid(), label: p.title, amount: -price, date: 'امروز' }, ...x.txs],
    }));
    toast.success(`${t('خرید انجام شد')} · ${t('پرداخت از کیف پول')}`);
  };
  return (
    <Page>
      <TopBar title="تبلیغات" back />
      <Stagger className="grid gap-4">
        <Item>
          <div className="hero-grad relative overflow-hidden rounded-[28px] p-5 text-white shadow-xl">
            <motion.div className="absolute -left-8 -top-8 size-32 rounded-full bg-secondary/50 blur-3xl" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 5, repeat: Infinity }} />
            <h2 className="relative text-2xl font-extrabold">{t('دیده شوید')}</h2>
            <p className="relative mt-1 text-sm text-white/75">{t('با تبلیغات، پروفایل شما بالاتر نمایش داده می‌شود.')}</p>
            <div className="relative mt-4 grid grid-cols-2 gap-2 text-sm">
              <span className="flex items-center gap-2 rounded-2xl bg-white/10 p-2.5"><Eye className="size-4" />{t('بازدید')} <b className="num ms-auto">{fa(s.promos.length ? 1240 : 310)}</b></span>
              <span className="flex items-center gap-2 rounded-2xl bg-white/10 p-2.5"><MousePointerClick className="size-4" />{t('کلیک')} <b className="num ms-auto">{fa(s.promos.length ? 86 : 19)}</b></span>
            </div>
          </div>
        </Item>
        <Item className="grid grid-cols-2 rounded-full border bg-card p-1 text-sm">
          {['۷ روز', '۳۰ روز'].map((l, i) => <button key={l} onClick={() => setDur(i as 0 | 1)} className={cn('h-9 rounded-full font-semibold', dur === i && 'bg-primary text-primary-foreground')}>{t(l)}</button>)}
        </Item>
        {PLANS.map(p => (
          <Item key={p.kind}>
            <Card>
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-secondary/25 text-secondary-foreground"><p.icon className="size-5" /></span>
                <div className="flex-1"><b>{t(p.title)}</b><p className="text-xs text-muted-foreground">{t(p.sub)}</p></div>
                <Button onClick={() => buy(p)} className="rounded-full font-bold">{t('خرید')} · <span className="num">{eur(p.prices[dur])}</span></Button>
              </div>
              {p.kind === 'banner' && (
                <div className="mt-3 grid gap-2">
                  <Input value={banner} onChange={e => setBanner(e.target.value)} placeholder={t('متن بنر')} className="h-11 rounded-2xl" />
                  <div className="rounded-2xl bg-gradient-to-l from-secondary to-primary p-3 text-sm font-bold text-white">⭐ {banner || t('پیش‌نمایش بنر')}</div>
                </div>
              )}
            </Card>
          </Item>
        ))}
        {s.services.some(x => x.deal?.active) && (
          <Item>
            <h2 className="mb-2 font-bold">{t('تخفیف‌های فعال')}</h2>
            <div className="grid gap-2">
              {s.services.filter(x => x.deal?.active).map(x => (
                <Link key={x.id} to="/services/$id" params={{ id: x.id }} className="rounded-2xl bg-gradient-to-l from-secondary to-primary p-3 text-sm text-white">
                  ⭐ <b>{t(x.name)}</b> · <span className="num font-bold">{eur(x.deal!.newPrice)}</span> {t('به جای')} <s className="num">{eur(x.deal!.oldPrice)}</s>
                </Link>
              ))}
            </div>
          </Item>
        )}
        {!!s.promos.length && (
          <Item>
            <h2 className="mb-2 font-bold">{t('تبلیغات فعال')}</h2>
            <div className="grid gap-2">
              {s.promos.map(p => (
                <div key={p.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3 text-sm">
                  <Star className="size-4 fill-secondary text-secondary" />
                  <span className="flex-1 font-semibold">{t(p.label)}</span>
                  <span className="num text-xs text-muted-foreground">{t('تا')} {fa(p.until)}</span>
                </div>
              ))}
            </div>
          </Item>
        )}
      </Stagger>
    </Page>
  );
}
