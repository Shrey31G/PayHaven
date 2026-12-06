import { Skeleton } from "../../../components/States";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="max-w-[640px]">
      <Skeleton className="h-10 w-52" />
      <Skeleton className="mt-3 h-4 w-80" />
      <Skeleton className="mt-8 h-6 w-full" />
      <Skeleton className="mt-6 h-[360px] w-full" />
    </div>
  );
}
