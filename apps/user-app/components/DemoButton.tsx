"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

/** Signs into the seeded demo account through the normal NextAuth credentials provider. */
export function DemoButton({ className = "btn btn-primary", label = "Try the demo" }: { className?: string; label?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setLoading(true);
    setError("");
    try {
      const result = await signIn("credentials", { demo: "true", redirect: false });
      if (result?.ok && !result.error) {
        router.push("/dashboard");
        router.refresh();
        return;
      }
      setError("The demo account didn't open. Try again in a moment.");
    } catch {
      setError("The demo account didn't open. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <div className="contents">
      <button type="button" onClick={start} disabled={loading} className={className} aria-describedby={error ? "demo-error" : undefined}>
        {loading ? "Opening the demo…" : label}
        {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </button>
      {error ? (
        <p id="demo-error" role="alert" className="basis-full text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
