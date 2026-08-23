"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Truck,
  ShieldCheck,
  Clock,
  Globe,
  MapPin,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Package,
  Zap,
  PhoneCall,
  Mail,
  UserCheck,
} from "lucide-react";

import { HeroVideoBackground } from "@/components/ui/HeroVideoBackground";
import { LogisticsShowcase } from "@/components/ui/LogisticsShowcase";
import { LOCAL_CITY_VAN_PATH, LOCAL_HEAVY_TRUCK_PATH, LOCAL_WAREHOUSE_PHOTO_PATH } from "@/components/ui/showcasePhotos";

export default function HomePage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const router = useRouter();

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingNumber.trim()) {
      router.push(`/track/${encodeURIComponent(trackingNumber.trim().toUpperCase())}`);
    } else {
      router.push("/track");
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const handleContactForm = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 5000);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "3rem", paddingBottom: "3rem", overflowX: "hidden" }}>
      {/* ── BACKGROUND VIDEO & PHOTO LOOPER ── */}
      <HeroVideoBackground />

      {/* ── HERO SECTION ── */}
      <section style={{ position: "relative", padding: "3rem 1rem 4rem", minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.45rem 1.1rem",
              borderRadius: "9999px",
              backgroundColor: "rgba(2, 132, 199, 0.25)",
              border: "1px solid rgba(56, 189, 248, 0.4)",
              color: "#38BDF8",
              backdropFilter: "blur(8px)",
              fontWeight: 600,
              fontSize: "0.875rem",
              marginBottom: "1.5rem",
              boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            }}
          >
            <Zap size={16} /> Real-Time GPS Consignment Tracking
          </div>

          <h1
            className="heading-xl"
            style={{
              color: "#FFFFFF",
              textShadow: "0 2px 14px rgba(0, 0, 0, 0.6)",
              marginBottom: "1.25rem",
            }}
          >
            Fast, Secure & Reliable <br />
            <span
              style={{
                background: "linear-gradient(135deg, #60A5FA 0%, #38BDF8 50%, #7DD3FC 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Parcel Delivery
            </span>
          </h1>

          <p
            style={{
              fontSize: "clamp(0.95rem, 3vw, 1.25rem)",
              color: "rgba(241, 245, 249, 0.92)",
              maxWidth: "680px",
              margin: "0 auto 2rem",
              textShadow: "0 2px 8px rgba(0, 0, 0, 0.7)",
              fontWeight: 400,
              lineHeight: 1.6,
              padding: "0 0.25rem",
            }}
          >
            Track your shipment in real time. Experience transparent logistics, instant status alerts, and guaranteed speed with QuickConsign.
          </p>

          {/* Large "Track Your Parcel" Search Box */}
          <div
            className="hero-search-card"
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.85)",
              WebkitBackdropFilter: "blur(10px)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.5)",
              transform: "translateZ(0)",
            }}
          >
            <form onSubmit={handleTrackSubmit} className="hero-search-form">
              <div className="hero-search-input-wrap">
                <Search size={22} style={{ color: "#94A3B8" }} />
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Enter your tracking number (e.g. QC-84920194)"
                  className="input"
                  style={{
                    backgroundColor: "rgba(30, 41, 59, 0.7)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    color: "#FFFFFF",
                  }}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg">
                <Search size={18} /> Track Parcel
              </button>
            </form>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "0.5rem",
                marginTop: "1rem",
                fontSize: "0.8rem",
                color: "rgba(226, 232, 240, 0.8)",
                flexWrap: "wrap",
              }}
            >
              <span>Try sample numbers:</span>
              <button
                onClick={() => setTrackingNumber("QC-84920194")}
                style={{ background: "none", border: "none", color: "#38BDF8", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" }}
              >
                QC-84920194
              </button>
              <button
                onClick={() => setTrackingNumber("QC-71029482")}
                style={{ background: "none", border: "none", color: "#38BDF8", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" }}
              >
                QC-71029482
              </button>
              <button
                onClick={() => setTrackingNumber("QC-39481029")}
                style={{ background: "none", border: "none", color: "#38BDF8", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" }}
              >
                QC-39481029
              </button>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <Link href="/track" className="btn btn-primary">
              <Package size={18} /> Track Parcel
            </Link>
            <Link
              href="/dashboard"
              className="btn"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                color: "#FFFFFF",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                backdropFilter: "blur(8px)",
              }}
            >
              <Truck size={18} /> Customer Portal
            </Link>
            <Link
              href="/login"
              className="btn"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                color: "#FFFFFF",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                backdropFilter: "blur(8px)",
              }}
            >
              <UserCheck size={18} /> Login
            </Link>
          </div>
        </div>
      </section>

      {/* ── CREATIVE LOGISTICS & INFRASTRUCTURE PHOTO SHOWCASE ── */}
      <LogisticsShowcase />

      {/* ── OUR SERVICES SECTION ── */}
      <section id="services" className="container">
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h2 className="heading-lg" style={{ marginBottom: "0.75rem" }}>
            Our Logistics Services
          </h2>
          <p style={{ color: "var(--text-secondary)", maxWidth: "600px", margin: "0 auto" }}>
            Tailored consignment solutions backed by actual QuickConsign facilities, city courier fleets, and interstate freight networks.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "1.25rem" }}>
          {/* Card 1: Warehouse & Automated Consignment */}
          <div className="card card-hover" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ position: "relative", height: "170px", width: "100%", overflow: "hidden", backgroundColor: "#0F172A" }}>
              <img
                src={LOCAL_WAREHOUSE_PHOTO_PATH}
                alt="QuickConsign Distribution Hub"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,23,42,0.1) 0%, rgba(15,23,42,0.75) 100%)" }} />
              <span
                style={{
                  position: "absolute",
                  top: "0.75rem",
                  left: "0.75rem",
                  backgroundColor: "rgba(15, 23, 42, 0.85)",
                  color: "#38BDF8",
                  backdropFilter: "blur(8px)",
                  padding: "0.25rem 0.65rem",
                  borderRadius: "9999px",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  border: "1px solid rgba(56, 189, 248, 0.3)",
                }}
              >
                Distribution Hub Docks 1-6
              </span>
            </div>
            <div style={{ padding: "1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
              <h3 className="heading-sm" style={{ marginBottom: "0.5rem" }}>
                Warehouse & Consignment
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
                End-to-end fulfillment, automated AGV package sorting, and temperature-controlled storage facilities.
              </p>
            </div>
          </div>

          {/* Card 2: Same-Day City Delivery */}
          <div className="card card-hover" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ position: "relative", height: "170px", width: "100%", overflow: "hidden", backgroundColor: "#0F172A" }}>
              <img
                src={LOCAL_CITY_VAN_PATH}
                alt="QuickConsign City Delivery Van"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,23,42,0.1) 0%, rgba(15,23,42,0.75) 100%)" }} />
              <span
                style={{
                  position: "absolute",
                  top: "0.75rem",
                  left: "0.75rem",
                  backgroundColor: "rgba(15, 23, 42, 0.85)",
                  color: "#4ADE80",
                  backdropFilter: "blur(8px)",
                  padding: "0.25rem 0.65rem",
                  borderRadius: "9999px",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  border: "1px solid rgba(74, 222, 128, 0.3)",
                }}
              >
                Metro City Courier Fleet
              </span>
            </div>
            <div style={{ padding: "1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
              <h3 className="heading-sm" style={{ marginBottom: "0.5rem" }}>
                Same-Day City Delivery
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
                Ultra-fast metropolitan parcel courier service within 4 to 8 hours with live driver GPS tracking.
              </p>
            </div>
          </div>

          {/* Card 3: Standard & Heavy Freight */}
          <div className="card card-hover" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ position: "relative", height: "170px", width: "100%", overflow: "hidden", backgroundColor: "#0F172A" }}>
              <img
                src={LOCAL_HEAVY_TRUCK_PATH}
                alt="QuickConsign Heavy Freight Truck"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,23,42,0.1) 0%, rgba(15,23,42,0.75) 100%)" }} />
              <span
                style={{
                  position: "absolute",
                  top: "0.75rem",
                  left: "0.75rem",
                  backgroundColor: "rgba(15, 23, 42, 0.85)",
                  color: "#60A5FA",
                  backdropFilter: "blur(8px)",
                  padding: "0.25rem 0.65rem",
                  borderRadius: "9999px",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  border: "1px solid rgba(96, 165, 250, 0.3)",
                }}
              >
                Interstate Highway Freight
              </span>
            </div>
            <div style={{ padding: "1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
              <h3 className="heading-sm" style={{ marginBottom: "0.5rem" }}>
                Interstate Heavy Freight
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
                High-capacity ground shipping and container transport across major highways with guaranteed delivery schedules.
              </p>
            </div>
          </div>

          {/* Card 4: Express Air Courier */}
          <div className="card card-hover" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ position: "relative", height: "170px", width: "100%", overflow: "hidden", backgroundColor: "#0F172A" }}>
              <img
                src={LOCAL_CITY_VAN_PATH}
                alt="Express Air Dispatch"
                style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.1) brightness(0.9)" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,23,42,0.1) 0%, rgba(15,23,42,0.85) 100%)" }} />
              <span
                style={{
                  position: "absolute",
                  top: "0.75rem",
                  left: "0.75rem",
                  backgroundColor: "rgba(15, 23, 42, 0.85)",
                  color: "#FACC15",
                  backdropFilter: "blur(8px)",
                  padding: "0.25rem 0.65rem",
                  borderRadius: "9999px",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  border: "1px solid rgba(250, 204, 21, 0.3)",
                }}
              >
                Priority Overnight Air
              </span>
            </div>
            <div style={{ padding: "1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
              <h3 className="heading-sm" style={{ marginBottom: "0.5rem" }}>
                Express Air Shipping
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
                Priority overnight and 24-hour express courier service across all major metropolitan and international hubs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE QUICKCONSIGN ── */}
      <section style={{ backgroundColor: "var(--bg-subtle)", padding: "4rem 0" }}>
        <div className="container">
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <h2 className="heading-lg" style={{ marginBottom: "0.75rem" }}>
              Why Choose QuickConsign
            </h2>
            <p style={{ color: "var(--text-secondary)", maxWidth: "600px", margin: "0 auto" }}>
              We combine advanced logistics technology with round-the-clock reliability.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "1.5rem" }}>
            <div style={{ display: "flex", gap: "1.25rem" }}>
              <div style={{ color: "var(--accent)", flexShrink: 0 }}>
                <Globe size={32} />
              </div>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.35rem" }}>
                  Real-Time GPS Tracking
                </h4>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
                  Know exact location status at every milestone from pickup to final recipient signature.
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "1.25rem" }}>
              <div style={{ color: "#10B981", flexShrink: 0 }}>
                <ShieldCheck size={32} />
              </div>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.35rem" }}>
                  99.9% On-Time Delivery
                </h4>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
                  Automated route optimization ensures your parcels arrive right on schedule.
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "1.25rem" }}>
              <div style={{ color: "var(--primary)", flexShrink: 0 }}>
                <CheckCircle2 size={32} />
              </div>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.35rem" }}>
                  Insured & Protected
                </h4>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
                  All shipments are backed by comprehensive consignment loss and damage insurance.
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "1.25rem" }}>
              <div style={{ color: "#7C3AED", flexShrink: 0 }}>
                <Clock size={32} />
              </div>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.35rem" }}>
                  24/7 Dedicated Support
                </h4>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
                  Our logistics care team is available around the clock to answer your tracking inquiries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── DELIVERY COVERAGE ── */}
      <section id="coverage" className="container">
        <div
          className="card"
          style={{
            background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)",
            color: "white",
            padding: "clamp(1.5rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)",
            borderRadius: "var(--radius-xl)",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "2rem", alignItems: "center" }}>
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.3rem 0.85rem",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(56, 189, 248, 0.2)",
                  color: "#38BDF8",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  marginBottom: "1rem",
                }}
              >
                <MapPin size={16} /> Global & Regional Logistics
              </div>
              <h2 className="heading-lg" style={{ color: "white", marginBottom: "1rem" }}>
                Worldwide Delivery Coverage
              </h2>
              <p style={{ color: "#94A3B8", fontSize: "1.05rem", lineHeight: 1.6, marginBottom: "1.5rem" }}>
                With over 450 sorting centers and a global network of express couriers, QuickConsign delivers seamlessly across 180+ countries and thousands of domestic routes.
              </p>
              <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: "clamp(1.5rem, 5vw, 2.25rem)", fontWeight: 800, color: "#38BDF8" }}>180+</div>
                  <div style={{ fontSize: "0.8rem", color: "#CBD5E1" }}>Countries Covered</div>
                </div>
                <div>
                  <div style={{ fontSize: "clamp(1.5rem, 5vw, 2.25rem)", fontWeight: 800, color: "#38BDF8" }}>500K+</div>
                  <div style={{ fontSize: "0.8rem", color: "#CBD5E1" }}>Parcels Delivered</div>
                </div>
                <div>
                  <div style={{ fontSize: "clamp(1.5rem, 5vw, 2.25rem)", fontWeight: 800, color: "#38BDF8" }}>99.9%</div>
                  <div style={{ fontSize: "0.8rem", color: "#CBD5E1" }}>Accuracy Rate</div>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: "rgba(255,255,255,0.06)", padding: "2rem", borderRadius: "var(--radius-lg)", border: "1px solid rgba(255,255,255,0.12)" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1.25rem", color: "white" }}>
                Estimated Transit Times
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "0.65rem" }}>
                  <span>Domestic Express</span>
                  <strong style={{ color: "#38BDF8" }}>24 Hours</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "0.65rem" }}>
                  <span>Domestic Standard</span>
                  <strong style={{ color: "#38BDF8" }}>2 - 3 Days</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "0.65rem" }}>
                  <span>International Air</span>
                  <strong style={{ color: "#38BDF8" }}>3 - 5 Days</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Same-Day Local Courier</span>
                  <strong style={{ color: "#38BDF8" }}>Under 8 Hours</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CUSTOMER TESTIMONIALS ── */}
      <section className="container">
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h2 className="heading-lg" style={{ marginBottom: "0.75rem" }}>
            Trusted by Thousands of Shippers
          </h2>
          <p style={{ color: "var(--text-secondary)", maxWidth: "600px", margin: "0 auto" }}>
            See how QuickConsign empowers individuals and enterprises with reliable tracking.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "1.25rem" }}>
          <div className="card">
            <p style={{ color: "var(--text-secondary)", fontStyle: "italic", marginBottom: "1.25rem" }}>
              &quot;QuickConsign has transformed our e-commerce dispatch! The live tracking numbers and real-time customer alerts cut down delivery inquiries by 80%.&quot;
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
              <div
                style={{
                  width: "2.5rem",
                  height: "2.5rem",
                  borderRadius: "50%",
                  backgroundColor: "var(--primary)",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                SW
              </div>
              <div>
                <strong style={{ display: "block", fontSize: "0.95rem" }}>Sarah Williams</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Operations Director, Apex Retail</span>
              </div>
            </div>
          </div>

          <div className="card">
            <p style={{ color: "var(--text-secondary)", fontStyle: "italic", marginBottom: "1.25rem" }}>
              &quot;Super straightforward tracking interface! I sent an urgent document packet overseas, and I could trace every sorting hub stop right up to final delivery.&quot;
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
              <div
                style={{
                  width: "2.5rem",
                  height: "2.5rem",
                  borderRadius: "50%",
                  backgroundColor: "var(--accent)",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                MR
              </div>
              <div>
                <strong style={{ display: "block", fontSize: "0.95rem" }}>Michael Rodriguez</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Independent Sender</span>
              </div>
            </div>
          </div>

          <div className="card">
            <p style={{ color: "var(--text-secondary)", fontStyle: "italic", marginBottom: "1.25rem" }}>
              &quot;The admin shipment creation and automated tracking number generator work flawlessly. Essential tool for our logistics operations.&quot;
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
              <div
                style={{
                  width: "2.5rem",
                  height: "2.5rem",
                  borderRadius: "50%",
                  backgroundColor: "#10B981",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                DK
              </div>
              <div>
                <strong style={{ display: "block", fontSize: "0.95rem" }}>David Kim</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>Supply Chain Lead, NexaCorp</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION ── */}
      <section id="faq" className="container" style={{ maxWidth: "800px" }}>
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h2 className="heading-lg" style={{ marginBottom: "0.75rem" }}>
            Frequently Asked Questions
          </h2>
          <p style={{ color: "var(--text-secondary)" }}>
            Everything you need to know about tracking and shipping with QuickConsign.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {[
            {
              q: "How do I track my QuickConsign shipment?",
              a: "Simply enter your unique tracking number (e.g., QC-84920194) into the search box on the homepage or navigation header and click 'Track Parcel'. You do not need to register or log in to track your item.",
            },
            {
              q: "What format does a QuickConsign tracking number use?",
              a: "QuickConsign tracking numbers typically begin with 'QC-' followed by 8 digits, such as QC-84920194 or QC-71029482.",
            },
            {
              q: "How often is parcel tracking information updated?",
              a: "Tracking status updates automatically whenever the parcel passes a checkpoint, arrives at a distribution center, or is scanned by our dispatch drivers.",
            },
            {
              q: "What should I do if my package status shows 'Delivery Failed'?",
              a: "Our dispatch driver will attempt a re-delivery on the next business day. You can also contact our support team with your tracking number to reschedule.",
            },
            {
              q: "Can I view all my past shipments in one place?",
              a: "Yes! Log in to your Customer Dashboard to view all active and completed shipments sent to or from your registered phone number/account.",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="card"
              style={{ cursor: "pointer", transition: "all 0.2s ease" }}
              onClick={() => toggleFaq(idx)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>{item.q}</h3>
                <ChevronDown
                  size={20}
                  style={{
                    transform: openFaq === idx ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s ease",
                    color: "var(--accent)",
                  }}
                />
              </div>
              {openFaq === idx && (
                <p style={{ marginTop: "0.85rem", color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.6 }}>
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── CONTACT US SECTION ── */}
      <section id="contact" className="container" style={{ maxWidth: "960px" }}>
        <div className="card" style={{ padding: "clamp(1.5rem, 4vw, 3rem) clamp(1rem, 3vw, 2rem)" }}>
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <h2 className="heading-lg" style={{ marginBottom: "0.5rem" }}>
              Get in Touch with Our Team
            </h2>
            <p style={{ color: "var(--text-secondary)" }}>
              Have questions about consignment, enterprise shipping rates, or package tracking?
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))", gap: "1.5rem" }}>
            <div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "1.25rem" }}>
                Support Contacts
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", fontSize: "0.95rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                  <PhoneCall size={20} style={{ color: "var(--accent)" }} />
                  <div>
                    <strong>Hotline:</strong> +1 (800) 555-CONSIGN
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                  <Mail size={20} style={{ color: "var(--accent)" }} />
                  <div>
                    <strong>Email:</strong> support@quickconsign.com
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                  <MapPin size={20} style={{ color: "var(--accent)" }} />
                  <div>
                    <strong>Headquarters:</strong> Express Tower, Suite 400, NY
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleContactForm} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {contactSubmitted ? (
                <div
                  style={{
                    backgroundColor: "rgba(22, 163, 74, 0.12)",
                    color: "var(--status-delivered)",
                    padding: "1rem",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid rgba(22, 163, 74, 0.25)",
                    textAlign: "center",
                    fontWeight: 600,
                  }}
                >
                  Thank you! Your message has been received. Our team will contact you shortly.
                </div>
              ) : (
                <>
                  <input type="text" placeholder="Your Name" className="input" required />
                  <input type="email" placeholder="Your Email Address" className="input" required />
                  <textarea placeholder="How can we help you?" className="textarea" rows={4} required />
                  <button type="submit" className="btn btn-primary">
                    Send Message <ArrowRight size={16} />
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
