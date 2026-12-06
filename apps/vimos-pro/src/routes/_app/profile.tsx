import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Check, ChevronLeft, FileUp, GraduationCap, KeyRound, Languages, MonitorSmartphone, LifeBuoy, LogOut, Mail, MapPin, Megaphone, Moon, Pencil, Phone, ShieldCheck, Tags, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { Switch } from '@project/components/ui/switch';
import { Card, Item, Page, Pill, Progress, RowLink, Stagger, TopBar } from '../../components/ui-kit';
import { DOC_INFO, DOCS, eur, fa, useStore, verifyPct } from '../../lib/store';
import { LANGS, useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/profile')({ component: Profile });

const DS = [['ناموجود', 'bad'], ['در بررسی', 'warn'], ['تأیید شد', 'ok']] as const;

const schema = z.object({
  firstName: z.string().trim().min(2, { error: 'نام کوتاه است' }),
  lastName: z.string().trim().min(2, { error: 'نام خانوادگی کوتاه است' }),
  email: z.email({ error: 'ایمیل معتبر نیست' }),
  phone: z.string().regex(/^\+?[\d\s]{8,16}$/, { error: 'شماره معتبر نیست' }),
});
type F = z.infer<typeof schema>;

function AccountSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { s, set } = useStore();
  const t = useT();
  const [f, setF] = useState<F>({ firstName: s.firstName, lastName: s.lastName, email: s.email, phone: s.phone });
  const [err, setErr] = useState<Partial<Record<keyof F, string>>>({});
  useEffect(() => { if (open) { setF({ firstName: s.firstName, lastName: s.lastName, email: s.email, phone: s.phone }); setErr({}); } }, [open]); // eslint-disable-line
  const save = () => {
    const r = schema.safeParse(f);
    if (!r.success) return setErr(Object.fromEntries(r.error.issues.map(i => [i.path[0], t(i.message)])));
    set(x => ({ ...x, ...r.data, name: `${r.data.firstName} ${r.data.lastName}` }));
    onOpenChange(false);
    toast.success(t('تغییرات ذخیره شد'));
  };
  const fields: [keyof F, string, string][] = [['firstName', 'نام', 'text'], ['lastName', 'نام خانوادگی', 'text'], ['email', 'ایمیل', 'email'], ['phone', 'شماره تلفن', 'tel']];
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]">
        <SheetHeader><SheetTitle>{t('ویرایش حساب')}</SheetTitle></SheetHeader>
        <div className="mt-4 grid gap-3">
          {fields.map(([k, l, type]) => (
            <div key={k} className="grid gap-1.5">
              <Label htmlFor={k}>{t(l)}</Label>
              <Input id={k} type={type} dir={type === 'text' ? undefined : 'ltr'} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} aria-invalid={!!err[k]} className="h-12 rounded-2xl" />
              {err[k] && <p className="text-xs text-destructive">{err[k]}</p>}
            </div>
          ))}
          <Button onClick={save} className="mt-2 h-12 rounded-full font-bold">{t('ذخیره')}</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DocSheet({ i, onClose }: { i: number | null; onClose: () => void }) {
  const { s, set } = useStore();
  const t = useT();
  const info = i === null ? null : DOC_INFO[i];
  return (
    <Sheet open={i !== null} onOpenChange={v => !v && onClose()}>
      <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]">
        {i !== null && info && (
          <>
            <SheetHeader><SheetTitle className="flex items-center gap-2">{t(DOCS[i])} <Pill tone={DS[s.docs[i]][1]}>{t(DS[s.docs[i]][0])}</Pill></SheetTitle></SheetHeader>
            <div className="mt-4 grid gap-4 text-sm">
              <div><b>{t('چرا لازم است؟')}</b><p className="mt-1 text-muted-foreground">{t(info.why)}</p></div>
              <div>
                <b>{t('چه چیزی قبول است')}</b>
                <ul className="mt-2 grid gap-2">{info.how.map(h => <li key={h} className="flex gap-2"><Check className="size-4 shrink-0 text-emerald-500" />{t(h)}</li>)}</ul>
              </div>
              {s.docs[i] === 0 ? (
                <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground">
                  <FileUp className="size-4" /> {t('ارسال فایل')}
                  <input type="file" className="sr-only" accept="image/*,.pdf" onChange={e => { if (e.target.files?.[0]) { set(x => ({ ...x, docs: x.docs.map((v, j) => (j === i ? 1 : v)) })); toast(t('سند ارسال شد · در حال بررسی')); onClose(); } }} />
                </label>
              ) : (
                <p className="rounded-2xl bg-muted p-3">{t(s.docs[i] === 2 ? 'این مدرک تأیید شده است.' : 'مدرک در حال بررسی توسط تیم است (معمولاً ۲۴ ساعت).')}</p>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Verify() {
  const { s, set } = useStore();
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const pct = verifyPct(s);
  return (
    <div id="verify" className="scroll-mt-20">
      <Card>
        <div className="mb-3 flex items-center gap-3"><ShieldCheck className="size-5 text-primary" /><b className="flex-1">{t('بررسی مدارک')}</b><span className="num font-bold text-primary">{fa(pct)}٪</span></div>
        <Progress value={pct} />
        <div className="mt-3 grid gap-2">
          {DOCS.map((d, i) => (
            <button key={d} onClick={() => setOpen(i)} className="flex items-center gap-3 rounded-2xl bg-muted/50 p-3 text-start transition active:scale-[0.98]">
              <span className="flex-1 text-sm font-medium">{t(d)}</span>
              <Pill tone={DS[s.docs[i]][1]}>{t(DS[s.docs[i]][0])}</Pill>
              <ChevronLeft className="size-4 text-muted-foreground ltr:rotate-180" />
            </button>
          ))}
        </div>
        <button className="mt-3 text-sm font-semibold text-primary" onClick={() => set(x => ({ ...x, docs: x.docs.map(v => (v === 1 ? 2 : v)) }))}>{t('شبیه‌سازی تأیید مشاور')}</button>
      </Card>
      <DocSheet i={open} onClose={() => setOpen(null)} />
    </div>
  );
}

const pwSchema = z.object({
  cur: z.string().min(1, { error: 'رمز فعلی را وارد کنید' }),
  next: z.string().regex(/^(?=.*\d)(?=.*[A-Z]).{8,}$/, { error: 'حداقل ۸ نویسه، یک عدد و یک حرف بزرگ' }),
  confirm: z.string(),
}).refine(v => v.next === v.confirm, { path: ['confirm'], error: 'تکرار رمز یکسان نیست' });

function Security() {
  const { s, set } = useStore();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ cur: '', next: '', confirm: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const save = () => {
    const r = pwSchema.safeParse(f);
    if (!r.success) return setErr(Object.fromEntries(r.error.issues.map(i => [String(i.path[0]), t(i.message)])));
    set(x => ({ ...x, pwdChanged: new Date().toISOString().slice(0, 10) }));
    setOpen(false); setF({ cur: '', next: '', confirm: '' }); setErr({});
    toast.success(t('رمز عبور تغییر کرد'));
  };
  const fields: [keyof typeof f, string][] = [['cur', 'رمز فعلی'], ['next', 'رمز جدید'], ['confirm', 'تکرار رمز جدید']];
  return (
    <Card>
      <div className="mb-2 flex items-center gap-3"><KeyRound className="size-5 text-primary" /><b className="flex-1">{t('امنیت')}</b></div>
      <button onClick={() => setOpen(true)} className="flex w-full items-center gap-3 rounded-2xl bg-muted/50 p-3 text-start">
        <span className="flex-1 text-sm font-medium">{t('تغییر رمز عبور')}</span>
        {s.pwdChanged && <span className="num text-xs text-muted-foreground">{t('آخرین تغییر')}: {fa(s.pwdChanged)}</span>}
        <ChevronLeft className="size-4 text-muted-foreground ltr:rotate-180" />
      </button>
      <button onClick={() => toast.success(t('از دستگاه‌های دیگر خارج شدید'))} className="mt-2 flex w-full items-center gap-3 rounded-2xl bg-muted/50 p-3 text-start">
        <MonitorSmartphone className="size-4 text-muted-foreground" /><span className="flex-1 text-sm font-medium">{t('خروج از همهٔ دستگاه‌ها')}</span>
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-md rounded-t-[28px]">
          <SheetHeader><SheetTitle>{t('تغییر رمز عبور')}</SheetTitle></SheetHeader>
          <div className="mt-4 grid gap-3">
            {fields.map(([k, l]) => (
              <div key={k} className="grid gap-1.5">
                <Label htmlFor={k}>{t(l)}</Label>
                <Input id={k} type="password" dir="ltr" autoComplete={k === 'cur' ? 'current-password' : 'new-password'} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} aria-invalid={!!err[k]} className="h-12 rounded-2xl" />
                {err[k] && <p className="text-xs text-destructive">{err[k]}</p>}
              </div>
            ))}
            <p className="text-xs text-muted-foreground">{t('حداقل ۸ نویسه، یک عدد و یک حرف بزرگ')}</p>
            <Button onClick={save} className="h-12 rounded-full font-bold">{t('ذخیره')}</Button>
          </div>
        </SheetContent>
      </Sheet>
    </Card>
  );
}

function Profile() {
  const { s, set } = useStore();
  const t = useT();
  const nav = useNavigate();
  const [edit, setEdit] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  return (
    <Page>
      <TopBar title="پروفایل" />
      <Stagger className="grid gap-4">
        <Item>
          <Card>
            <div className="flex items-center gap-4">
              <span className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-primary to-secondary text-2xl font-bold text-white">{t(s.firstName)[0]}</span>
              <div className="min-w-0 flex-1">
                <b className="text-lg">{t(s.firstName)} {t(s.lastName)}</b>
                <p className="text-xs text-muted-foreground">{t(verifyPct(s) === 100 ? 'پروفایل تأییدشده' : 'بررسی در جریان است')}</p>
              </div>
              <Button size="icon" variant="outline" className="rounded-full" onClick={() => setEdit(true)} aria-label={t('ویرایش')}><Pencil className="size-4" /></Button>
            </div>
            <div className="mt-3 grid gap-1.5 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Mail className="size-4" /><span dir="ltr">{s.email}</span></span>
              <span className="flex items-center gap-2"><Phone className="size-4" /><span dir="ltr">{s.phone}</span></span>
            </div>
          </Card>
        </Item>
        <Item className="grid gap-2">
          <RowLink to="/wallet" icon={<Wallet className="size-5" />} title={t('کیف پول')} sub={eur(s.balance)} />
          <RowLink to="/academy" icon={<GraduationCap className="size-5" />} title={t('آکادمی Vimos')} />
          <RowLink to="/services" icon={<Tags className="size-5" />} title={t('خدمات و قیمت')} sub={`${fa(s.services.filter(x => x.active).length)} ${t('فعال')}`} />
          <RowLink to="/promote" icon={<Megaphone className="size-5" />} title={t('تبلیغات')} />
          <RowLink to="/support" icon={<LifeBuoy className="size-5" />} title={t('پشتیبانی')} />
        </Item>
        <Item><Verify /></Item>
        <Item><Security /></Item>
        <Item>
          <Card>
            <div className="flex items-center gap-3"><Languages className="size-5 text-primary" /><b className="flex-1">{t('زبان')}</b></div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {LANGS.map(l => (
                <button key={l.id} onClick={() => set(x => ({ ...x, lang: l.id }))} className={cn('h-11 rounded-full border text-sm font-semibold transition', s.lang === l.id ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{l.flag} {l.label}</button>
              ))}
            </div>
          </Card>
        </Item>
        <Item>
          <Card>
            <div className="flex items-center gap-3"><MapPin className="size-5 text-primary" /><b className="flex-1">{t('شعاع فعالیت')}</b></div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[5, 10, 20, 30].map(r => (
                <button key={r} onClick={() => set(x => ({ ...x, radius: r }))} className={cn('h-11 rounded-full border text-sm font-semibold transition', s.radius === r ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{fa(r)} {t('کیلومتر')}</button>
              ))}
            </div>
          </Card>
        </Item>
        <Item>
          <Card className="flex items-center gap-3"><Moon className="size-5 text-primary" /><b className="flex-1">{t('حالت تیره')}</b><Switch checked={dark} onCheckedChange={setDark} aria-label={t('حالت تیره')} /></Card>
        </Item>
        <Item>
          <Button variant="outline" onClick={() => nav({ to: '/' })} className="h-12 w-full rounded-full"><LogOut className="size-4" /> {t('خروج')}</Button>
        </Item>
      </Stagger>
      <AccountSheet open={edit} onOpenChange={setEdit} />
    </Page>
  );
}
