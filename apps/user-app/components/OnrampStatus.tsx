"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Clock3, RotateCcw, TriangleAlert } from "lucide-react";
import { markOnrampFailed } from "../app/lib/actions/createOnrampTransaction";
import { formatINR } from "../app/lib/money";
import { FlowSteps, SuccessMark } from "./FlowSteps";
import { Money } from "./Money";

type State = {
  token: string;
  status: "success" | "processing" | "failed";
  amount: number;
  provider: string;
  balance: number;
};

const STEPS = ["Amount and bank", "Approve at the bank", "Webhook confirms", "Done"];
const POLL_MS = 1500;
const SLOW_AFTER_MS = 20_000;

export function OnrampStatus({ initial, bankResult }: { initial: State; bankResult: "declined" | "failed" | null }) {
  const [state, setState] = useState<State>(initial);
  const [slow, setSlow] = useState(false);
  const [pollError, setPollError] = useState(false);
  const started = useRef(Date.now());
  const heading = useRef<HTMLHeadingElement>(null);

  // The bank page sends people back with ?result=declined|failed when no payment was made.
  useEffect(() => {
    if (bankResult && initial.status === "processing") {
      markOnrampFailed(initial.token).then(() => setState((s) => ({ ...s, status: "failed" })));
    }
  }, [bankResult, initial.status, initial.token]);

  useEffect(() => {
    if (state.status !== "processing" || bankResult) return;
    let cancelled = false;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/onramp/${state.token}`, { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as State;
        if (!cancelled) {
          setPollError(false);
          setState(data);
        }
      } catch {
        if (!cancelled) setPollError(true);
      }
      if (Date.now() - started.current > SLOW_AFTER_MS) setSlow(true);
    }, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [state.status, state.token, bankResult]);

  useEffect(() => {
    if (state.status !== "processing") heading.current?.focus();
  }, [state.status]);

  if (state.status === "success") {
    return (
      <div className="panel p-6 sm:p-8">
        <FlowSteps steps={STEPS} current={4} label="Add money steps" />
        <div className="mt-8">
          <SuccessMark />
          <h1 ref={heading} tabIndex={-1} className="display mt-5 text-[30px] leading-tight text-ink">
            <Money paise={state.amount} /> added to your wallet
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            {state.provider} approved the payment and the webhook confirmed it.
          </p>
          <dl className="mt-6 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-muted">New balance</dt>
              <dd className="num font-medium text-text">{formatINR(state.balance)}</dd>
            </div>
          </dl>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/dashboard" className="btn btn-primary">Back to home</Link>
            <Link href="/transactions?type=added" className="btn btn-secondary">See top-ups</Link>
          </div>
        </div>
      </div>
    );
  }

  if (state.status === "failed") {
    return (
      <div className="panel p-6 sm:p-8">
        <span className="flex h-14 w-14 items-center justify-center bg-danger-bg text-danger">
          <TriangleAlert className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 ref={heading} tabIndex={-1} className="display mt-5 text-[30px] leading-tight text-ink">
          The top-up didn’t go through
        </h1>
        <p className="mt-2 text-[15px] text-muted">
          {bankResult === "declined"
            ? "You declined the payment at the bank, so no money was added."
            : `${formatINR(state.amount)} was not added. Nothing left your bank account.`}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/add-money" className="btn btn-primary">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try the top-up again
          </Link>
          <Link href="/dashboard" className="btn btn-secondary">Back to home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="panel p-6 sm:p-8">
      <FlowSteps steps={STEPS} current={2} label="Add money steps" />
      <div className="mt-8" aria-live="polite">
        <span className="flex h-14 w-14 items-center justify-center bg-pending-bg text-pending">
          <Clock3 className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="display mt-5 text-[30px] leading-tight text-ink">Waiting for the bank to confirm</h1>
        <p className="mt-2 text-[15px] text-muted">
          <Money paise={state.amount} /> is processing. Your balance updates as soon as {state.provider}&apos;s webhook arrives.
        </p>
        {slow ? (
          <p className="mt-4 text-[15px] text-text">
            This is taking longer than usual. If you closed the bank page before approving, the top-up will show as failed after 15 minutes.
          </p>
        ) : null}
        {pollError ? <p className="mt-4 text-[15px] text-danger">We lost the connection for a moment. Still checking…</p> : null}
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/dashboard" className="btn btn-secondary">Back to home</Link>
        </div>
      </div>
    </div>
  );
}
