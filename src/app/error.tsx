"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div
      className="empty-state"
      style={{ minHeight: "70vh" }}
    >
      <div
        className="empty-state-icon"
        style={{
          background: "var(--status-error-bg)",
          color: "var(--status-error)",
        }}
      >
        <AlertTriangle size={36} />
      </div>
      <h3 style={{ fontSize: "var(--text-2xl)", marginBottom: "var(--space-2)" }}>
        Something went wrong
      </h3>
      <p style={{ color: "var(--text-secondary)", maxWidth: 400, marginBottom: "var(--space-8)" }}>
        An unexpected error occurred. Please try again or return to the home page.
      </p>
      <div style={{ display: "flex", gap: "var(--space-4)" }}>
        <button onClick={reset} className="btn btn-primary">
          <RefreshCw size={16} />
          Try Again
        </button>
        <Link href="/" className="btn btn-secondary">
          <Home size={16} />
          Go Home
        </Link>
      </div>
    </div>
  );
}
