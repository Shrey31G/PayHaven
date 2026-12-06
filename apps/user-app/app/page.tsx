import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CircleCheck, Github, Landmark, Smartphone, Webhook } from "lucide-react";
import { authOptions } from "./lib/auth";
import { Brand, DemoBadge } from "../components/Brand";
import { DemoButton } from "../components/DemoButton";
import { ActivityList } from "../components/ActivityList";
import { Money } from "../components/Money";
import type { Activity } from "./lib/data";

const REPO_URL = "https://github.com/Shrey31G/Bhai-Wallet";

const STEPS = [
  { title: "PayHaven app", body: "Creates the top-up as processing", Icon: Smartphone },
  { title: "Simulated bank", body: "You approve the payment", Icon: Landmark },
  { title: "Webhook", body: "Checks token, user and amount", Icon: Webhook },
  { title: "Balance updated", body: "Top-up marked as success", Icon: CircleCheck },
];

const STACK = ["Next.js 15", "React 19", "TypeScript", "NextAuth", "Prisma", "PostgreSQL", "Tailwind CSS", "Turborepo"];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

const PREVIEW: Activity[] = [
  { id: "a", kind: "sent", status: "success", amount: 2_350_50, time: hoursAgo(6), title: "Rohan Das", detail: "Sent" },
  { id: "b", kind: "received", status: "success", amount: 800_00, time: hoursAgo(29), title: "Meera Iyer", detail: "Received" },
  { id: "c", kind: "added", status: "success", amount: 10_000_00, time: hoursAgo(74), title: "Added money", detail: "From Sandbox Bank" },
];

export default async function IntroPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  return (
    <>
      <header className="nav fixed inset-x-0 top-0 z-20 h-16 bg-bg lg:h-20 lg:bg-transparent">
        <div className="wrap flex h-full items-center justify-between">
          <Brand size="lg" />
          <a
            href={REPO_URL}
            className="inline-flex min-h-[44px] items-center gap-2 px-2 text-[15px] font-medium text-ink underline-offset-[3px] hover:underline focus-visible:bg-ink focus-visible:text-accent-ink lg:text-inv-ink lg:focus-visible:bg-[var(--p-inv-ink)] lg:focus-visible:text-ink"
          >
            <Github className="h-[18px] w-[18px]" aria-hidden="true" />
            Source on GitHub
          </a>
        </div>
      </header>

      <main>
        <section className="hero hero--split relative min-h-[100svh] pb-8 pt-20 lg:pb-16 lg:pt-[120px]">

          <div className="wrap">
            <div className="hero-text grid grid-cols-1 items-start gap-x-6 lg:grid-cols-12">
              <div className="hero-copy lg:col-span-7">
                <DemoBadge />
                <h1 className="display mt-4 text-[34px] leading-[1.04] text-ink sm:text-[48px] lg:mt-5 lg:text-[56px]">
                  Digital wallet demo with a simulated bank
                </h1>
                <p className="hero__lead mt-4 max-w-[560px] text-base leading-relaxed text-text sm:text-lg lg:mt-5">
                  Add money from a test bank that confirms each payment by webhook, send it to other users by phone number,
                  and see every transaction. The demo account opens with 13 past transactions.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-8">
                  <DemoButton className="btn btn-primary w-full px-6 sm:w-auto" />
                  <Link href="/auth/signin" className="btn btn-secondary flex-1 sm:flex-none">
                    Sign in
                  </Link>
                  <Link href="/auth/signup" className="btn btn-quiet flex-1 sm:flex-none">
                    Create account
                  </Link>
                </div>

                <p className="eyebrow mt-8 lg:mt-10" id="how-label">How a top-up works</p>
                <ol aria-labelledby="how-label" data-visual="diagram" className="mt-2.5 grid grid-cols-4 border-l border-t border-line">
                  {STEPS.map((s, i) => (
                    <li key={s.title} className="relative border-b border-r border-line bg-card px-2.5 py-2.5 sm:p-3.5">
                      <span className="flex items-center justify-between">
                        <s.Icon className="h-[18px] w-[18px] text-ink" aria-hidden="true" />
                        <span className="num font-mono text-[11px] text-muted sm:text-[12px]">{String(i + 1).padStart(2, "0")}</span>
                      </span>
                      <span className="mt-2 block text-[12.5px] font-medium leading-tight text-ink sm:text-[15px]">{s.title}</span>
                      <span className="mt-0.5 hidden text-[13px] leading-snug text-muted sm:block">{s.body}</span>
                      {i < STEPS.length - 1 ? (
                        <ArrowRight
                          aria-hidden="true"
                          className="absolute -right-[9px] top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 bg-bg text-ink sm:block"
                        />
                      ) : null}
                    </li>
                  ))}
                </ol>

                <p className="eyebrow mt-5" id="stack-label">Built with</p>
                <ul aria-labelledby="stack-label" className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 font-mono text-[12.5px] text-text">
                  {STACK.map((t, i) => (
                    <li key={t} className="whitespace-nowrap">
                      {t}
                      {i < STACK.length - 1 ? <span aria-hidden="true" className="ml-2 text-muted">/</span> : null}
                    </li>
                  ))}
                </ul>
              </div>

              <div aria-hidden="true" data-visual="ui" className="frame hidden lg:col-span-5 lg:col-start-8 lg:block">
                <div className="border border-inv-surface bg-card shadow-[0_24px_60px_-28px_rgba(0,0,0,0.55)]">
                  <div className="flex items-center justify-between border-b border-line px-5 py-3">
                    <span className="display text-[17px] text-ink">Home</span>
                    <span className="text-[13px] text-muted">Aarav Sharma</span>
                  </div>
                  <div className="mx-5 mt-5 bg-inv p-5 text-inv-ink">
                    <span className="block text-[13px] text-inv-muted">Wallet balance</span>
                    <Money paise={1_09_750_50} className="display mt-1.5 block text-[32px] leading-none" />
                    <span className="mt-5 flex gap-5 text-[13px] font-medium">
                      <span>Add money</span>
                      <span>Send</span>
                      <span>History</span>
                    </span>
                  </div>
                  <span className="mx-5 mt-5 block text-[13px] font-medium text-muted">Recent transactions</span>
                  <div className="mt-1 pb-2">
                    <ActivityList items={PREVIEW} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
