"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  getShipmentByTrackingNumber,
} from "@/actions/shipments";
import type { ShipmentWithHistory, ShipmentStatus } from "@/types/database";
import {
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  ArrowLeft,
  Calendar,
  Weight,
  FileText,
  RefreshCw,
} from "lucide-react";
import { LOCAL_CITY_VAN_PATH, LOCAL_HEAVY_TRUCK_PATH, LOCAL_WAREHOUSE_PHOTO_PATH } from "@/components/ui/showcasePhotos";

const STATUS_STEPS: ShipmentStatus[] = [
  "Shipment Created",
  "Parcel Received",
  "Processing",
  "In Transit",
  "Arrived at Distribution Center",
  "Out for Delivery",
  "Delivered",
];

export default function TrackingDetailPage({
  params,
}: {
  params: Promise<{ trackingNumber: string }>;
}) {
  const { trackingNumber } = use(params);
  const [shipment, setShipment] = useState<ShipmentWithHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrackingData = async () => {
    setLoading(true);
    setError(null);
    const res = await getShipmentByTrackingNumber(trackingNumber);
    if (res.success && res.data) {
      setShipment(res.data);
    } else {
      setError(res.error || "Unable to find tracking details for this number.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTrackingData();
  }, [trackingNumber]);

  const getStatusBadgeClass = (status: ShipmentStatus) => {
    switch (status) {
      case "Shipment Created":
        return "status-badge-created";
      case "Parcel Received":
        return "status-badge-received";
      case "Processing":
        return "status-badge-processing";
      case "In Transit":
        return "status-badge-transit";
      case "Arrived at Distribution Center":
        return "status-badge-distribution";
      case "Out for Delivery":
        return "status-badge-out-for-delivery";
      case "Delivered":
        return "status-badge-delivered";
      case "Delivery Failed":
        return "status-badge-failed";
      case "Returned to Sender":
        return "status-badge-returned";
      default:
        return "status-badge-created";
    }
  };

  const getStepProgressIndex = (currentStatus: ShipmentStatus) => {
    if (currentStatus === "Delivery Failed" || currentStatus === "Returned to Sender") {
      return 3;
    }
    const idx = STATUS_STEPS.indexOf(currentStatus);
    return idx >= 0 ? idx : 0;
  };

  const getLogisticsAsset = (status: ShipmentStatus, deliveryType: string) => {
    if (status === "Out for Delivery" || deliveryType.toLowerCase().includes("express") || deliveryType.toLowerCase().includes("same day")) {
      return {
        image: LOCAL_CITY_VAN_PATH,
        title: "QuickConsign City Express Van",
        badge: "Dispatched via Metropolitan Courier Van",
        badgeColor: "#4ADE80",
      };
    }
    if (status === "Arrived at Distribution Center" || status === "Processing" || status === "Parcel Received") {
      return {
        image: LOCAL_WAREHOUSE_PHOTO_PATH,
        title: "QuickConsign Distribution Hub",
        badge: "Handled at Automated Sorting Hub Dock 4",
        badgeColor: "#38BDF8",
      };
    }
    return {
      image: LOCAL_HEAVY_TRUCK_PATH,
      title: "Interstate Heavy Freight Transport",
      badge: "In Transit via Highway Freight Network",
      badgeColor: "#60A5FA",
    };
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "5rem 1.5rem", textAlign: "center" }}>
        <div style={{ display: "inline-block", animation: "spin 1s linear infinite" }}>
          <RefreshCw size={36} style={{ color: "var(--accent)" }} />
        </div>
        <p style={{ marginTop: "1rem", color: "var(--text-secondary)" }}>
          Fetching tracking updates for <strong>{trackingNumber}</strong>...
        </p>
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="container" style={{ padding: "4rem 1.5rem", maxWidth: "650px" }}>
        <Link href="/track" className="btn btn-secondary btn-sm" style={{ marginBottom: "1.5rem" }}>
          <ArrowLeft size={16} /> Back to Track Search
        </Link>

        <div className="card" style={{ textAlign: "center", padding: "3rem 2rem" }}>
          <div
            style={{
              width: "4rem",
              height: "4rem",
              borderRadius: "50%",
              backgroundColor: "rgba(220, 38, 38, 0.12)",
              color: "var(--status-failed)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "1.25rem",
            }}
          >
            <AlertCircle size={36} />
          </div>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700, marginBottom: "0.75rem" }}>
            Shipment Not Found
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>
            {error || `No tracking information recorded for number "${trackingNumber}".`}
          </p>

          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <Link href="/track" className="btn btn-primary">
              Try Another Number
            </Link>
            <Link href="/" className="btn btn-secondary">
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIdx = getStepProgressIndex(shipment.status);
  const logisticsAsset = getLogisticsAsset(shipment.status, shipment.delivery_type);

  return (
    <div className="container" style={{ padding: "3rem 1.5rem 5rem", maxWidth: "1000px" }}>
      {/* Header Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <Link href="/track" className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} /> Back to Tracking
        </Link>
        <button onClick={fetchTrackingData} className="btn btn-ghost btn-sm">
          <RefreshCw size={14} /> Refresh Live Data
        </button>
      </div>

      {/* Main Tracking Overview Header Card with Live Vehicle/Facility Image */}
      <div className="card" style={{ marginBottom: "2rem", padding: 0, overflow: "hidden" }}>
        {/* Operational Vehicle / Facility Visual Banner */}
        <div style={{ position: "relative", height: "180px", width: "100%", overflow: "hidden", backgroundColor: "#0F172A" }}>
          <img
            src={logisticsAsset.image}
            alt={logisticsAsset.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,23,42,0.2) 0%, rgba(15,23,42,0.85) 100%)" }} />

          <div
            style={{
              position: "absolute",
              bottom: "1rem",
              left: "1.5rem",
              right: "1.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.5rem",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                backgroundColor: "rgba(15, 23, 42, 0.85)",
                color: logisticsAsset.badgeColor,
                backdropFilter: "blur(10px)",
                padding: "0.35rem 0.85rem",
                borderRadius: "9999px",
                fontSize: "0.8rem",
                fontWeight: 700,
                border: `1px solid ${logisticsAsset.badgeColor}40`,
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              }}
            >
              <Truck size={14} /> {logisticsAsset.badge}
            </span>

            <span
              style={{
                fontSize: "0.8rem",
                color: "#E2E8F0",
                backgroundColor: "rgba(15, 23, 42, 0.75)",
                padding: "0.3rem 0.75rem",
                borderRadius: "9999px",
                backdropFilter: "blur(8px)",
              }}
            >
              QuickConsign Verified Dispatch
            </span>
          </div>
        </div>

        <div style={{ padding: "2rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: "1.5rem",
              borderBottom: "1px solid var(--border-subtle)",
              paddingBottom: "1.5rem",
              marginBottom: "1.5rem",
            }}
          >
            <div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>
                Tracking Number
              </div>
              <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--accent)" }}>
                {shipment.tracking_number}
              </h1>
              <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                Service Level: <strong>{shipment.delivery_type} Consignment</strong>
              </span>
            </div>

            <div style={{ textAlign: "right" }}>
              <span className={`status-badge ${getStatusBadgeClass(shipment.status)}`} style={{ fontSize: "1rem", padding: "0.5rem 1.1rem" }}>
                {shipment.status}
              </span>
              <div style={{ marginTop: "0.65rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                Updated: {new Date(shipment.updated_at).toLocaleString()}
              </div>
            </div>
          </div>

        {/* Live Metrics Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
            <div
              style={{
                width: "2.75rem",
                height: "2.75rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--accent-light)",
                color: "var(--accent)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MapPin size={22} />
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Current Location</div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{shipment.current_location}</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
            <div
              style={{
                width: "2.75rem",
                height: "2.75rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "rgba(16, 185, 129, 0.12)",
                color: "#10B981",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Calendar size={22} />
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Estimated Delivery</div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                {shipment.estimated_delivery_date
                  ? new Date(shipment.estimated_delivery_date).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })
                  : "Calculating..."}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
            <div
              style={{
                width: "2.75rem",
                height: "2.75rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--primary-light)",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Weight size={22} />
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Parcel Weight</div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{shipment.parcel_weight} kg</div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Progress Timeline Stepper */}
      <div className="card" style={{ marginBottom: "2rem", padding: "clamp(1.25rem, 3vw, 2rem)" }}>
        <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "1.5rem" }}>
          Shipment Progress Timeline
        </h3>

        <div style={{ display: "flex", justifyContent: "space-between", position: "relative", gap: "0.5rem", overflowX: "auto", paddingBottom: "1rem" }}>
          {STATUS_STEPS.map((step, idx) => {
            const isPassed = idx <= currentStepIdx;
            const isCurrent = idx === currentStepIdx;

            return (
              <div
                key={step}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  minWidth: "110px",
                  flex: 1,
                  textAlign: "center",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    width: "2.25rem",
                    height: "2.25rem",
                    borderRadius: "50%",
                    backgroundColor: isPassed
                      ? isCurrent
                        ? "var(--accent)"
                        : "var(--primary)"
                      : "var(--bg-subtle)",
                    color: isPassed ? "white" : "var(--text-tertiary)",
                    border: `2px solid ${isPassed ? "var(--accent)" : "var(--border-subtle)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    marginBottom: "0.65rem",
                  }}
                >
                  {isPassed ? <CheckCircle2 size={16} /> : idx + 1}
                </div>
                <div
                  style={{
                    fontSize: "0.775rem",
                    fontWeight: isCurrent ? 700 : 500,
                    color: isCurrent ? "var(--accent)" : isPassed ? "var(--text-primary)" : "var(--text-tertiary)",
                  }}
                >
                  {step}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Layout: Detailed Spec & History Log */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "1.5rem" }}>
        {/* Shipment History Logs */}
        <div className="card">
          <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Clock size={20} style={{ color: "var(--accent)" }} /> Tracking Event History
          </h3>

          {shipment.updates && shipment.updates.length > 0 ? (
            <div className="timeline">
              {shipment.updates.map((update, i) => (
                <div key={update.id || i} className="timeline-item">
                  <div className={`timeline-dot ${i === 0 ? "completed" : ""}`} />
                  <div className="timeline-content">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                      <strong style={{ fontSize: "0.95rem" }}>{update.status}</strong>
                      <span style={{ fontSize: "0.775rem", color: "var(--text-tertiary)" }}>
                        {new Date(update.created_at).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      <MapPin size={14} style={{ color: "var(--text-tertiary)" }} /> {update.location}
                    </div>
                    {update.notes && (
                      <p style={{ marginTop: "0.4rem", fontSize: "0.825rem", color: "var(--text-secondary)", fontStyle: "italic" }}>
                        &quot;{update.notes}&quot;
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--text-tertiary)", fontSize: "0.9rem" }}>No event history recorded yet.</p>
          )}
        </div>

        {/* Consignment Specification Card */}
        <div className="card">
          <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <FileText size={20} style={{ color: "var(--accent)" }} /> Consignment Information
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem", fontSize: "0.9rem" }}>
            <div style={{ borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.75rem" }}>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Parcel Description</div>
              <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{shipment.parcel_description || "N/A"}</div>
            </div>

            <div style={{ borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.75rem" }}>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Sender Details</div>
              <div style={{ fontWeight: 600 }}>{shipment.sender_name}</div>
              <div style={{ fontSize: "0.825rem", color: "var(--text-secondary)" }}>{shipment.sender_phone}</div>
            </div>

            <div style={{ borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.75rem" }}>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Receiver Details</div>
              <div style={{ fontWeight: 600 }}>{shipment.receiver_name}</div>
              <div style={{ fontSize: "0.825rem", color: "var(--text-secondary)" }}>{shipment.receiver_phone}</div>
            </div>

            <div style={{ borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.75rem" }}>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Pickup Address</div>
              <div style={{ color: "var(--text-secondary)" }}>{shipment.pickup_address}</div>
            </div>

            <div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Delivery Destination Address</div>
              <div style={{ color: "var(--text-secondary)", fontWeight: 500 }}>{shipment.delivery_address}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
