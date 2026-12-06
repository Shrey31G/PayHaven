import { Check } from "lucide-react";

/** A step indicator for multi-step flows. Done steps get a tick, the current one is outlined. */
export function FlowSteps({ steps, current, label }: { steps: string[]; current: number; label: string }) {
  return (
    <ol aria-label={label} className="flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
      {steps.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={s} aria-current={state === "current" ? "step" : undefined} className="flex items-center gap-2">
            <span
              className={`num flex h-6 w-6 items-center justify-center border font-mono text-[12px] ${
                state === "done"
                  ? "border-ink bg-ink text-accent-ink"
                  : state === "current"
                    ? "border-ink bg-card text-ink"
                    : "border-line bg-card text-muted"
              }`}
            >
              {state === "done" ? <Check className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={3} /> : i + 1}
            </span>
            <span className={state === "todo" ? "text-muted" : "font-medium text-text"}>
              {s}
              {state === "done" ? <span className="sr-only"> (done)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function SuccessMark() {
  return (
    <svg viewBox="0 0 48 48" className="success-mark h-14 w-14" aria-hidden="true">
      <rect width="48" height="48" fill="var(--credit-bg)" />
      <path d="M14 24.5 21 31.5 34 17" fill="none" stroke="var(--credit)" strokeWidth="3.5" strokeLinecap="square" />
    </svg>
  );
}
