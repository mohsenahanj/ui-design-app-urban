import { createFileRoute, Link } from '@tanstack/react-router';
import { CheckCircle2, PlayCircle } from 'lucide-react';
import { Item, Page, Progress, Stagger, TopBar } from '../../components/ui-kit';
import { fa, MODULES, useStore } from '../../lib/store';
import { useT } from '../../lib/i18n';

export const Route = createFileRoute('/_app/academy/')({ component: AcademyList });

function AcademyList() {
  const { s } = useStore();
  const t = useT();
  const n = MODULES.filter(m => (s.quiz[m.id] ?? 0) >= 2).length;
  return (
    <Page>
      <TopBar title="آکادمی Vimos" back />
      <Stagger className="grid gap-4">
        <Item>
          <div className="rounded-3xl border bg-card p-4">
            <div className="mb-2 flex justify-between text-sm"><b>{fa(n)} {t('از ۴ درس')}</b><span className="num text-primary">{fa(n * 25)}٪</span></div>
            <Progress value={n * 25} />
          </div>
        </Item>
        {MODULES.map((m, i) => {
          const done = (s.quiz[m.id] ?? 0) >= 2;
          return (
            <Item key={m.id}>
              <Link to="/academy/$id" params={{ id: m.id }} className="block overflow-hidden rounded-3xl border bg-card shadow-sm transition active:scale-[0.98]">
                <div className="relative h-32">
                  <img src={m.img} alt="" className="size-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <PlayCircle className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-white/90" />
                  <span className="absolute bottom-2 start-3 text-xs font-semibold text-white">{t('درس')} {fa(i + 1)} · {t(m.d)}</span>
                </div>
                <div className="flex items-center gap-2 p-3.5">
                  <b className="flex-1">{t(m.t)}</b>
                  {done && <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600"><CheckCircle2 className="size-4" />{t('قبول شد')}</span>}
                </div>
              </Link>
            </Item>
          );
        })}
      </Stagger>
    </Page>
  );
}
