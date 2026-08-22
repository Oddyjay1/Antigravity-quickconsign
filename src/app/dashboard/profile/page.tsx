"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateCustomerProfile } from "@/actions/shipments";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types/database";
import { ArrowLeft, User, Save, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";

export default function ProfileSettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) setProfile(data);
      setLoading(false);
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const res = await updateCustomerProfile(formData);

    if (res.success) {
      setMessage({ type: "success", text: res.message || "Profile updated successfully!" });
    } else {
      setMessage({ type: "error", text: res.error || "Failed to update profile." });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "5rem 1.5rem", textAlign: "center" }}>
        <RefreshCw size={36} className="animate-spin" style={{ color: "var(--accent)" }} />
        <p style={{ marginTop: "1rem", color: "var(--text-secondary)" }}>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "3rem 1.5rem 5rem", maxWidth: "700px" }}>
      <Link href="/dashboard" className="btn btn-secondary btn-sm" style={{ marginBottom: "1.5rem" }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="card" style={{ padding: "2.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
          <div
            style={{
              width: "3.5rem",
              height: "3.5rem",
              borderRadius: "50%",
              backgroundColor: "var(--primary-light)",
              color: "var(--primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <User size={28} />
          </div>
          <div>
            <h1 className="heading-md">Customer Profile Settings</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              Update your contact details for quick shipment assignments.
            </p>
          </div>
        </div>

        {message && (
          <div
            style={{
              padding: "1rem",
              borderRadius: "var(--radius-md)",
              marginBottom: "1.5rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor:
                message.type === "success"
                  ? "rgba(22, 163, 74, 0.12)"
                  : "rgba(220, 38, 38, 0.12)",
              color:
                message.type === "success"
                  ? "var(--status-delivered)"
                  : "var(--status-failed)",
              border: `1px solid ${
                message.type === "success"
                  ? "rgba(22, 163, 74, 0.25)"
                  : "rgba(220, 38, 38, 0.25)"
              }`,
            }}
          >
            {message.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.4rem" }}>
              Full Name *
            </label>
            <input
              type="text"
              name="full_name"
              defaultValue={profile?.full_name || ""}
              className="input"
              required
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.4rem" }}>
              Phone Number (Used for shipment matching)
            </label>
            <input
              type="tel"
              name="phone"
              defaultValue={profile?.phone || ""}
              placeholder="+1 (555) 000-0000"
              className="input"
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.4rem" }}>
              Address / Notes
            </label>
            <textarea
              name="bio"
              defaultValue={profile?.bio || ""}
              placeholder="Default pickup/delivery address..."
              className="textarea"
              rows={3}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.4rem" }}>
              Role
            </label>
            <input
              type="text"
              value={profile?.role || "customer"}
              className="input"
              disabled
              style={{ opacity: 0.7, backgroundColor: "var(--bg-subtle)" }}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving} style={{ marginTop: "1rem" }}>
            {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? "Saving Changes..." : "Save Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
