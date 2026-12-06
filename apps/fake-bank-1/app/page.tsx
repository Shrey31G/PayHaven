import { Suspense } from 'react';
import Payment from './components/Payment';

function BankMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <rect width="24" height="24" fill="#fff" />
      <path d="M4 9.5 12 5l8 4.5v1.5H4zM6 12.5h2.5v5H6zm4.75 0h2.5v5h-2.5zm4.75 0H18v5h-2.5zM4 19h16v1.5H4z" fill="#1b2124" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-bank-flag px-4 py-2 text-center text-[13px] font-medium text-bank-ink">
        Test environment. This bank is simulated and no real money moves.
      </div>
      <header className="bg-bank-ink text-white">
        <div className="mx-auto flex max-w-[560px] items-center gap-2.5 px-5 py-4">
          <BankMark />
          <span className="text-[18px] font-semibold tracking-tight">Sandbox Bank</span>
          <span className="ml-auto text-[13px] text-white/75">Secure payment</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[560px] flex-1 px-5 py-8">
        <Suspense fallback={<p className="text-bank-muted">Loading the payment request…</p>}>
          <Payment />
        </Suspense>
      </main>
    </div>
  );
}
