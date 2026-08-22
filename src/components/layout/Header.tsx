"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Package,
  Search,
  Menu,
  X,
  LayoutDashboard,
  User,
  LogOut,
  Shield,
  Truck,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { getInitials } from "@/lib/utils";

export function Header() {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [trackingInput, setTrackingInput] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const userMenuRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (authUser) {
        setIsLoggedIn(true);
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();
        if (profile) setUser(profile as Profile);
      }
    };

    fetchUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        setIsLoggedIn(true);
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        if (profile) setUser(profile as Profile);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setIsLoggedIn(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close user menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingInput.trim()) {
      router.push(`/track/${encodeURIComponent(trackingInput.trim().toUpperCase())}`);
    } else {
      router.push("/track");
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="logo">
            <div className="logo-icon">
              <Truck size={20} />
            </div>
            <span>QuickConsign</span>
          </Link>

          <nav className="nav-links">
            <Link
              href="/track"
              className={`nav-link ${pathname.startsWith("/track") ? "active" : ""}`}
            >
              Track Parcel
            </Link>
            <Link href="/#services" className="nav-link">
              Our Services
            </Link>
            <Link href="/#coverage" className="nav-link">
              Coverage
            </Link>
            <Link href="/#faq" className="nav-link">
              FAQ
            </Link>
            <Link href="/#contact" className="nav-link">
              Contact
            </Link>
          </nav>

          <form onSubmit={handleQuickTrack} className="header-search">
            <div style={{ position: "relative", width: "220px" }}>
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
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="Track QC-XXXX..."
                className="input"
                style={{
                  paddingLeft: "2.4rem",
                  paddingTop: "0.45rem",
                  paddingBottom: "0.45rem",
                  fontSize: "0.85rem",
                  borderRadius: "var(--radius-sm)",
                }}
              />
            </div>
          </form>

          <div className="header-actions">
            <ThemeToggle />

            {isLoggedIn && user ? (
              <div className="user-menu" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="avatar"
                  aria-label="User menu"
                  aria-expanded={userMenuOpen}
                >
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.full_name} />
                  ) : (
                    getInitials(user.full_name || "User")
                  )}
                </button>

                {userMenuOpen && (
                  <div className="user-dropdown">
                    <div
                      style={{
                        padding: "0.65rem 0.85rem",
                        borderBottom: "1px solid var(--border-subtle)",
                        marginBottom: "0.35rem",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                        {user.full_name || "Account"}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--text-tertiary)",
                          textTransform: "capitalize",
                        }}
                      >
                        Role: {user.role || "Customer"}
                      </div>
                    </div>

                    <Link href="/dashboard" className="user-dropdown-item">
                      <LayoutDashboard size={16} />
                      Customer Dashboard
                    </Link>
                    <Link href="/track" className="user-dropdown-item">
                      <Package size={16} />
                      Track Shipments
                    </Link>
                    <Link href="/dashboard/profile" className="user-dropdown-item">
                      <User size={16} />
                      Profile Settings
                    </Link>

                    {user.role === "admin" && (
                      <>
                        <div className="user-dropdown-divider" />
                        <Link href="/admin" className="user-dropdown-item">
                          <Shield size={16} style={{ color: "var(--accent)" }} />
                          <strong>Admin Dashboard</strong>
                        </Link>
                      </>
                    )}

                    <div className="user-dropdown-divider" />
                    <button
                      onClick={handleSignOut}
                      className="user-dropdown-item"
                      style={{ color: "var(--status-failed)" }}
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="btn btn-secondary btn-sm">
                  Log In
                </Link>
                <Link href="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </>
            )}

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <nav className={`mobile-nav ${mobileMenuOpen ? "open" : ""}`}>
        <form onSubmit={handleQuickTrack} style={{ marginBottom: "0.5rem" }}>
          <input
            type="text"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            placeholder="Enter Tracking Number..."
            className="input"
          />
        </form>

        <Link href="/track" className="nav-link">
          Track Parcel
        </Link>
        <Link href="/#services" className="nav-link">
          Our Services
        </Link>
        <Link href="/#coverage" className="nav-link">
          Coverage Area
        </Link>
        <Link href="/#faq" className="nav-link">
          FAQ
        </Link>
        <Link href="/#contact" className="nav-link">
          Contact Us
        </Link>

        {isLoggedIn ? (
          <>
            <Link href="/dashboard" className="nav-link">
              Customer Dashboard
            </Link>
            <Link href="/dashboard/profile" className="nav-link">
              Edit Profile
            </Link>
            {user?.role === "admin" && (
              <Link href="/admin" className="nav-link" style={{ fontWeight: "bold" }}>
                Admin Portal
              </Link>
            )}
            <button
              onClick={handleSignOut}
              className="nav-link"
              style={{ color: "var(--status-failed)", textAlign: "left", width: "100%" }}
            >
              Sign Out
            </button>
          </>
        ) : (
          <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
            <Link href="/login" className="btn btn-secondary" style={{ flex: 1 }}>
              Log In
            </Link>
            <Link href="/register" className="btn btn-primary" style={{ flex: 1 }}>
              Register
            </Link>
          </div>
        )}
      </nav>
    </>
  );
}
