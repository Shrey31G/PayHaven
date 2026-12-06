"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowRight, Pencil } from "lucide-react";
import { lookupRecipient, p2pTransfer } from "../app/lib/actions/p2pTransfer";
import { formatINR, formatPhone, MAX_SEND_PAISE, parseRupeesToPaise } from "../app/lib/money";
import { FlowSteps, SuccessMark } from "./FlowSteps";
import { Money } from "./Money";
import { Alert } from "./States";

type Contact = { name: string; number: string };
type Step = 0 | 1 | 2 | 3;

const STEPS = ["Recipient", "Amount", "Confirm"];

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="field-error">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
}

export function SendFlow({ balance: startBalance, contacts }: { balance: number; contacts: Contact[] }) {
  const [step, setStep] = useState<Step>(0);
  const [phone, setPhone] = useState("");
  const [recipient, setRecipient] = useState<Contact | null>(null);
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(startBalance);
  const [phoneError, setPhoneError] = useState("");
  const [amountError, setAmountError] = useState("");
  const [sendError, setSendError] = useState("");
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  const paise = parseRupeesToPaise(amount) ?? 0;

  // Move focus to the new step's heading so keyboard and screen reader users follow along.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus();
  }, [step]);

  async function chooseRecipient(number: string) {
    setPhoneError("");
    const digits = number.replace(/\D/g, "");
    if (!digits) { setPhoneError("Enter the phone number you want to pay."); return; }
    setBusy(true);
    try {
      const result = await lookupRecipient(digits);
      if (!result.success) { setPhoneError(result.message); setPhone(digits); return; }
      setRecipient({ name: result.name, number: result.number });
      setPhone(result.number);
      setStep(1);
    } catch {
      setPhoneError("We couldn't check that number. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function checkAmount(e: React.FormEvent) {
    e.preventDefault();
    const p = parseRupeesToPaise(amount);
    if (!p) return setAmountError("Enter an amount in rupees, like 250 or 99.50.");
    if (p > MAX_SEND_PAISE) return setAmountError("You can send up to ₹1,00,000.00 at a time.");
    if (p > balance) return setAmountError(`That's more than your balance of ${formatINR(balance)}.`);
    setAmountError("");
    setSendError("");
    setStep(2);
  }

  async function send() {
    if (!recipient) return;
    setBusy(true);
    setSendError("");
    const fd = new FormData();
    fd.append("number", recipient.number);
    fd.append("amount", amount);
    try {
      const result = await p2pTransfer(fd);
      if (!result.success) {
        setSendError(result.message === "Insufficient funds" ? `Your balance is too low for this transfer.` : result.message);
        return;
      }
      setBalance((b) => b - paise);
      setStep(3);
    } catch {
      setSendError("The transfer didn't go through. No money left your wallet. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setStep(0);
    setPhone("");
    setRecipient(null);
    setAmount("");
    setSendError("");
  }

  if (step === 3 && recipient) {
    return (
      <div className="panel p-6 sm:p-8">
        <SuccessMark />
        <h2 ref={heading} tabIndex={-1} className="display mt-5 text-[30px] leading-tight text-ink">
          <Money paise={paise} /> sent to {recipient.name}
        </h2>
        <p className="mt-2 text-[15px] text-muted">The money is already in their wallet.</p>
        <dl className="mt-6 space-y-2 border-t border-line pt-4 text-[15px]">
          <div className="flex justify-between gap-4"><dt className="text-muted">To</dt><dd className="num text-right text-text">{recipient.name} · {formatPhone(recipient.number)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Your balance</dt><dd className="num text-text">{formatINR(balance)}</dd></div>
        </dl>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/dashboard" className="btn btn-primary">Back to home</Link>
          <button type="button" onClick={reset} className="btn btn-secondary">Send to someone else</button>
        </div>
      </div>
    );
  }

  return (
    <>
      <FlowSteps steps={STEPS} current={step} label="Send money steps" />

      <div className="panel mt-6 p-5 sm:p-6">
        {step === 0 && (
          <div>
            <h2 ref={heading} tabIndex={-1} className="text-[17px] font-medium text-text">Who are you paying?</h2>
            <form onSubmit={(e) => { e.preventDefault(); chooseRecipient(phone); }} noValidate className="mt-4">
              <label htmlFor="phone" className="field-label">Phone number</label>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={!!phoneError || undefined}
                aria-describedby={phoneError ? "phone-error" : undefined}
                className="input num"
              />
              {phoneError ? <FieldError id="phone-error" message={phoneError} /> : null}
              <button type="submit" disabled={busy} className="btn btn-primary mt-4 w-full">
                {busy ? "Checking the number…" : "Continue"}
                {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            </form>

            {contacts.length ? (
              <div className="mt-7 border-t border-line pt-5">
                <h3 className="text-[13px] font-medium text-muted">People you’ve paid or been paid by</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {contacts.map((c) => (
                    <li key={c.number}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => chooseRecipient(c.number)}
                        className="flex min-h-[56px] w-full items-center gap-3 border border-line bg-card px-3 py-2 text-left transition-colors duration-150 hover:border-ink hover:bg-surface active:translate-y-px"
                      >
                        <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center bg-surface text-[13px] font-medium text-ink">
                          {initials(c.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[15px] font-medium text-text">{c.name}</span>
                          <span className="num block text-[13px] text-muted">{formatPhone(c.number)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-6 text-[14px] text-muted">People you pay or get paid by will appear here for one-tap sending.</p>
            )}
          </div>
        )}

        {step === 1 && recipient && (
          <form onSubmit={checkAmount} noValidate>
            <h2 ref={heading} tabIndex={-1} className="text-[17px] font-medium text-text">How much?</h2>
            <div className="mt-4 flex items-center justify-between gap-3 border border-line bg-surface px-3.5 py-3">
              <span className="min-w-0">
                <span className="block text-[13px] text-muted">Paying</span>
                <span className="block truncate text-[15px] font-medium text-text">{recipient.name} · <span className="num">{formatPhone(recipient.number)}</span></span>
              </span>
              <button type="button" onClick={() => setStep(0)} className="btn btn-quiet shrink-0 px-3 text-[14px]">
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Change
              </button>
            </div>

            <label htmlFor="amount" className="field-label mt-5">Amount</label>
            <div className="relative">
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center text-lg text-muted">₹</span>
              <input
                id="amount"
                inputMode="decimal"
                autoComplete="off"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                aria-invalid={!!amountError || undefined}
                aria-describedby={amountError ? "amount-error" : "amount-hint"}
                className="input num pl-10 text-xl"
              />
            </div>
            {amountError ? (
              <FieldError id="amount-error" message={amountError} />
            ) : (
              <p id="amount-hint" className="field-hint">Available: <span className="num">{formatINR(balance)}</span></p>
            )}
            <button type="submit" className="btn btn-primary mt-5 w-full">
              Review the transfer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}

        {step === 2 && recipient && (
          <div>
            <h2 ref={heading} tabIndex={-1} className="text-[17px] font-medium text-text">Check and send</h2>
            {sendError ? <div className="mt-4"><Alert>{sendError}</Alert></div> : null}
            <dl className="mt-4 divide-y divide-line border-y border-line text-[15px]">
              <div className="flex justify-between gap-4 py-3"><dt className="text-muted">To</dt><dd className="text-right text-text">{recipient.name}<span className="num block text-[13px] text-muted">{formatPhone(recipient.number)}</span></dd></div>
              <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Amount</dt><dd className="num font-medium text-text">{formatINR(paise)}</dd></div>
              <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Fee</dt><dd className="num text-text">{formatINR(0)}</dd></div>
              <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Balance after</dt><dd className="num text-text">{formatINR(balance - paise)}</dd></div>
            </dl>
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" onClick={() => setStep(1)} disabled={busy} className="btn btn-secondary sm:w-auto">
                Edit the amount
              </button>
              <button type="button" onClick={send} disabled={busy} className="btn btn-primary flex-1">
                {busy ? "Sending…" : <>Send <span className="num">{formatINR(paise)}</span></>}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
