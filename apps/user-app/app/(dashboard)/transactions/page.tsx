import Link from 'next/link';
import { ReceiptText } from 'lucide-react';
import { getActivity, getUserId, type Activity, type ActivityKind } from '../../lib/data';
import { formatDay } from '../../lib/money';
import { ActivityList } from '../../../components/ActivityList';
import { EmptyState } from '../../../components/States';
import { PageHeader } from '../../../components/PageHeader';

const FILTERS: { value: '' | ActivityKind; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'added', label: 'Added' },
  { value: 'sent', label: 'Sent' },
  { value: 'received', label: 'Received' },
];

const EMPTY: Record<string, { title: string; body: string; href: string; cta: string }> = {
  '': { title: 'No transactions yet', body: 'Add money from the simulated bank to make your first one.', href: '/add-money', cta: 'Add money' },
  added: { title: 'No money added yet', body: 'Top-ups from the simulated bank show up here.', href: '/add-money', cta: 'Add money' },
  sent: { title: "You haven't sent money yet", body: 'Transfers you make to other users show up here.', href: '/send', cta: 'Send money' },
  received: { title: 'Nothing received yet', body: 'Money other users send to your number shows up here.', href: '/dashboard', cta: 'Back to home' },
};

function groupByDay(items: Activity[]) {
  const groups: { day: string; items: Activity[] }[] = [];
  for (const item of items) {
    const day = formatDay(item.time);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type = '' } = await searchParams;
  const active = FILTERS.some((f) => f.value === type) ? (type as '' | ActivityKind) : '';
  const userId = (await getUserId())!;
  const items = await getActivity(userId, { kind: active || undefined, limit: 100 });
  const empty = EMPTY[active]!;

  return (
    <>
      <PageHeader title="Transactions" sub="Your top-ups and transfers, newest first." />

      <nav aria-label="Filter transactions" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max border border-line bg-card">
          {FILTERS.map((f) => {
            const selected = f.value === active;
            return (
              <li key={f.label} className="border-r border-line last:border-r-0">
                <Link
                  href={f.value ? `/transactions?type=${f.value}` : '/transactions'}
                  aria-current={selected ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center px-4 text-[15px] font-medium transition-colors duration-150 ${
                    selected ? 'bg-ink text-accent-ink' : 'text-text hover:bg-surface'
                  }`}
                >
                  {f.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-5 space-y-6">
        {items.length === 0 ? (
          <div className="panel">
            <EmptyState
              icon={ReceiptText}
              title={empty.title}
              body={empty.body}
              action={<Link href={empty.href} className="btn btn-primary">{empty.cta}</Link>}
            />
          </div>
        ) : (
          groupByDay(items).map((g) => (
            <section key={g.day} aria-label={g.day}>
              <h2 className="mb-2 text-[13px] font-medium text-muted">{g.day}</h2>
              <div className="panel">
                <ActivityList items={g.items} timeOnly />
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
}
