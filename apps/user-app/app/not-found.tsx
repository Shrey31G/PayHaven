import Link from "next/link";
import { Brand } from "../components/Brand";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col px-5 sm:px-10">
      <header className="py-4 lg:py-6"><Brand /></header>
      <main className="flex flex-1 flex-col items-start justify-center pb-24">
        <p className="num font-mono text-[13px] text-muted">404</p>
        <h1 className="display mt-2 text-[36px] text-ink">This page doesn’t exist</h1>
        <p className="mt-2 text-[15px] text-muted">The link may be old. Your wallet is one click away.</p>
        <Link href="/dashboard" className="btn btn-primary mt-6">Go to your wallet</Link>
      </main>
    </div>
  );
}
