import { createFileRoute, Link } from '@tanstack/react-router';
import { MessageCircle } from 'lucide-react';
import { Empty, Item, Page, Stagger, TopBar } from '../../components/ui-kit';
import { fa, useStore, type Thread } from '../../lib/store';
import { cn } from '@project/components/lib/utils';
import { useT } from '../../lib/i18n';

export const Route = createFileRoute('/_app/messages/')({ head: () => ({ meta: [{ title: 'پیام‌ها · Vimos Pro' }] }), component: Messages });

function Row({ t }: { t: Thread }) {
  const tr = useT();
  const last = t.messages[t.messages.length - 1];
  return (
    <Link to="/messages/$id" params={{ id: t.id }} className={cn('flex items-center gap-3 rounded-3xl border bg-card p-3.5 shadow-sm transition active:scale-[0.98]', t.archived && 'opacity-60')}>
      <span className="relative grid size-12 place-items-center rounded-full bg-gradient-to-br from-primary to-secondary text-lg font-bold text-white">
        {tr(t.name)[0]}
        {t.online && !t.archived && <i className="absolute bottom-0 start-0 size-3 rounded-full border-2 border-card bg-emerald-500" />}
      </span>
      <div className="min-w-0 flex-1">
        <b>{tr(t.name)}</b> <span className="text-xs text-muted-foreground">· {tr(t.project)}</span>
        <p className="truncate text-sm text-muted-foreground">{last && tr(last.text)}</p>
      </div>
      <span className="num text-xs text-muted-foreground">{last && fa(last.time)}</span>
    </Link>
  );
}

function Messages() {
  const { s } = useStore();
  const t = useT();
  const active = s.threads.filter(t => !t.archived), arch = s.threads.filter(t => t.archived);
  return (
    <Page>
      <TopBar title="پیام‌ها" />
      <Stagger className="grid gap-2.5">
        {active.map(t => <Item key={t.id}><Row t={t} /></Item>)}
        {!active.length && <Empty icon={<MessageCircle className="size-6" />} title="گفتگوی فعالی نیست" sub="گفتگوهای شما اینجا نمایش داده می‌شود." />}
        {arch.length > 0 && <Item><p className="mt-4 text-sm text-muted-foreground">{t('بایگانی‌شده')}</p></Item>}
        {arch.map(t => <Item key={t.id}><Row t={t} /></Item>)}
      </Stagger>
    </Page>
  );
}
