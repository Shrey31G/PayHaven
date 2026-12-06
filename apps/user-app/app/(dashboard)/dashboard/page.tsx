import Link from "next/link";
import { ArrowRight, ArrowUpRight, ListOrdered, Plus, ReceiptText } from "lucide-react";
import { getActivity, getBalance, getUser, getUserId } from "../../lib/data";
import { ActivityList } from "../../../components/ActivityList";
import { Money } from "../../../components/Money";
import { EmptyState } from "../../../components/States";

const ACTIONS = [
  { href: "/add-money", label: "Add money", body: "From the simulated bank", Icon: Plus },
  { href: "/send", label: "Send", body: "To a phone number", Icon: ArrowUpRight },
  { href: "/transactions", label: "History", body: "Every transaction", Icon: ListOrdered },
];

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export default async function DashboardPage() {
  const userId = (await getUserId())!;
  const [user, balance, recent] = await Promise.all([getUser(userId), getBalance(userId), getActivity(userId, { limit: 5 })]);
  const firstName = user?.name?.split(" ")[0];

  return (
    <>
      <h1 className="display text-[30px] leading-tight text-ink lg:text-[36px]">
        {greeting()}
        {firstName ? `, ${firstName}` : ""}
      </h1>

      <section aria-labelledby="balance-heading" className="on-inv mt-6 bg-inv p-5 text-inv-ink sm:p-7 lg:mt-8">
        <h2 id="balance-heading" className="text-[14px] text-inv-muted">Wallet balance</h2>
        <Money paise={balance.amount} className="display mt-2 block text-[40px] leading-none sm:text-[52px]" />
        {balance.locked > 0 ? (
          <p className="mt-2 text-[14px] text-inv-muted">
            <Money paise={balance.locked} /> on hold
          </p>
        ) : null}

        <nav aria-label="Quick actions" className="mt-7 grid grid-cols-3 gap-2 sm:gap-3">
          {ACTIONS.map(({ href, label, body, Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex min-h-[64px] flex-col items-start justify-between gap-3 border border-inv-muted/50 p-3 transition-colors duration-150 hover:border-inv-ink hover:bg-inv-surface active:translate-y-px sm:p-4"
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>
                <span className="block text-[15px] font-medium leading-tight">{label}</span>
                <span className="mt-0.5 hidden text-[13px] text-inv-muted sm:block">{body}</span>
              </span>
            </Link>
          ))}
        </nav>
      </section>

      <section aria-labelledby="recent-heading" className="mt-8 lg:mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-heading" className="text-[17px] font-medium text-text">Recent transactions</h2>
          {recent.length ? (
            <Link href="/transactions" className="inline-flex min-h-[44px] items-center gap-1 text-[15px] font-medium text-ink underline-offset-[3px] hover:underline">
              See all transactions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
        <div className="panel">
          {recent.length ? (
            <ActivityList items={recent} />
          ) : (
            <EmptyState
              icon={ReceiptText}
              title="No transactions yet"
              body="Add money from the simulated bank to make your first one."
              action={<Link href="/add-money" className="btn btn-primary">Add money</Link>}
            />
          )}
        </div>
      </section>
    </>
  );
}
