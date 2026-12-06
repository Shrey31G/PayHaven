import { ListSkeleton, Skeleton } from "../../../components/States";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading your wallet">
      <Skeleton className="h-9 w-64" />
      <div className="mt-6 bg-inv p-5 sm:p-7 lg:mt-8">
        <span className="block h-4 w-28 bg-inv-surface" />
        <span className="mt-3 block h-11 w-56 bg-inv-surface" />
        <div className="mt-7 grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => <span key={i} className="block h-[72px] bg-inv-surface" />)}
        </div>
      </div>
      <Skeleton className="mt-10 h-5 w-48" />
      <div className="panel mt-3">
        <ListSkeleton rows={5} />
      </div>
    </div>
  );
}
