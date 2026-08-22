"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getCustomerShipments,
  getCustomerNotifications,
  markNotificationAsRead,
} from "@/actions/shipments";
import type { Shipment, Notification, ShipmentStatus, Profile } from "@/types/database";
import {
  Package,
  Search,
  Truck,
  Bell,
  User,
  MapPin,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Filter,
  Shield,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function CustomerDashboardPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"shipments" | "notifications">("shipments");
  const router = useRouter();
  const supabase = createClient();

  const loadDashboardData = async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    setUserProfile(profile);

    const [shipmentsRes, notifsRes] = await Promise.all([
      getCustomerShipments(),
      getCustomerNotifications(),
    ]);

    if (shipmentsRes.success && shipmentsRes.data) {
      setShipments(shipmentsRes.data);
    }
    if (notifsRes.success && notifsRes.data) {
      setNotifications(notifsRes.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleMarkNotifRead = async (id: string) => {
    await markNotificationAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
  };

  const filteredShipments = shipments.filter((s) => {
    const matchesSearch =
      !searchQuery ||
      s.tracking_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.receiver_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.sender_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.delivery_address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "All" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getBadgeClass = (status: ShipmentStatus) => {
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

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (loading) {
    return (
      <div className="container" style={{ padding: "5rem 1.5rem", textAlign: "center" }}>
        <RefreshCw size={36} className="animate-spin" style={{ color: "var(--accent)" }} />
        <p style={{ marginTop: "1rem", color: "var(--text-secondary)" }}>
          Loading your customer portal dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "3rem 1.5rem 5rem" }}>
      {/* Top Banner */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)",
          color: "white",
          padding: "2rem",
          borderRadius: "var(--radius-xl)",
          marginBottom: "2rem",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 className="heading-md" style={{ color: "white", marginBottom: "0.4rem" }}>
              Welcome back, {userProfile?.full_name || "Customer"}!
            </h1>
            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.95rem" }}>
              Manage and track all your active shipments, view delivery history, and stay updated.
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.85rem" }}>
            <Link href="/dashboard/profile" className="btn btn-secondary btn-sm">
              <User size={16} /> Edit Profile
            </Link>

            {userProfile?.role === "admin" && (
              <Link href="/admin" className="btn btn-secondary btn-sm" style={{ fontWeight: 700 }}>
                <Shield size={16} /> Admin Portal
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: "3rem",
              height: "3rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--primary-light)",
              color: "var(--primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Package size={24} />
          </div>
          <div>
            <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>{shipments.length}</div>
            <div style={{ fontSize: "0.825rem", color: "var(--text-tertiary)" }}>Total Consignments</div>
          </div>
        </div>

        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: "3rem",
              height: "3rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "rgba(217, 119, 6, 0.12)",
              color: "var(--status-transit)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Truck size={24} />
          </div>
          <div>
            <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
              {shipments.filter((s) => s.status !== "Delivered" && s.status !== "Returned to Sender").length}
            </div>
            <div style={{ fontSize: "0.825rem", color: "var(--text-tertiary)" }}>Active In-Transit</div>
          </div>
        </div>

        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: "3rem",
              height: "3rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "rgba(22, 163, 74, 0.12)",
              color: "var(--status-delivered)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
              {shipments.filter((s) => s.status === "Delivered").length}
            </div>
            <div style={{ fontSize: "0.825rem", color: "var(--text-tertiary)" }}>Completed Deliveries</div>
          </div>
        </div>

        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: "3rem",
              height: "3rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--accent-light)",
              color: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Bell size={24} />
          </div>
          <div>
            <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>{unreadCount}</div>
            <div style={{ fontSize: "0.825rem", color: "var(--text-tertiary)" }}>Unread Notifications</div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={{ display: "flex", borderBottom: "1px solid var(--border-subtle)", marginBottom: "1.5rem" }}>
        <button
          onClick={() => setActiveTab("shipments")}
          style={{
            padding: "0.85rem 1.5rem",
            fontWeight: 600,
            borderBottom: activeTab === "shipments" ? "3px solid var(--accent)" : "none",
            color: activeTab === "shipments" ? "var(--accent)" : "var(--text-secondary)",
            background: "none",
            borderLeft: "none",
            borderRight: "none",
            borderTop: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <Package size={18} /> My Shipments ({shipments.length})
        </button>

        <button
          onClick={() => setActiveTab("notifications")}
          style={{
            padding: "0.85rem 1.5rem",
            fontWeight: 600,
            borderBottom: activeTab === "notifications" ? "3px solid var(--accent)" : "none",
            color: activeTab === "notifications" ? "var(--accent)" : "var(--text-secondary)",
            background: "none",
            borderLeft: "none",
            borderRight: "none",
            borderTop: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <Bell size={18} /> Notifications
          {unreadCount > 0 && (
            <span
              style={{
                backgroundColor: "var(--status-failed)",
                color: "white",
                borderRadius: "9999px",
                fontSize: "0.75rem",
                padding: "0.15rem 0.5rem",
              }}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* SHIPMENTS TAB */}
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
            <div style={{ position: "relative", minWidth: "260px" }}>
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
                placeholder="Search by tracking number, address..."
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
                <option value="Shipment Created">Shipment Created</option>
                <option value="In Transit">In Transit</option>
                <option value="Out for Delivery">Out for Delivery</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          </div>

          {/* Table of Shipments */}
          {filteredShipments.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tracking Number</th>
                    <th>Status</th>
                    <th>Current Location</th>
                    <th>Receiver</th>
                    <th>Delivery Address</th>
                    <th>Delivery Type</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredShipments.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong style={{ color: "var(--accent)" }}>{s.tracking_number}</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>
                          {new Date(s.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${getBadgeClass(s.status)}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                          <MapPin size={14} style={{ color: "var(--text-tertiary)" }} />
                          {s.current_location}
                        </div>
                      </td>
                      <td>{s.receiver_name}</td>
                      <td style={{ maxWidth: "220px" }}>{s.delivery_address}</td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{s.delivery_type}</span>
                      </td>
                      <td>
                        <Link
                          href={`/track/${s.tracking_number}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Track <ExternalLink size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
              <Package size={42} style={{ color: "var(--text-tertiary)", marginBottom: "1rem" }} />
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                No Shipments Found
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.25rem" }}>
                You do not have any registered shipments matching your search criteria.
              </p>
              <Link href="/track" className="btn btn-primary">
                Track a Parcel
              </Link>
            </div>
          )}
        </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {activeTab === "notifications" && (
        <div style={{ maxWidth: "800px" }}>
          {notifications.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="card"
                  style={{
                    borderLeft: notif.is_read ? "1px solid var(--border-subtle)" : "4px solid var(--accent)",
                    backgroundColor: notif.is_read ? "var(--bg-card)" : "var(--accent-light)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                    <div>
                      <h4 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "0.25rem" }}>
                        {notif.title}
                      </h4>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "0.5rem" }}>
                        {notif.message}
                      </p>
                      <span style={{ fontSize: "0.775rem", color: "var(--text-tertiary)" }}>
                        {new Date(notif.created_at).toLocaleString()}
                      </span>
                    </div>

                    {!notif.is_read && (
                      <button
                        onClick={() => handleMarkNotifRead(notif.id)}
                        className="btn btn-ghost btn-sm"
                        style={{ color: "var(--accent)", whiteSpace: "nowrap" }}
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
              <Bell size={36} style={{ color: "var(--text-tertiary)", marginBottom: "1rem" }} />
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>No Notifications</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                You&apos;re all caught up! Real-time status alerts will appear here.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
