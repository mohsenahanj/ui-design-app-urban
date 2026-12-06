import { createFileRoute } from '@tanstack/react-router';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { Card, Item, Page, Stagger, TopBar } from '../../components/ui-kit';
import { eur, uid, useStore } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/wallet')({ component: WalletPage });

const toNum = (v: string) => Number(v.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(',', '.'));

function WalletPage() {
  const { s, set } = useStore();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [amt, setAmt] = useState('');
  const [err, setErr] = useState('');
  const inc = s.txs.filter(x => x.amount > 0).reduce((a, b) => a + b.amount, 0);
  const out = s.txs.filter(x => x.amount < 0).reduce((a, b) => a - b.amount, 0);
  const withdraw = () => {
    const a = toNum(amt);
    if (!(a > 0)) return setErr(t('مبلغ را وارد کنید'));
    if (a > s.balance) return setErr(t('موجودی کافی نیست'));
    set(x => ({ ...x, balance: x.balance - a, txs: [{ id: uid(), label: 'برداشت', amount: -a, date: 'امروز' }, ...x.txs] }));
    setOpen(false); setAmt(''); setErr('');
    toast.success(t('درخواست برداشت ثبت شد'));
  };
  return (
    <Page>
      <TopBar title="کیف پول" back />
      <Stagger className="grid gap-4">
        <Item>
          <div className="hero-grad rounded-[28px] p-5 text-white shadow-xl">
            <p className="text-sm text-white/70">{t('موجودی قابل برداشت')}</p>
            <p className="num mt-1 text-4xl font-extrabold">{eur(s.balance)}</p>
            <Button onClick={() => setOpen(true)} className="mt-4 rounded-full bg-secondary font-bold text-secondary-foreground hover:bg-secondary/90">{t('برداشت')}</Button>
          </div>
        </Item>
        <Item className="grid grid-cols-2 gap-2">
          <Card><p className="text-xs text-muted-foreground">{t('ورودی این ماه')}</p><b className="num text-lg text-emerald-600">+{eur(inc)}</b></Card>
          <Card><p className="text-xs text-muted-foreground">{t('خروجی این ماه')}</p><b className="num text-lg">−{eur(out)}</b></Card>
        </Item>
        <Item><h2 className="font-bold">{t('تراکنش‌ها')}</h2></Item>
        {s.txs.map(x => (
          <Item key={x.id}>
            <div className="flex items-center gap-3 rounded-2xl border bg-card p-3">
              {x.amount > 0 ? <ArrowDownCircle className="size-5 text-emerald-500" /> : <ArrowUpCircle className="size-5 text-muted-foreground" />}
              <div className="flex-1"><b className="text-sm">{x.label}</b><p className="text-xs text-muted-foreground">{x.date}</p></div>
              <b className={cn('num text-sm', x.amount > 0 && 'text-emerald-600')}>{x.amount > 0 ? '+' : '−'}{eur(Math.abs(x.amount))}</b>
            </div>
          </Item>
        ))}
      </Stagger>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]">
          <SheetHeader><SheetTitle>{t('برداشت از کیف پول')}</SheetTitle></SheetHeader>
          <div className="mt-4 grid gap-3">
            <Input inputMode="decimal" value={amt} onChange={e => setAmt(e.target.value)} placeholder="€" className="h-12 rounded-2xl" />
            <p className="text-sm text-muted-foreground">{t('موجودی')}: {eur(s.balance)}</p>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <Button onClick={withdraw} className="h-12 rounded-full font-bold">{t('تأیید برداشت')}</Button>
          </div>
        </SheetContent>
      </Sheet>
    </Page>
  );
}
