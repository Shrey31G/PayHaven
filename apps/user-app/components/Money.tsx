import { formatINR } from "../app/lib/money";

/** A rupee amount with tabular figures. `sign` adds + or − so colour is never the only signal. */
export function Money({ paise, sign, className = "" }: { paise: number; sign?: "+" | "−"; className?: string }) {
  return (
    <span className={`num whitespace-nowrap ${className}`}>
      {sign && <span aria-hidden="true">{sign}</span>}
      {sign && <span className="sr-only">{sign === "+" ? "plus " : "minus "}</span>}
      {formatINR(paise)}
    </span>
  );
}
