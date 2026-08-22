"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, ShoppingBag, Store, Zap } from "lucide-react";
import { signUp } from "@/actions/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<"buyer" | "seller">("buyer");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("role", role);
    const result = await signUp(formData);

    if (result.success) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setError(result.error || "Registration failed");
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-fade-in">
        <div className="auth-header">
          <Link href="/" className="logo" style={{ justifyContent: "center", marginBottom: "var(--space-6)" }}>
            <div className="logo-icon">
              <Zap size={18} />
            </div>
            QuickConsign
          </Link>
          <h1>Create Account</h1>
          <p>Join QuickConsign and start trading today</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <div
              style={{
                padding: "var(--space-3) var(--space-4)",
                background: "var(--status-error-bg)",
                color: "var(--status-error)",
                borderRadius: "var(--radius-lg)",
                fontSize: "var(--text-sm)",
              }}
            >
              {error}
            </div>
          )}

          <div className="input-group">
            <label htmlFor="full_name">Full Name</label>
            <div style={{ position: "relative" }}>
              <User
                size={16}
                style={{
                  position: "absolute",
                  left: "var(--space-4)",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-tertiary)",
                }}
              />
              <input
                id="full_name"
                name="full_name"
                type="text"
                required
                placeholder="John Doe"
                className="input"
                style={{ paddingLeft: "var(--space-10)" }}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <div style={{ position: "relative" }}>
              <Mail
                size={16}
                style={{
                  position: "absolute",
                  left: "var(--space-4)",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-tertiary)",
                }}
              />
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="input"
                style={{ paddingLeft: "var(--space-10)" }}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: "relative" }}>
              <Lock
                size={16}
                style={{
                  position: "absolute",
                  left: "var(--space-4)",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-tertiary)",
                }}
              />
              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="Min. 6 characters"
                className="input"
                style={{ paddingLeft: "var(--space-10)" }}
                minLength={6}
              />
            </div>
          </div>

          <div className="input-group">
            <label>I want to</label>
            <div className="role-selector">
              <button
                type="button"
                className={`role-option ${role === "buyer" ? "selected" : ""}`}
                onClick={() => setRole("buyer")}
              >
                <div className="role-option-icon">
                  <ShoppingBag size={24} />
                </div>
                <h4>Buy</h4>
                <p>Browse and purchase items</p>
              </button>
              <button
                type="button"
                className={`role-option ${role === "seller" ? "selected" : ""}`}
                onClick={() => setRole("seller")}
              >
                <div className="role-option-icon">
                  <Store size={24} />
                </div>
                <h4>Sell</h4>
                <p>List and sell your items</p>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-full"
            disabled={loading}
          >
            {loading ? (
              <span className="spinner spinner-sm" />
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{" "}
          <Link href="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
