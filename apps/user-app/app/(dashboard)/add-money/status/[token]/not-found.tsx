import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel max-w-[640px] p-8">
      <h1 className="display text-[28px] text-ink">We can’t find that top-up</h1>
      <p className="mt-2 text-[15px] text-muted">It may belong to another account, or the link is incomplete.</p>
      <Link href="/transactions?type=added" className="btn btn-primary mt-6">See your top-ups</Link>
    </div>
  );
}
