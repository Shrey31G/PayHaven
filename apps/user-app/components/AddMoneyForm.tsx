"use client";

import { useState } from "react";
import { AlertCircle, ArrowRight, Landmark } from "lucide-react";
import { createOnrampTransaciton } from "../app/lib/actions/createOnrampTransaction";
import { formatINR, MAX_ADD_PAISE, parseRupeesToPaise } from "../app/lib/money";
import { Alert } from "./States";

const PRESETS = [500, 1000, 5000];

export function AddMoneyForm({ balance }: { balance: number }) {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const paise = parseRupeesToPaise(value);
  const fieldError = !touched
    ? null
    : !value
      ? "Enter how much to add."
      : !paise
        ? "Enter an amount in rupees, like 500 or 499.50."
        : paise > MAX_ADD_PAISE
          ? "You can add up to ₹1,00,000.00 at a time."
          : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!paise || paise > MAX_ADD_PAISE) {
      document.getElementById("amount")?.focus();
      return;
    }
    setLoading(true);
    try {
      const result = await createOnrampTransaciton(value, window.location.origin);
      if (!result.success) {
        setError(result.message);
        setLoading(false);
        return;
      }
      window.location.assign(result.bankUrl);
    } catch {
      setError("We couldn't start the top-up. Check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="panel p-5 sm:p-6">
      {error ? <div className="mb-5"><Alert>{error}</Alert></div> : null}

      <label htmlFor="amount" className="field-label">Amount</label>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center text-lg text-muted">₹</span>
        <input
          id="amount"
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => value && setTouched(true)}
          aria-invalid={!!fieldError || undefined}
          aria-describedby={fieldError ? "amount-error" : "amount-hint"}
          className="input num pl-10 text-xl"
        />
      </div>
      {fieldError ? (
        <p id="amount-error" className="field-error"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{fieldError}</p>
      ) : (
        <p id="amount-hint" className="field-hint">Up to ₹1,00,000.00 at a time.</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => { setValue(String(p)); setTouched(true); }}
            className="btn btn-secondary min-h-[44px] px-3 text-[14px]"
          >
            <span className="num">{formatINR(p * 100).replace(".00", "")}</span>
          </button>
        ))}
      </div>

      <fieldset className="mt-6">
        <legend className="field-label">From</legend>
        <label className="flex cursor-pointer items-center gap-3 border border-ink bg-surface p-3.5">
          <input type="radio" name="bank" value="Sandbox Bank" defaultChecked className="h-4 w-4 accent-[var(--p-ink)]" />
          <Landmark className="h-5 w-5 text-ink" aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-[15px] font-medium text-text">Sandbox Bank</span>
            <span className="block text-[13px] text-muted">Simulated bank, confirms by webhook</span>
          </span>
        </label>
      </fieldset>

      <dl className="mt-6 space-y-2 border-t border-line pt-4 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-muted">Fee</dt>
          <dd className="num text-text">{formatINR(0)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Balance after top-up</dt>
          <dd className="num text-text">{formatINR(balance + (paise && paise <= MAX_ADD_PAISE ? paise : 0))}</dd>
        </div>
        <div className="flex justify-between pt-1 font-medium">
          <dt className="text-text">You add</dt>
          <dd className="num text-ink">{formatINR(paise && paise <= MAX_ADD_PAISE ? paise : 0)}</dd>
        </div>
      </dl>

      <button type="submit" disabled={loading} className="btn btn-primary mt-6 w-full">
        {loading ? "Opening Sandbox Bank…" : "Continue to Sandbox Bank"}
        {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </button>
      <p className="mt-3 text-center text-[13px] text-muted">You’ll approve the payment on the bank’s page, then come back here.</p>
    </form>
  );
}
