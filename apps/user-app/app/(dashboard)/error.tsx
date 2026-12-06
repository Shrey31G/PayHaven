"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="panel mx-auto max-w-lg px-6 py-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center bg-danger-bg text-danger">
        <TriangleAlert className="h-5 w-5" aria-hidden="true" />
      </span>
      <h1 className="display mt-4 text-[24px] text-ink">This page didn’t load</h1>
      <p className="mt-2 text-[15px] text-muted">Your money is safe: nothing changes when a page fails to load. Try loading it again.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Load the page again
      </button>
    </div>
  );
}
