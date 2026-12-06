import type { ReactNode } from "react";

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-8">
      <div>
        <h1 className="display text-[30px] leading-tight text-ink lg:text-[36px]">{title}</h1>
        {sub ? <p className="mt-1.5 text-[15px] text-muted">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}
