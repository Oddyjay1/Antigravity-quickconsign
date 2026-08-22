import { SkeletonGrid } from "@/components/ui/LoadingSpinner";

export default function Loading() {
  return (
    <section className="section" style={{ paddingTop: "var(--space-8)" }}>
      <div className="container">
        <div style={{ marginBottom: "var(--space-8)" }}>
          <div
            className="skeleton"
            style={{ height: 36, width: "30%", marginBottom: "var(--space-3)" }}
          />
          <div
            className="skeleton"
            style={{ height: 20, width: "50%" }}
          />
        </div>
        <SkeletonGrid count={8} />
      </div>
    </section>
  );
}
