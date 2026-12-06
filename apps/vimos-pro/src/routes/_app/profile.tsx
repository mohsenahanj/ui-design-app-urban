import { createFileRoute } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowDownCircle, ArrowUpCircle, Check, FileUp, GraduationCap, LogOut, MapPin, Moon, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { Switch } from '@project/components/ui/switch';
import { Card, Item, Page, Pill, Progress, Stagger, TopBar } from '../../components/ui-kit';
import { DOCS, eur, fa, MODULES, uid, useStore, verifyPct } from '../../lib/store';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/profile')({ head: () => ({ meta: [{ title: 'پروفایل · Vimos Pro' }] }), component: Profile });

const DS = [['ناموجود', 'bad'], ['در بررسی', 'warn'], ['تأیید شد', 'ok']] as const;

function Wallet() {
  const { s, set } = useStore();
  const [open, setOpen] = useState(false);
  const [amt, setAmt] = useState('');
  const [err, setErr] = useState('');
  const withdraw = () => {
    const a = Number(amt.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))));
    if (!(a > 0)) return setErr('مبلغ را وارد کنید');
    if (a > s.balance) return setErr('موجودی کافی نیست');
    set(x => ({ ...x, balance: x.balance - a, txs: [{ id: uid(), label: 'برداشت', amount: -a, date: 'امروز' }, ...x.txs] }));
    setOpen(false); setAmt(''); setErr('');
    toast.success('درخواست برداشت ثبت شد');
  };
  return (
    <div id="wallet">
      <div className="hero-grad rounded-[28px] p-5 text-white shadow-xl">
        <p className="text-sm text-white/70">موجودی کیف پول</p>
        <p className="num mt-1 text-4xl font-extrabold">{eur(s.balance)}</p>
        <Button onClick={() => setOpen(true)} className="mt-4 rounded-full bg-secondary font-bold text-secondary-foreground hover:bg-secondary/90">برداشت</Button>
      </div>
      <div className="mt-3 grid gap-2">
        {s.txs.slice(0, 4).map(t => (
          <div key={t.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3">
            {t.amount > 0 ? <ArrowDownCircle className="size-5 text-emerald-500" /> : <ArrowUpCircle className="size-5 text-muted-foreground" />}
            <div className="flex-1"><b className="text-sm">{t.label}</b><p className="text-xs text-muted-foreground">{t.date}</p></div>
            <b className={cn('num text-sm', t.amount > 0 && 'text-emerald-600')}>{t.amount > 0 ? '+' : '−'}{eur(Math.abs(t.amount))}</b>
          </div>
        ))}
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]" dir="rtl">
          <SheetHeader><SheetTitle>برداشت از کیف پول</SheetTitle></SheetHeader>
          <div className="mt-4 grid gap-3">
            <Input inputMode="numeric" value={amt} onChange={e => setAmt(e.target.value)} placeholder="مبلغ (€)" className="h-12 rounded-2xl" />
            <p className="text-sm text-muted-foreground">موجودی: {eur(s.balance)}</p>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <Button onClick={withdraw} className="h-12 rounded-full font-bold">تأیید برداشت</Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Verify() {
  const { s, set } = useStore();
  const pct = verifyPct(s);
  return (
    <Card className="scroll-mt-20">
      <div className="mb-3 flex items-center gap-3"><ShieldCheck className="size-5 text-primary" /><b className="flex-1">بررسی مدارک</b><span className="num font-bold text-primary">{fa(pct)}٪</span></div>
      <Progress value={pct} />
      <div className="mt-3 grid gap-2">
        {DOCS.map((d, i) => (
          <div key={d} className="flex items-center gap-3 rounded-2xl bg-muted/50 p-2.5">
            <span className="flex-1 text-sm font-medium">{d}</span>
            <Pill tone={DS[s.docs[i]][1]}>{DS[s.docs[i]][0]}</Pill>
            {s.docs[i] === 0 && (
              <label className="grid size-9 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground" aria-label={`ارسال ${d}`}>
                <FileUp className="size-4" />
                <input type="file" className="sr-only" accept="image/*,.pdf" onChange={e => { if (e.target.files?.[0]) { set(x => ({ ...x, docs: x.docs.map((v, j) => (j === i ? 1 : v)) })); toast('سند ارسال شد · در حال بررسی'); } }} />
              </label>
            )}
          </div>
        ))}
      </div>
      <button className="mt-3 text-sm font-semibold text-primary" onClick={() => set(x => ({ ...x, docs: x.docs.map(v => (v === 1 ? 2 : v)) }))}>شبیه‌سازی تأیید مشاور</button>
    </Card>
  );
}

function Academy() {
  const { s, set } = useStore();
  const n = s.modules.filter(Boolean).length;
  return (
    <Card>
      <div className="mb-3 flex items-center gap-3"><GraduationCap className="size-5 text-primary" /><b className="flex-1">آکادمی Vimos</b><span className="text-sm text-muted-foreground">{fa(n)} از ۴</span></div>
      <Progress value={n * 25} />
      <div className="mt-3 grid gap-2">
        {MODULES.map((m, i) => (
          <button key={m.t} onClick={() => { set(x => ({ ...x, modules: x.modules.map((v, j) => (j === i ? !v : v)) })); if (!s.modules[i]) toast.success('ماژول انجام شد'); }} className="flex items-center gap-3 rounded-2xl bg-muted/50 p-2.5 text-start">
            <motion.span animate={{ scale: s.modules[i] ? [1, 1.3, 1] : 1 }} className={cn('grid size-7 place-items-center rounded-full border-2', s.modules[i] ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40')}>
              {s.modules[i] && <Check className="size-4" />}
            </motion.span>
            <span className="flex-1 text-sm font-medium">{m.t}</span>
            <span className="text-xs text-muted-foreground">{m.d}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

function Profile() {
  const { s, set } = useStore();
  const nav = useNavigate();
  const [dark, setDark] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  return (
    <Page>
      <TopBar title="پروفایل" />
      <Stagger className="grid gap-4">
        <Item>
          <Card className="flex items-center gap-4">
            <span className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-primary to-secondary text-2xl font-bold text-white">{s.name[0]}</span>
            <div className="flex-1">
              <Input value={s.name} onChange={e => set(x => ({ ...x, name: e.target.value }))} aria-label="نام" className="h-10 rounded-xl border-transparent px-1 text-lg font-bold focus-visible:border-input" />
              <p className="text-xs text-muted-foreground">{verifyPct(s) === 100 ? 'پروفایل تأییدشده' : 'بررسی در جریان است'}</p>
            </div>
          </Card>
        </Item>
        <Item><Wallet /></Item>
        <Item><Verify /></Item>
        <Item><Academy /></Item>
        <Item>
          <Card>
            <div className="flex items-center gap-3"><MapPin className="size-5 text-primary" /><b className="flex-1">شعاع فعالیت</b></div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[5, 10, 20, 30].map(r => (
                <button key={r} onClick={() => set(x => ({ ...x, radius: r }))} className={cn('h-11 rounded-full border text-sm font-semibold transition', s.radius === r ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{fa(r)} کیلومتر</button>
              ))}
            </div>
          </Card>
        </Item>
        <Item>
          <Card className="flex items-center gap-3"><Moon className="size-5 text-primary" /><b className="flex-1">حالت تیره</b><Switch checked={dark} onCheckedChange={setDark} aria-label="حالت تیره" /></Card>
        </Item>
        <Item>
          <Button variant="outline" onClick={() => nav({ to: '/' })} className="h-12 w-full rounded-full"><LogOut className="size-4" /> خروج</Button>
        </Item>
      </Stagger>
    </Page>
  );
}
