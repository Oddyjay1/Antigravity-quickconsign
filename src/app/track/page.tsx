"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Building2, Zap } from "lucide-react";
import { LOCAL_CITY_VAN_PATH, LOCAL_HEAVY_TRUCK_PATH, LOCAL_WAREHOUSE_PHOTO_PATH } from "@/components/ui/showcasePhotos";

export default function TrackSearchPage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const router = useRouter();

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingNumber.trim()) {
      router.push(`/track/${encodeURIComponent(trackingNumber.trim().toUpperCase())}`);
    }
  };

  return (
    <div className="container" style={{ padding: "3rem 1.5rem 5rem", maxWidth: "900px" }}>
      {/* ── TOP HERO FACILITY BANNER CARD ── */}
      <div
        style={{
          position: "relative",
          borderRadius: "var(--radius-xl)",
          overflow: "hidden",
          marginBottom: "2.5rem",
          boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.4)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
        }}
      >
        <div style={{ height: "200px", width: "100%", position: "relative", backgroundColor: "#0F172A" }}>
          <img
            src={LOCAL_WAREHOUSE_PHOTO_PATH}
            alt="QuickConsign Logistics Hub"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,23,42,0.3) 0%, rgba(15,23,42,0.85) 100%)" }} />

          <div
            style={{
              position: "absolute",
              bottom: "1.25rem",
              left: "1.5rem",
              right: "1.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  padding: "0.25rem 0.75rem",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(2, 132, 199, 0.3)",
                  border: "1px solid rgba(56, 189, 248, 0.4)",
                  color: "#38BDF8",
                  fontSize: "0.775rem",
                  fontWeight: 600,
                  marginBottom: "0.4rem",
                }}
              >
                <Building2 size={14} /> QuickConsign Live Dispatch Network
              </div>
              <h1 style={{ color: "#FFFFFF", fontSize: "1.75rem", fontWeight: 800, margin: 0 }}>
                Real-Time Consignment Tracker
              </h1>
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  backgroundColor: "rgba(15, 23, 42, 0.85)",
                  color: "#4ADE80",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  padding: "0.3rem 0.7rem",
                  borderRadius: "9999px",
                  border: "1px solid rgba(74, 222, 128, 0.3)",
                }}
              >
                <Zap size={13} /> GPS Monitoring Active
              </span>
            </div>
          </div>
        </div>
      </div>

      <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem", textAlign: "center", marginBottom: "2rem" }}>
        Enter your QuickConsign tracking number below to view instant location status, checkpoint history, and estimated arrival.
      </p>

      <div className="hero-search-card" style={{ marginBottom: "2.5rem" }}>
        <form onSubmit={handleTrack} className="hero-search-form">
          <div className="hero-search-input-wrap">
            <Search size={22} />
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="e.g. QC-84920194"
              className="input"
              required
              autoFocus
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg">
            Track <ArrowRight size={18} />
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.5rem" }}>
          Sample Tracking Consignments
        </h3>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.25rem" }}>
          Select any sample shipment below to test live tracking timeline across different QuickConsign service levels:
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Sample 1 */}
          <button
            onClick={() => router.push("/track/QC-84920194")}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.85rem 1rem",
              borderRadius: "var(--radius-lg)",
              backgroundColor: "var(--bg-subtle)",
              border: "1px solid var(--border-subtle)",
              cursor: "pointer",
              textAlign: "left",
              gap: "1rem",
              transition: "transform 0.2s ease, border-color 0.2s ease",
            }}
            className="card-hover"
          >
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ width: "60px", height: "45px", borderRadius: "0.5rem", overflow: "hidden", flexShrink: 0, backgroundColor: "#0F172A" }}>
                <img src={LOCAL_CITY_VAN_PATH} alt="City Van Courier" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div>
                <strong style={{ color: "var(--accent)", display: "block", fontSize: "1rem" }}>QC-84920194</strong>
                <span style={{ fontSize: "0.825rem", color: "var(--text-secondary)" }}>
                  Electronic Components (Express Air Dispatch)
                </span>
              </div>
            </div>
            <span className="status-badge status-badge-transit">In Transit</span>
          </button>

          {/* Sample 2 */}
          <button
            onClick={() => router.push("/track/QC-71029482")}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.85rem 1rem",
              borderRadius: "var(--radius-lg)",
              backgroundColor: "var(--bg-subtle)",
              border: "1px solid var(--border-subtle)",
              cursor: "pointer",
              textAlign: "left",
              gap: "1rem",
              transition: "transform 0.2s ease, border-color 0.2s ease",
            }}
            className="card-hover"
          >
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ width: "60px", height: "45px", borderRadius: "0.5rem", overflow: "hidden", flexShrink: 0, backgroundColor: "#0F172A" }}>
                <img src={LOCAL_HEAVY_TRUCK_PATH} alt="Heavy Freight Truck" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div>
                <strong style={{ color: "var(--accent)", display: "block", fontSize: "1rem" }}>QC-71029482</strong>
                <span style={{ fontSize: "0.825rem", color: "var(--text-secondary)" }}>
                  Document Dossier (Ground Freight)
                </span>
              </div>
            </div>
            <span className="status-badge status-badge-out-for-delivery">Out for Delivery</span>
          </button>

          {/* Sample 3 */}
          <button
            onClick={() => router.push("/track/QC-39481029")}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.85rem 1rem",
              borderRadius: "var(--radius-lg)",
              backgroundColor: "var(--bg-subtle)",
              border: "1px solid var(--border-subtle)",
              cursor: "pointer",
              textAlign: "left",
              gap: "1rem",
              transition: "transform 0.2s ease, border-color 0.2s ease",
            }}
            className="card-hover"
          >
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ width: "60px", height: "45px", borderRadius: "0.5rem", overflow: "hidden", flexShrink: 0, backgroundColor: "#0F172A" }}>
                <img src={LOCAL_WAREHOUSE_PHOTO_PATH} alt="Distribution Hub" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div>
                <strong style={{ color: "var(--accent)", display: "block", fontSize: "1rem" }}>QC-39481029</strong>
                <span style={{ fontSize: "0.825rem", color: "var(--text-secondary)" }}>
                  Glass Cookware Set (Distribution Hub Processed)
                </span>
              </div>
            </div>
            <span className="status-badge status-badge-delivered">Delivered</span>
          </button>
        </div>
      </div>
    </div>
  );
}

