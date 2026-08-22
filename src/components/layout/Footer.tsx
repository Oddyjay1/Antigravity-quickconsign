import Link from "next/link";
import { Truck, ShieldCheck, Clock, MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <Truck size={24} style={{ color: "#38BDF8" }} />
              QuickConsign
            </div>
            <p style={{ fontSize: "0.925rem", color: "#94A3B8", lineHeight: 1.6, marginBottom: "1.25rem" }}>
              Next-generation parcel consignment and real-time shipment tracking platform. Delivering speed, security, and global visibility.
            </p>
            <div style={{ display: "flex", gap: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", color: "#CBD5E1" }}>
                <ShieldCheck size={16} style={{ color: "#10B981" }} /> 100% Insured
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", color: "#CBD5E1" }}>
                <Clock size={16} style={{ color: "#38BDF8" }} /> 24/7 Support
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", fontWeight: 700, marginBottom: "1.2rem", fontSize: "1.05rem" }}>
              Services
            </h4>
            <Link href="/#services" className="footer-link">Express Air Shipping</Link>
            <Link href="/#services" className="footer-link">Standard Freight & Parcel</Link>
            <Link href="/#services" className="footer-link">Same Day Courier</Link>
            <Link href="/#services" className="footer-link">Warehouse Consignment</Link>
            <Link href="/#services" className="footer-link">E-commerce Logistics</Link>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", fontWeight: 700, marginBottom: "1.2rem", fontSize: "1.05rem" }}>
              Quick Links
            </h4>
            <Link href="/track" className="footer-link">Track Your Shipment</Link>
            <Link href="/dashboard" className="footer-link">Customer Dashboard</Link>
            <Link href="/login" className="footer-link">Customer Login</Link>
            <Link href="/register" className="footer-link">Create Account</Link>
            <Link href="/#faq" className="footer-link">Frequently Asked Questions</Link>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", fontWeight: 700, marginBottom: "1.2rem", fontSize: "1.05rem" }}>
              Contact Us
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.9rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <MapPin size={18} style={{ color: "#38BDF8" }} />
                <span>100 Logistics Way, Express Tower, NY</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <Phone size={18} style={{ color: "#38BDF8" }} />
                <span>+1 (800) 555-CONSIGN</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <Mail size={18} style={{ color: "#38BDF8" }} />
                <span>support@quickconsign.com</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            &copy; {new Date().getFullYear()} QuickConsign Inc. All rights reserved.
          </div>
          <div style={{ display: "flex", gap: "1.5rem" }}>
            <Link href="/#terms" className="footer-link" style={{ marginBottom: 0 }}>Privacy Policy</Link>
            <Link href="/#terms" className="footer-link" style={{ marginBottom: 0 }}>Terms of Service</Link>
            <Link href="/#coverage" className="footer-link" style={{ marginBottom: 0 }}>Coverage Map</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
