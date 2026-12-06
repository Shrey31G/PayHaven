import { CircleCheck, CircleX, Clock3 } from "lucide-react";
import type { ActivityStatus } from "../app/lib/data";

const STYLES: Record<ActivityStatus, { label: string; cls: string; Icon: typeof Clock3 }> = {
  success: { label: "Success", cls: "bg-credit-bg text-credit", Icon: CircleCheck },
  processing: { label: "Processing", cls: "bg-pending-bg text-pending", Icon: Clock3 },
  failed: { label: "Failed", cls: "bg-danger-bg text-danger", Icon: CircleX },
};

export function StatusBadge({ status }: { status: ActivityStatus }) {
  const { label, cls, Icon } = STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[12px] font-medium leading-4 ${cls}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={2.25} />
      {label}
    </span>
  );
}
