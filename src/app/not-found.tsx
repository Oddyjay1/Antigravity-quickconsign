import Link from "next/link";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div
      className="empty-state"
      style={{ minHeight: "70vh" }}
    >
      <div
        style={{
          fontSize: "8rem",
          fontWeight: 900,
          lineHeight: 1,
          marginBottom: "var(--space-4)",
        }}
        className="text-gradient"
      >
        404
      </div>
      <h3 style={{ fontSize: "var(--text-2xl)", marginBottom: "var(--space-2)" }}>
        Page Not Found
      </h3>
      <p style={{ color: "var(--text-secondary)", maxWidth: 400, marginBottom: "var(--space-8)" }}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
        Let&apos;s get you back on track.
      </p>
      <div style={{ display: "flex", gap: "var(--space-4)" }}>
        <Link href="/" className="btn btn-primary">
          <Home size={16} />
          Go Home
        </Link>
        <Link href="/track" className="btn btn-secondary">
          <Search size={16} />
          Track Shipment
        </Link>
      </div>
    </div>
  );
}
