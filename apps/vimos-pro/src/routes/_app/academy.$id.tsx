import { createFileRoute } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Check, GraduationCap, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Card, Empty, Item, Page, Stagger, TopBar } from '../../components/ui-kit';
import { MODULES, useStore } from '../../lib/store';
import { useT } from '../../lib/i18n';
import { cn } from '@project/components/lib/utils';

export const Route = createFileRoute('/_app/academy/$id')({ component: Lesson });

function Quiz({ id }: { id: string }) {
  const { s, set } = useStore();
  const t = useT();
  const m = MODULES.find(x => x.id === id)!;
  const [ans, setAns] = useState<(number | null)[]>(m.quiz.map(() => null));
  const [checked, setChecked] = useState(false);
  const passed = (s.quiz[id] ?? 0) >= m.quiz.length;
  const submit = () => {
    const score = ans.filter((a, i) => a === m.quiz[i].ok).length;
    setChecked(true);
    set(x => ({ ...x, quiz: { ...x.quiz, [id]: Math.max(score, x.quiz[id] ?? 0) } }));
    if (score === m.quiz.length) toast.success(t('عالی! آزمون را قبول شدید'));
    else toast.error(t('چند پاسخ نادرست است'));
  };
  return (
    <Card>
      <div className="mb-3 flex items-center gap-2"><GraduationCap className="size-5 text-primary" /><b className="flex-1">{t('آزمون')}</b>{passed && <span className="text-xs font-semibold text-emerald-600">✓ {t('قبول شد')}</span>}</div>
      <div className="grid gap-4">
        {m.quiz.map((q, qi) => (
          <div key={q.q}>
            <p className="mb-2 text-sm font-semibold">{qi + 1}. {t(q.q)}</p>
            <div className="grid gap-1.5">
              {q.a.map((a, ai) => {
                const sel = ans[qi] === ai;
                const right = checked && ai === q.ok && sel;
                const wrong = checked && sel && ai !== q.ok;
                return (
                  <button key={a} disabled={checked} onClick={() => setAns(p => p.map((v, j) => (j === qi ? ai : v)))}
                    className={cn('flex items-center gap-2 rounded-2xl border p-3 text-start text-sm transition', sel && 'border-primary bg-primary/10', right && 'border-emerald-500 bg-emerald-500/10', wrong && 'border-destructive bg-destructive/10')}>
                    <span className="flex-1">{t(a)}</span>{right && <Check className="size-4 text-emerald-600" />}{wrong && <X className="size-4 text-destructive" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {checked ? (
        <Button variant="outline" className="mt-4 h-12 w-full rounded-full" onClick={() => { setChecked(false); setAns(m.quiz.map(() => null)); }}>{t('تلاش دوباره')}</Button>
      ) : (
        <Button disabled={ans.includes(null)} className="mt-4 h-12 w-full rounded-full font-bold" onClick={submit}>{t('ثبت پاسخ‌ها')}</Button>
      )}
    </Card>
  );
}

function Lesson() {
  const { id } = Route.useParams();
  const t = useT();
  const m = MODULES.find(x => x.id === id);
  if (!m) return <Page><TopBar title="آکادمی" back /><Empty icon={<GraduationCap className="size-6" />} title="درس پیدا نشد" sub="" /></Page>;
  return (
    <Page>
      <TopBar title={m.t} back />
      <Stagger className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Item className="min-w-0">
          <p className="mb-2 text-sm font-semibold text-muted-foreground">{t('ویدیو')}</p>
          <video src={m.video} poster={m.img} controls playsInline className="aspect-video w-full max-w-full rounded-3xl object-cover bg-black shadow-lg" />
        </Item>
        <Item className="min-w-0"><Card><p className="leading-7 break-words">{t(m.body)}</p></Card></Item>
        <Item className="min-w-0">
          <p className="mb-2 text-sm font-semibold text-muted-foreground">{t('گالری')}</p>
          <div className="no-scrollbar -mx-5 flex snap-x gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
            {MODULES.map(x => (
              <motion.img key={x.id} whileTap={{ scale: 0.96 }} src={x.img} alt="" className="h-28 w-44 shrink-0 snap-start rounded-2xl object-cover" />
            ))}
          </div>
        </Item>
        <Item className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-3"><Quiz key={m.id} id={m.id} /></Item>
      </Stagger>
    </Page>
  );
}
