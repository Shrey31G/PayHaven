import { ArrowDownLeft, ArrowUpRight, Landmark } from "lucide-react";
import type { Activity } from "../app/lib/data";
import { formatDateTime, formatTime } from "../app/lib/money";
import { Money } from "./Money";
import { StatusBadge } from "./StatusBadge";

function Icon({ item }: { item: Activity }) {
  const base = "flex h-10 w-10 shrink-0 items-center justify-center border";
  if (item.kind === "added") {
    return (
      <span className={`${base} border-line bg-surface text-ink`}>
        <Landmark className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
    );
  }
  if (item.kind === "received") {
    return (
      <span className={`${base} border-transparent bg-credit-bg text-credit`}>
        <ArrowDownLeft className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className={`${base} border-line bg-card text-text`}>
      <ArrowUpRight className="h-[18px] w-[18px]" aria-hidden="true" />
    </span>
  );
}

export function ActivityRow({ item, timeOnly = false }: { item: Activity; timeOnly?: boolean }) {
  const isCredit = item.kind !== "sent";
  const counted = item.status === "success";
  return (
    <li className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
      <Icon item={item} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium text-text">{item.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted">
          <span className="whitespace-nowrap">{item.detail}</span>
          <span className="whitespace-nowrap">
            <span aria-hidden="true">· </span>
            <time dateTime={item.time}>{timeOnly ? formatTime(item.time) : formatDateTime(item.time)}</time>
          </span>
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <Money
          paise={item.amount}
          sign={isCredit ? "+" : "−"}
          className={`text-[15px] font-medium ${
            !counted ? "text-muted line-through decoration-1" : isCredit ? "text-credit" : "text-text"
          }`}
        />
        {item.status !== "success" ? <StatusBadge status={item.status} /> : null}
      </div>
    </li>
  );
}

export function ActivityList({ items, timeOnly = false }: { items: Activity[]; timeOnly?: boolean }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <ActivityRow key={item.id} item={item} timeOnly={timeOnly} />
      ))}
    </ul>
  );
}
