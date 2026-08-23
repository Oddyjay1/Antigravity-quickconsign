"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createShipment,
  updateShipmentStatus,
  markShipmentAsDelivered,
  getAdminShipments,
  getAdminCustomers,
} from "@/actions/admin_shipments";
import { generateTrackingNumber } from "@/lib/utils";
import type {
  Shipment,
  Profile,
  ShipmentStatus,
  DeliveryType,
} from "@/types/database";
import { SHIPMENT_STATUSES, DELIVERY_TYPES } from "@/types/database";
import {
  Shield,
  Plus,
  Search,
  Filter,
  Package,
  Users,
  CheckCircle2,
  AlertCircle,
  MapPin,
  RefreshCw,
  Edit,
  ExternalLink,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminDashboardPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"shipments" | "customers">("shipments");

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);

  // Form States
  const [autoTrackingNum, setAutoTrackingNum] = useState("");
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [updateSubmitting, setUpdateSubmitting] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Status Update Form State
  const [updateStatus, setUpdateStatus] = useState<ShipmentStatus>("In Transit");
  const [updateLocation, setUpdateLocation] = useState("");
  const [updateNotes, setUpdateNotes] = useState("");

  const router = useRouter();
  const supabase = createClient();

  const loadAdminData = async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    // Check admin role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      router.push("/dashboard");
      return;
    }

    const [shipmentsRes, customersRes] = await Promise.all([
      getAdminShipments(searchQuery, statusFilter),
      getAdminCustomers(),
    ]);

    if (shipmentsRes.success && shipmentsRes.data) {
      setShipments(shipmentsRes.data);
    }
    if (customersRes.success && customersRes.data) {
      setCustomers(customersRes.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAdminData();
  }, [searchQuery, statusFilter]);

  const openCreateModal = () => {
    setAutoTrackingNum(generateTrackingNumber());
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCreateSubmitting(true);
    setAlertMsg(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      sender_name: formData.get("sender_name") as string,
      sender_phone: formData.get("sender_phone") as string,
      sender_id: (formData.get("sender_id") as string) || undefined,
      receiver_name: formData.get("receiver_name") as string,
      receiver_phone: formData.get("receiver_phone") as string,
      receiver_id: (formData.get("receiver_id") as string) || undefined,
      pickup_address: formData.get("pickup_address") as string,
      delivery_address: formData.get("delivery_address") as string,
      parcel_description: formData.get("parcel_description") as string,
      parcel_weight: Number(formData.get("parcel_weight")) || 1.0,
      delivery_type: (formData.get("delivery_type") as DeliveryType) || "Standard",
      estimated_delivery_date: (formData.get("estimated_delivery_date") as string) || undefined,
    };

    const res = await createShipment(payload);
    if (res.success) {
      setAlertMsg({ type: "success", text: res.message || "Shipment created!" });
      setShowCreateModal(false);
      loadAdminData();
    } else {
      setAlertMsg({ type: "error", text: res.error || "Failed to create shipment." });
    }
    setCreateSubmitting(false);
  };

  const openUpdateModal = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setUpdateStatus(shipment.status);
    setUpdateLocation(shipment.current_location);
    setUpdateNotes("");
    setShowUpdateModal(true);
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment) return;

    setUpdateSubmitting(true);
    setAlertMsg(null);

    const res = await updateShipmentStatus({
      shipment_id: selectedShipment.id,
      status: updateStatus,
      location: updateLocation,
      notes: updateNotes,
    });

    if (res.success) {
      setAlertMsg({ type: "success", text: res.message || "Status updated!" });
      setShowUpdateModal(false);
      loadAdminData();
    } else {
      setAlertMsg({ type: "error", text: res.error || "Failed to update status." });
    }
    setUpdateSubmitting(false);
  };

  const handleQuickDeliver = async (shipmentId: string) => {
    if (!confirm("Are you sure you want to mark this shipment as Delivered?")) return;
    setLoading(true);
    const res = await markShipmentAsDelivered(shipmentId);
    if (res.success) {
      setAlertMsg({ type: "success", text: "Shipment marked as Delivered." });
      loadAdminData();
    } else {
      setAlertMsg({ type: "error", text: res.error || "Action failed." });
      setLoading(false);
    }
  };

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

  if (loading && shipments.length === 0) {
    return (
      <div className="container" style={{ padding: "5rem 1.5rem", textAlign: "center" }}>
        <RefreshCw size={36} className="animate-spin" style={{ color: "var(--accent)" }} />
        <p style={{ marginTop: "1rem", color: "var(--text-secondary)" }}>
          Loading QuickConsign Admin Portal...
        </p>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "3rem 1.5rem 5rem" }}>
      {/* Header Banner */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)",
          color: "white",
          padding: "2rem",
          borderRadius: "var(--radius-xl)",
          marginBottom: "2rem",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.3rem 0.8rem", borderRadius: "9999px", backgroundColor: "rgba(56, 189, 248, 0.2)", color: "#38BDF8", fontWeight: 600, fontSize: "0.8rem", marginBottom: "0.5rem" }}>
              <Shield size={14} /> Administrator Control Center
            </div>
            <h1 className="heading-md" style={{ color: "white" }}>
              Logistics & Consignment Portal
            </h1>
          </div>

          <button onClick={openCreateModal} className="btn btn-primary btn-lg">
            <Plus size={18} /> Create New Shipment
          </button>
        </div>
      </div>

      {alertMsg && (
        <div
          style={{
            padding: "1rem",
            borderRadius: "var(--radius-md)",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            backgroundColor:
              alertMsg.type === "success"
                ? "rgba(22, 163, 74, 0.12)"
                : "rgba(220, 38, 38, 0.12)",
            color:
              alertMsg.type === "success"
                ? "var(--status-delivered)"
                : "var(--status-failed)",
            border: `1px solid ${
              alertMsg.type === "success"
                ? "rgba(22, 163, 74, 0.25)"
                : "rgba(220, 38, 38, 0.25)"
            }`,
          }}
        >
          {alertMsg.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{alertMsg.text}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
        <div className="card">
          <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Total Consignments</div>
          <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--primary)" }}>{shipments.length}</div>
        </div>

        <div className="card">
          <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Active In-Transit</div>
          <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--status-transit)" }}>
            {shipments.filter((s) => s.status === "In Transit" || s.status === "Out for Delivery").length}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Delivered Consignments</div>
          <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--status-delivered)" }}>
            {shipments.filter((s) => s.status === "Delivered").length}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Registered Customers</div>
          <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--accent)" }}>{customers.length}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid var(--border-subtle)", marginBottom: "1.5rem" }}>
        <button
          onClick={() => setActiveTab("shipments")}
          style={{
            padding: "0.85rem 1.5rem",
            fontWeight: 600,
            borderBottom: activeTab === "shipments" ? "3px solid var(--accent)" : "none",
            color: activeTab === "shipments" ? "var(--accent)" : "var(--text-secondary)",
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <Package size={18} /> Manage Shipments ({shipments.length})
        </button>

        <button
          onClick={() => setActiveTab("customers")}
          style={{
            padding: "0.85rem 1.5rem",
            fontWeight: 600,
            borderBottom: activeTab === "customers" ? "3px solid var(--accent)" : "none",
            color: activeTab === "customers" ? "var(--accent)" : "var(--text-secondary)",
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <Users size={18} /> Customers Directory ({customers.length})
        </button>
      </div>

      {/* SHIPMENTS MANAGEMENT TAB */}
      {activeTab === "shipments" && (
        <div>
          {/* Controls Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            <div style={{ position: "relative", minWidth: "280px" }}>
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: "0.85rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-tertiary)",
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracking #, sender, receiver..."
                className="input"
                style={{ paddingLeft: "2.4rem" }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Filter size={16} style={{ color: "var(--text-tertiary)" }} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="select"
                style={{ width: "auto" }}
              >
                <option value="All">All Statuses</option>
                {SHIPMENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          {shipments.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tracking Number</th>
                    <th>Status</th>
                    <th>Current Location</th>
                    <th>Sender</th>
                    <th>Receiver</th>
                    <th>Delivery Address</th>
                    <th>Service</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shipments.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong style={{ color: "var(--accent)" }}>{s.tracking_number}</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>
                          {new Date(s.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(s.status)}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                          <MapPin size={14} style={{ color: "var(--text-tertiary)" }} />
                          {s.current_location}
                        </div>
                      </td>
                      <td>
                        <div>{s.sender_name}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>{s.sender_phone}</div>
                      </td>
                      <td>
                        <div>{s.receiver_name}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>{s.receiver_phone}</div>
                      </td>
                      <td style={{ maxWidth: "200px" }}>{s.delivery_address}</td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{s.delivery_type}</span>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>{s.parcel_weight} kg</div>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            onClick={() => openUpdateModal(s)}
                            className="btn btn-secondary btn-sm"
                            title="Update Status & Location"
                          >
                            <Edit size={14} /> Update
                          </button>

                          {s.status !== "Delivered" && (
                            <button
                              onClick={() => handleQuickDeliver(s.id)}
                              className="btn btn-ghost btn-sm"
                              style={{ color: "var(--status-delivered)", border: "1px solid rgba(22,163,74,0.3)" }}
                              title="Mark Delivered"
                            >
                              <CheckCircle2 size={14} /> Delivered
                            </button>
                          )}

                          <Link
                            href={`/track/${s.tracking_number}`}
                            className="btn btn-ghost btn-sm"
                            target="_blank"
                          >
                            <ExternalLink size={14} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
              <Package size={40} style={{ color: "var(--text-tertiary)", marginBottom: "1rem" }} />
              <h3>No Shipments Found</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                Try adjusting your search criteria or create a new shipment.
              </p>
            </div>
          )}
        </div>
      )}

      {/* CUSTOMERS DIRECTORY TAB */}
      {activeTab === "customers" && (
        <div>
          {customers.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Role</th>
                    <th>Phone</th>
                    <th>Bio / Notes</th>
                    <th>Joined Date</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.full_name || "N/A"}</strong>
                      </td>
                      <td>
                        <span
                          style={{
                            padding: "0.2rem 0.6rem",
                            borderRadius: "9999px",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            backgroundColor: c.role === "admin" ? "rgba(2, 132, 199, 0.15)" : "var(--bg-subtle)",
                            color: c.role === "admin" ? "var(--accent)" : "var(--text-secondary)",
                            textTransform: "capitalize",
                          }}
                        >
                          {c.role}
                        </span>
                      </td>
                      <td>{c.phone || "—"}</td>
                      <td>{c.bio || "—"}</td>
                      <td>{new Date(c.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
              <Users size={40} style={{ color: "var(--text-tertiary)", marginBottom: "1rem" }} />
              <h3>No Registered Customers</h3>
            </div>
          )}
        </div>
      )}

      {/* ── CREATE SHIPMENT MODAL ── */}
      {showCreateModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(6px)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem",
          }}
        >
          <div
            className="card"
            style={{
              maxWidth: "750px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "2rem",
              borderRadius: "var(--radius-xl)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 className="heading-md">Create New Consignment Shipment</h2>
              <button onClick={() => setShowCreateModal(false)} className="btn btn-ghost btn-sm">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {/* Tracking Number Generator Field */}
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Auto-Generated Tracking Number
                </label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="text"
                    value={autoTrackingNum}
                    readOnly
                    className="input"
                    style={{ fontWeight: 800, color: "var(--accent)", letterSpacing: "0.05em" }}
                  />
                  <button
                    type="button"
                    onClick={() => setAutoTrackingNum(generateTrackingNumber())}
                    className="btn btn-secondary"
                  >
                    <RefreshCw size={16} /> Regenerate
                  </button>
                </div>
              </div>

              {/* Sender & Receiver Info */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "1rem" }}>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.75rem", color: "var(--primary)" }}>
                    Sender Information
                  </h4>
                  <input type="text" name="sender_name" placeholder="Sender Full Name *" className="input" required style={{ marginBottom: "0.75rem" }} />
                  <input type="tel" name="sender_phone" placeholder="Sender Phone Number *" className="input" required style={{ marginBottom: "0.75rem" }} />
                  <select name="sender_id" className="select">
                    <option value="">Link to Customer Account (Optional)</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} ({c.phone || "No phone"})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <h4 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.75rem", color: "var(--accent)" }}>
                    Receiver Information
                  </h4>
                  <input type="text" name="receiver_name" placeholder="Receiver Full Name *" className="input" required style={{ marginBottom: "0.75rem" }} />
                  <input type="tel" name="receiver_phone" placeholder="Receiver Phone Number *" className="input" required style={{ marginBottom: "0.75rem" }} />
                  <select name="receiver_id" className="select">
                    <option value="">Link to Customer Account (Optional)</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} ({c.phone || "No phone"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Addresses */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Pickup Address *
                  </label>
                  <textarea name="pickup_address" className="textarea" rows={2} required placeholder="Origin street address, city, state..." />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Delivery Destination Address *
                  </label>
                  <textarea name="delivery_address" className="textarea" rows={2} required placeholder="Destination address, suite, city, zip..." />
                </div>
              </div>

              {/* Parcel Specification */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Parcel Description *
                  </label>
                  <input type="text" name="parcel_description" className="input" required placeholder="e.g. Electronics, Documents..." />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Weight (kg) *
                  </label>
                  <input type="number" name="parcel_weight" step="0.1" defaultValue="1.5" className="input" required />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                    Delivery Type
                  </label>
                  <select name="delivery_type" className="select">
                    {DELIVERY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                  Estimated Delivery Date
                </label>
                <input type="datetime-local" name="estimated_delivery_date" className="input" />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: "1rem" }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={createSubmitting}>
                  {createSubmitting ? <RefreshCw size={16} className="animate-spin" /> : <Plus size={16} />}
                  {createSubmitting ? "Creating Shipment..." : "Confirm & Dispatch Shipment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── UPDATE STATUS MODAL ── */}
      {showUpdateModal && selectedShipment && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(6px)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem",
          }}
        >
          <div
            className="card"
            style={{
              maxWidth: "550px",
              width: "100%",
              padding: "2rem",
              borderRadius: "var(--radius-xl)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <div>
                <h3 className="heading-md">Update Shipment Status</h3>
                <span style={{ color: "var(--accent)", fontWeight: 700 }}>
                  {selectedShipment.tracking_number}
                </span>
              </div>
              <button onClick={() => setShowUpdateModal(false)} className="btn btn-ghost btn-sm">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                  Select New Status *
                </label>
                <select
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value as ShipmentStatus)}
                  className="select"
                >
                  {SHIPMENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                  Current Parcel Location *
                </label>
                <input
                  type="text"
                  value={updateLocation}
                  onChange={(e) => setUpdateLocation(e.target.value)}
                  placeholder="e.g. Chicago Regional Sorting Hub"
                  className="input"
                  required
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                  Delivery Notes / Log Entry
                </label>
                <textarea
                  value={updateNotes}
                  onChange={(e) => setUpdateNotes(e.target.value)}
                  placeholder="Add notes for recipient..."
                  className="textarea"
                  rows={3}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: "1rem" }}>
                <button type="button" onClick={() => setShowUpdateModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={updateSubmitting}>
                  {updateSubmitting ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  {updateSubmitting ? "Updating..." : "Save Status Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
