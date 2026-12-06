import { ListSkeleton, Skeleton } from "../../../components/States";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading transactions">
      <Skeleton className="h-10 w-56" />
      <Skeleton className="mt-3 h-4 w-72" />
      <Skeleton className="mt-8 h-11 w-80" />
      <div className="panel mt-5">
        <ListSkeleton rows={7} />
      </div>
    </div>
  );
}
