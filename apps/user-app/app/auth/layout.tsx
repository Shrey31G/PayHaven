import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../lib/auth";
import { Brand, DemoBadge } from "../../components/Brand";

const POINTS = [
  "Top-ups go through a simulated bank and are confirmed by a webhook.",
  "Transfers move money between PayHaven users by phone number.",
  "Balances are stored in paise and updated inside database transactions.",
];

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="flex flex-1 flex-col px-5 sm:px-10">
        <header className="flex items-center justify-between py-4 lg:py-6">
          <Brand />
          <span className="lg:hidden">
            <DemoBadge />
          </span>
        </header>
        <main className="flex flex-1 items-start justify-center pb-12 pt-4 sm:items-center sm:pt-0">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>
      <aside className="on-inv hidden flex-col justify-between bg-inv px-12 py-10 text-inv-ink lg:flex lg:w-[40%]">
        <DemoBadge inverted />
        <div>
          <p className="display text-[34px] leading-[1.08]">A wallet you can try without real money.</p>
          <ul className="mt-8 space-y-4 text-[15px] leading-relaxed text-inv-muted">
            {POINTS.map((p, i) => (
              <li key={p} className="flex gap-3">
                <span className="num font-mono text-[13px] text-inv-ink">{String(i + 1).padStart(2, "0")}</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-inv-muted">A portfolio project. Every balance and payment here is simulated.</p>
      </aside>
    </div>
  );
}
