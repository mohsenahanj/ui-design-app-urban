import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownCircle, ArrowUpCircle, BadgeCheck, Landmark, Loader2, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { Card, Empty, Item, Page, Pill, Stagger, TopBar } from '../../components/ui-kit';
import { eur, uid, useStore, type Bank } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/wallet')({ component: WalletPage });

const toNum = (v: string) => Number(v.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(',', '.'));
const mask = (iban: string) => `${iban.slice(0, 4)} •••• ${iban.slice(-4)}`;
const bankSchema = z.object({
  holder: z.string().trim().min(3, { error: 'نام صاحب حساب را وارد کنید' }),
  iban: z.string().transform(v => v.replace(/\s/g, '').toUpperCase()).pipe(z.string().regex(/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/, { error: 'IBAN معتبر نیست' })),
  bank: z.string().trim(),
});

function AddBank({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { s, set } = useStore();
  const t = useT();
  const [f, setF] = useState({ holder: `${s.firstName} ${s.lastName}`, iban: '', bank: '' });
  const [err, setErr] = useState('');
  const save = () => {
    const r = bankSchema.safeParse(f);
    if (!r.success) return setErr(t(r.error.issues[0].message));
    const id = uid();
    set(x => ({ ...x, banks: [...x.banks, { id, ...r.data, bank: r.data.bank || 'Bank', status: 'pending' }] }));
    toast(t('حساب اضافه شد · در حال تأیید خودکار'));
    setF({ ...f, iban: '', bank: '' }); setErr('');
    onOpenChange(false);
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]">
        <SheetHeader><SheetTitle>{t('افزودن حساب بانکی')}</SheetTitle></SheetHeader>
        <div className="mt-4 grid gap-3">
          <Label htmlFor="h">{t('نام صاحب حساب')}</Label>
          <Input id="h" value={f.holder} onChange={e => setF({ ...f, holder: e.target.value })} className="h-12 rounded-2xl" />
          <Label htmlFor="i">IBAN</Label>
          <Input id="i" dir="ltr" value={f.iban} onChange={e => setF({ ...f, iban: e.target.value })} placeholder="FR76 3000 6000 0112 3456 7890 189" className="h-12 rounded-2xl font-mono" />
          <Label htmlFor="b">{t('نام بانک')}</Label>
          <Input id="b" value={f.bank} onChange={e => setF({ ...f, bank: e.target.value })} placeholder="Crédit Agricole" className="h-12 rounded-2xl" />
          <p className="text-xs text-muted-foreground">{t('تأیید خودکار با نام و IBAN ظرف چند ثانیه انجام می‌شود.')}</p>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <Button onClick={save} className="h-12 rounded-full font-bold">{t('ذخیره')}</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function BankRow({ b }: { b: Bank }) {
  const { set } = useStore();
  const t = useT();
  useEffect(() => {
    if (b.status !== 'pending') return;
    const id = setTimeout(() => { set(x => ({ ...x, banks: x.banks.map(y => (y.id === b.id ? { ...y, status: 'verified' } : y)) })); toast.success(t('حساب بانکی تأیید شد')); }, 4000);
    return () => clearTimeout(id);
  }, [b.id, b.status]); // eslint-disable-line
  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3 rounded-2xl border bg-card p-3">
      <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground"><Landmark className="size-5" /></span>
      <div className="min-w-0 flex-1"><b className="block truncate text-sm">{b.bank}</b><span dir="ltr" className="font-mono text-xs text-muted-foreground">{mask(b.iban)}</span></div>
      {b.status === 'verified' ? <Pill tone="ok"><BadgeCheck className="me-1 size-3.5" />{t('تأییدشده')}</Pill> : <Pill tone="warn"><Loader2 className="me-1 size-3.5 animate-spin" />{t('در انتظار تأیید')}</Pill>}
      <Button size="icon" variant="ghost" className="rounded-full text-destructive" aria-label={t('حذف حساب')} onClick={() => set(x => ({ ...x, banks: x.banks.filter(y => y.id !== b.id) }))}><Trash2 className="size-4" /></Button>
    </motion.div>
  );
}

function WalletPage() {
  const { s, set } = useStore();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [add, setAdd] = useState(false);
  const [amt, setAmt] = useState('');
  const [to, setTo] = useState('');
  const [err, setErr] = useState('');
  const verified = s.banks.filter(b => b.status === 'verified');
  const inc = s.txs.filter(x => x.amount > 0).reduce((a, b) => a + b.amount, 0);
  const out = s.txs.filter(x => x.amount < 0).reduce((a, b) => a - b.amount, 0);
  const startWithdraw = () => {
    if (!verified.length) { toast.error(t('اول یک حساب بانکی تأییدشده اضافه کنید')); return setAdd(true); }
    setTo(verified[0].id); setOpen(true);
  };
  const withdraw = () => {
    const a = toNum(amt);
    const bank = verified.find(b => b.id === to);
    if (!bank) return setErr(t('اول یک حساب بانکی تأییدشده اضافه کنید'));
    if (!(a > 0)) return setErr(t('مبلغ را وارد کنید'));
    if (a > s.balance) return setErr(t('موجودی کافی نیست'));
    set(x => ({ ...x, balance: x.balance - a, txs: [{ id: uid(), label: `${t('برداشت')} → ${bank.bank} ${bank.iban.slice(-4)}`, amount: -a, date: 'امروز' }, ...x.txs] }));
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
            <Button onClick={startWithdraw} className="mt-4 rounded-full bg-secondary font-bold text-secondary-foreground hover:bg-secondary/90">{t('برداشت')}</Button>
          </div>
        </Item>
        <Item className="grid grid-cols-2 gap-2">
          <Card><p className="text-xs text-muted-foreground">{t('ورودی این ماه')}</p><b className="num text-lg text-emerald-600">+{eur(inc)}</b></Card>
          <Card><p className="text-xs text-muted-foreground">{t('خروجی این ماه')}</p><b className="num text-lg">−{eur(out)}</b></Card>
        </Item>
        <Item>
          <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">{t('حساب‌های بانکی')}</h2><Button size="sm" variant="outline" className="rounded-full" onClick={() => setAdd(true)}><Plus className="size-4" />{t('افزودن حساب بانکی')}</Button></div>
          <div className="grid gap-2">
            <AnimatePresence>{s.banks.map(b => <BankRow key={b.id} b={b} />)}</AnimatePresence>
            {!s.banks.length && <Empty icon={<Landmark className="size-6" />} title="حسابی متصل نیست" sub="برای برداشت، حساب بانکی خود را متصل کنید." />}
          </div>
        </Item>
        <Item><h2 className="font-bold">{t('تراکنش‌ها')}</h2></Item>
        {s.txs.map(x => (
          <Item key={x.id}>
            <div className="flex items-center gap-3 rounded-2xl border bg-card p-3">
              {x.amount > 0 ? <ArrowDownCircle className="size-5 text-emerald-500" /> : <ArrowUpCircle className="size-5 text-muted-foreground" />}
              <div className="flex-1"><b className="text-sm">{x.label.split(' · ').map(t).join(' · ')}</b><p className="text-xs text-muted-foreground">{t(x.date)}</p></div>
              <b className={cn('num text-sm', x.amount > 0 && 'text-emerald-600')}>{x.amount > 0 ? '+' : '−'}{eur(Math.abs(x.amount))}</b>
            </div>
          </Item>
        ))}
      </Stagger>
      <AddBank open={add} onOpenChange={setAdd} />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]">
          <SheetHeader><SheetTitle>{t('برداشت از کیف پول')}</SheetTitle></SheetHeader>
          <div className="mt-4 grid gap-3">
            <Input inputMode="decimal" value={amt} onChange={e => setAmt(e.target.value)} placeholder="€" className="h-12 rounded-2xl" />
            <p className="text-sm text-muted-foreground">{t('موجودی')}: {eur(s.balance)}</p>
            <Label>{t('واریز به')}</Label>
            <div className="grid gap-2">
              {verified.map(b => (
                <button key={b.id} onClick={() => setTo(b.id)} className={cn('flex items-center gap-3 rounded-2xl border p-3 text-start transition', to === b.id && 'border-primary bg-primary/5 ring-2 ring-primary/20')}>
                  <Landmark className="size-5 text-primary" /><span className="flex-1 text-sm font-semibold">{b.bank}</span><span dir="ltr" className="font-mono text-xs">{mask(b.iban)}</span>
                </button>
              ))}
            </div>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <Button onClick={withdraw} className="h-12 rounded-full font-bold">{t('تأیید برداشت')}</Button>
          </div>
        </SheetContent>
      </Sheet>
    </Page>
  );
}
