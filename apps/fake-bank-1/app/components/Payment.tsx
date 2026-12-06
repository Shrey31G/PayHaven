"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { TransactionResult } from "../lib/types";

// Where the bank may send people back to after a payment. Anything else is ignored,
// so a crafted link can't use the bank as an open redirect.
const ALLOWED_ORIGINS = (process.env.NEXT_PUBLIC_WALLET_ORIGINS || "http://localhost:3001")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function safeReturnUrl(raw: string | null) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return ALLOWED_ORIGINS.includes(url.origin) ? url : null;
  } catch {
    return null;
  }
}

const inr = (rupees: number) =>
  rupees.toLocaleString("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Payment() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [bankBalance, setBankBalance] = useState<number | null>(null);
  const [transactionDetails, setTransactionDetails] = useState<TransactionResult | null>(null);

  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const userId = searchParams.get('userId');
  const amount = Number(searchParams.get('amount'));
  const returnUrl = useMemo(() => safeReturnUrl(searchParams.get('return')), [searchParams]);

  useEffect(() => {
    fetch('/api/balance')
      .then(res => res.json())
      .then(data => setBankBalance(data.balance))
      .catch(() => setBankBalance(null));
  }, []);

  function goBack(result: "approved" | "declined" | "failed") {
    if (!returnUrl) return;
    const url = new URL(returnUrl);
    url.searchParams.set("result", result);
    window.location.assign(url.toString());
  }

  // After an approved payment, send the person back to the wallet's "processing" screen.
  useEffect(() => {
    if (!success || !returnUrl) return;
    const t = setTimeout(() => goBack("approved"), 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success, returnUrl]);

  const handlePayment = async () => {
    if (!token || !userId || !(amount > 0)) {
      setError("This payment request is missing details.");
      return;
    }
    if (bankBalance !== null && amount > bankBalance) {
      setError("Insufficient funds in the bank");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, userId, amount }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Payment failed");
      }
      setBankBalance(data.remainingBalance ?? null);
      setTransactionDetails(data);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!token || !userId || !(amount > 0)) {
    return (
      <section className="border border-bank-line bg-bank-card p-6">
        <h1 className="text-[24px] font-semibold tracking-tight">No payment request</h1>
        <p className="mt-2 text-bank-muted">Open this page from PayHaven&apos;s Add money screen to approve a top-up.</p>
      </section>
    );
  }

  if (success) {
    return (
      <section className="border border-bank-line bg-bank-card p-6" aria-live="polite">
        <p className="inline-flex items-center gap-1.5 bg-bank-good-bg px-2 py-1 text-[13px] font-medium text-bank-good">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          Payment approved
        </p>
        <h1 className="num mt-4 text-[32px] font-semibold tracking-tight">{inr(amount)}</h1>
        <p className="mt-1 text-bank-muted">sent to PayHaven. The wallet&apos;s webhook has been notified.</p>
        {transactionDetails?.transactionId ? (
          <p className="mt-4 font-mono text-[13px] text-bank-muted">Reference {transactionDetails.transactionId.slice(0, 8)}</p>
        ) : null}
        {returnUrl ? (
          <>
            <p className="mt-6 text-[15px]">Taking you back to PayHaven…</p>
            <button type="button" onClick={() => goBack("approved")} className="btn btn-primary mt-3 w-full">Return to PayHaven</button>
          </>
        ) : (
          <p className="mt-6 text-[15px]">You can close this tab and go back to PayHaven.</p>
        )}
      </section>
    );
  }

  return (
    <section aria-labelledby="request-heading">
      <p className="text-[13px] font-medium text-bank-muted">Payment request</p>
      <h1 id="request-heading" className="mt-1 text-[26px] font-semibold tracking-tight">Approve a top-up to PayHaven</h1>

      <div className="mt-6 border border-bank-line bg-bank-card">
        <div className="border-b border-bank-line p-5">
          <p className="text-[13px] text-bank-muted">Amount</p>
          <p className="num mt-1 text-[36px] font-semibold leading-none tracking-tight">{inr(amount)}</p>
        </div>
        <dl className="divide-y divide-bank-line text-[15px]">
          <div className="flex justify-between gap-4 px-5 py-3">
            <dt className="text-bank-muted">To</dt>
            <dd>PayHaven wallet</dd>
          </div>
          <div className="flex justify-between gap-4 px-5 py-3">
            <dt className="text-bank-muted">From</dt>
            <dd>Sandbox savings account</dd>
          </div>
          <div className="flex justify-between gap-4 px-5 py-3">
            <dt className="text-bank-muted">Available in account</dt>
            <dd className="num">{bankBalance === null ? "—" : inr(bankBalance)}</dd>
          </div>
          <div className="flex justify-between gap-4 px-5 py-3">
            <dt className="text-bank-muted">Reference</dt>
            <dd className="font-mono text-[13px]">{token.slice(0, 8)}</dd>
          </div>
        </dl>
      </div>

      {error ? (
        <div role="alert" className="mt-5 border-l-[3px] border-bank-bad bg-bank-bad-bg px-4 py-3 text-[15px] text-bank-bad">
          <p className="font-medium">The payment didn&apos;t go through.</p>
          <p className="mt-0.5">{error}</p>
          {returnUrl ? (
            <button type="button" onClick={() => goBack("failed")} className="mt-2 font-medium underline underline-offset-2">
              Return to PayHaven without paying
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" onClick={handlePayment} disabled={loading} className="btn btn-primary flex-1">
          {loading ? "Approving…" : `Approve ${inr(amount)}`}
        </button>
        <button
          type="button"
          onClick={() => (returnUrl ? goBack("declined") : setError("You declined the payment. You can close this tab."))}
          disabled={loading}
          className="btn btn-secondary"
        >
          Decline
        </button>
      </div>
      <p className="mt-4 text-[13px] text-bank-muted">
        Approving sends a payment message (a webhook) to PayHaven, which checks it and adds the money to your wallet.
      </p>
    </section>
  );
}
