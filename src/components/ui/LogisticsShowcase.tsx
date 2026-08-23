"use client";

import React, { useState } from "react";
import { Truck, Navigation, ShieldCheck, Zap, Maximize2, X, Compass, PackageCheck, Building2, Cpu } from "lucide-react";
import { LOCAL_CITY_VAN_PATH, LOCAL_HEAVY_TRUCK_PATH, LOCAL_WAREHOUSE_PHOTO_PATH } from "./showcasePhotos";

interface ShowcaseItem {
  id: string;
  title: string;
  category: "city" | "freight" | "warehouse";
  subtitle: string;
  description: string;
  imageSrc: string;
  badges: { icon: React.ReactNode; text: string; color: string }[];
  stats: { label: string; value: string }[];
}

export function LogisticsShowcase() {
  const [activeTab, setActiveTab] = useState<"all" | "city" | "freight" | "warehouse">("all");
  const [selectedPhoto, setSelectedPhoto] = useState<ShowcaseItem | null>(null);

  const showcaseItems: ShowcaseItem[] = [
    {
      id: "distribution-hub",
      title: "QuickConsign Global Distribution Hub",
      category: "warehouse",
      subtitle: "State-of-the-Art Distribution & Sorting Facility",
      description:
        "Our 250,000 sq. ft. flagship distribution facility features 6 active loading docks, automated guided vehicles (AGVs), multi-tier parcel sorting conveyors, and dedicated cargo bays for high-volume consignment dispatch.",
      imageSrc: LOCAL_WAREHOUSE_PHOTO_PATH,
      badges: [
        { icon: <Building2 size={14} />, text: "Loading Docks 1-6 Active", color: "#38BDF8" },
        { icon: <Cpu size={14} />, text: "Automated AGV Sorting", color: "#C084FC" },
        { icon: <ShieldCheck size={14} />, text: "24/7 Security Controlled", color: "#4ADE80" },
      ],
      stats: [
        { label: "Sorting Capacity", value: "15,000/hr" },
        { label: "Facility Size", value: "250K sq ft" },
        { label: "Loading Docks", value: "6 Active" },
      ],
    },
    {
      id: "city-express",
      title: "QuickConsign City Express Fleet",
      category: "city",
      subtitle: "High-Speed Metropolitan Parcel Delivery",
      description:
        "Our custom-branded Mercedes Sprinter courier fleet operates daily across financial districts and downtown metro centers, providing rapid same-day parcel dispatch with real-time GPS tracking.",
      imageSrc: LOCAL_CITY_VAN_PATH,
      badges: [
        { icon: <Zap size={14} />, text: "Real-Time GPS Active", color: "#38BDF8" },
        { icon: <Navigation size={14} />, text: "Dynamic City Route Optimization", color: "#4ADE80" },
        { icon: <ShieldCheck size={14} />, text: "100% Insured Transit", color: "#FACC15" },
      ],
      stats: [
        { label: "Delivery Speed", value: "< 24 Hours" },
        { label: "Metro Hubs", value: "100+ Cities" },
        { label: "Fleet Status", value: "Active Dispatch" },
      ],
    },
    {
      id: "heavy-freight",
      title: "Heavy Freight & Long-Haul Transport",
      category: "freight",
      subtitle: "Interstate & Heavy Cargo Logistics",
      description:
        "Our heavy freight container trucks handle high-capacity cargo transport along major coastal highways and national shipping corridors, guaranteeing secure interstate shipping and predictable arrival times.",
      imageSrc: LOCAL_HEAVY_TRUCK_PATH,
      badges: [
        { icon: <Truck size={14} />, text: "Long-Haul Heavy Freight", color: "#60A5FA" },
        { icon: <Compass size={14} />, text: "Interstate Coastal Shipping", color: "#38BDF8" },
        { icon: <PackageCheck size={14} />, text: "GPS Cargo Monitoring", color: "#C084FC" },
      ],
      stats: [
        { label: "Freight Type", value: "Heavy Cargo" },
        { label: "Route Coverage", value: "Nationwide" },
        { label: "On-Time Rate", value: "99.9%" },
      ],
    },
  ];

  const filteredItems =
    activeTab === "all" ? showcaseItems : showcaseItems.filter((item) => item.category === activeTab);

  return (
    <section className="container" style={{ margin: "2rem auto 4rem" }}>
      {/* ── SECTION HEADER ── */}
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.4rem 1rem",
            borderRadius: "9999px",
            backgroundColor: "rgba(2, 132, 199, 0.15)",
            border: "1px solid rgba(56, 189, 248, 0.3)",
            color: "#38BDF8",
            fontWeight: 600,
            fontSize: "0.85rem",
            marginBottom: "1rem",
          }}
        >
          <Truck size={16} /> Official QuickConsign Logistics Facilities & Fleet
        </div>

        <h2 className="heading-lg" style={{ marginBottom: "0.75rem", color: "#FFFFFF" }}>
          Our Facilities & Fleet in Action
        </h2>
        <p style={{ color: "rgba(226, 232, 240, 0.8)", maxWidth: "650px", margin: "0 auto" }}>
          From our state-of-the-art distribution hub to city Sprinter vans and heavy freight trucks—see how QuickConsign delivers speed, security, and global reliability.
        </p>

        {/* ── FILTER TABS ── */}
        <div
          style={{
            display: "inline-flex",
            gap: "0.5rem",
            backgroundColor: "rgba(15, 23, 42, 0.85)",
            WebkitBackdropFilter: "blur(10px)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            padding: "0.3rem",
            borderRadius: "9999px",
            marginTop: "1.75rem",
            flexWrap: "wrap",
            justifyContent: "center",
            transform: "translateZ(0)",
          }}
        >
          <button
            onClick={() => setActiveTab("all")}
            style={{
              border: "none",
              borderRadius: "9999px",
              padding: "0.45rem 1.25rem",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
              backgroundColor: activeTab === "all" ? "#0284C7" : "transparent",
              color: activeTab === "all" ? "#FFFFFF" : "#94A3B8",
              transition: "all 0.2s ease",
            }}
          >
            All Showcase ({showcaseItems.length})
          </button>
          <button
            onClick={() => setActiveTab("warehouse")}
            style={{
              border: "none",
              borderRadius: "9999px",
              padding: "0.45rem 1.25rem",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
              backgroundColor: activeTab === "warehouse" ? "#0284C7" : "transparent",
              color: activeTab === "warehouse" ? "#FFFFFF" : "#94A3B8",
              transition: "all 0.2s ease",
            }}
          >
            Distribution Hub
          </button>
          <button
            onClick={() => setActiveTab("city")}
            style={{
              border: "none",
              borderRadius: "9999px",
              padding: "0.45rem 1.25rem",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
              backgroundColor: activeTab === "city" ? "#0284C7" : "transparent",
              color: activeTab === "city" ? "#FFFFFF" : "#94A3B8",
              transition: "all 0.2s ease",
            }}
          >
            City Express Van
          </button>
          <button
            onClick={() => setActiveTab("freight")}
            style={{
              border: "none",
              borderRadius: "9999px",
              padding: "0.45rem 1.25rem",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
              backgroundColor: activeTab === "freight" ? "#0284C7" : "transparent",
              color: activeTab === "freight" ? "#FFFFFF" : "#94A3B8",
              transition: "all 0.2s ease",
            }}
          >
            Heavy Freight Truck
          </button>
        </div>
      </div>

      {/* ── PHOTO SHOWCASE GRID ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
          gap: "2rem",
        }}
      >
        {filteredItems.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.85)",
              WebkitBackdropFilter: "blur(10px)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              borderRadius: "1.5rem",
              overflow: "hidden",
              boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.5)",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              display: "flex",
              flexDirection: "column",
              transform: "translateZ(0)",
            }}
            className="card-hover"
          >
            {/* Image Container with Telemetry Badges */}
            <div
              style={{
                position: "relative",
                height: "270px",
                width: "100%",
                overflow: "hidden",
                cursor: "pointer",
                backgroundColor: "#0F172A",
              }}
              onClick={() => setSelectedPhoto(item)}
            >
              <img
                src={item.imageSrc}
                alt={item.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transition: "transform 0.5s ease-out",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.06)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              />

              {/* Gradient shadow for text readability */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, rgba(15, 23, 42, 0.3) 0%, rgba(15, 23, 42, 0.7) 100%)",
                  pointerEvents: "none",
                }}
              />

              {/* Floating Badge Chips */}
              <div
                style={{
                  position: "absolute",
                  top: "1rem",
                  left: "1rem",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.4rem",
                  zIndex: 2,
                }}
              >
                {item.badges.slice(0, 2).map((badge, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      backgroundColor: "rgba(15, 23, 42, 0.8)",
                      backdropFilter: "blur(12px)",
                      border: `1px solid ${badge.color}40`,
                      color: badge.color,
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      padding: "0.3rem 0.7rem",
                      borderRadius: "9999px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                    }}
                  >
                    {badge.icon} {badge.text}
                  </span>
                ))}
              </div>

              {/* Expand Lightbox Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPhoto(item);
                }}
                style={{
                  position: "absolute",
                  bottom: "1rem",
                  right: "1rem",
                  backgroundColor: "rgba(15, 23, 42, 0.85)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                  color: "#FFFFFF",
                  borderRadius: "9999px",
                  padding: "0.45rem 0.8rem",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  zIndex: 2,
                }}
              >
                <Maximize2 size={13} style={{ color: "#38BDF8" }} /> Expand Photo
              </button>
            </div>

            {/* Content Details & Stats */}
            <div style={{ padding: "1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "#38BDF8",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginBottom: "0.25rem",
                }}
              >
                {item.subtitle}
              </span>
              <h3 className="heading-md" style={{ color: "#FFFFFF", marginBottom: "0.75rem" }}>
                {item.title}
              </h3>
              <p style={{ color: "#94A3B8", fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "1.25rem" }}>
                {item.description}
              </p>

              {/* Quick Stat Highlights */}
              <div
                style={{
                  marginTop: "auto",
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "0.5rem",
                  backgroundColor: "rgba(30, 41, 59, 0.6)",
                  borderRadius: "0.75rem",
                  padding: "0.75rem",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  textAlign: "center",
                }}
              >
                {item.stats.map((stat, sIdx) => (
                  <div key={sIdx}>
                    <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#FFFFFF" }}>{stat.value}</div>
                    <div style={{ fontSize: "0.7rem", color: "#94A3B8" }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── LIGHTBOX MODAL FOR FULL-SCREEN VIEW ── */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(11, 17, 32, 0.92)",
            backdropFilter: "blur(20px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              maxWidth: "1000px",
              width: "100%",
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: "1.5rem",
              overflow: "hidden",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)",
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedPhoto(null)}
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                backgroundColor: "rgba(15, 23, 42, 0.8)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                color: "#FFFFFF",
                borderRadius: "9999px",
                width: "2.25rem",
                height: "2.25rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 10,
              }}
            >
              <X size={18} />
            </button>

            {/* High Res Expanded Image */}
            <div style={{ height: "480px", width: "100%", overflow: "hidden", backgroundColor: "#000000" }}>
              <img
                src={selectedPhoto.imageSrc}
                alt={selectedPhoto.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            {/* Modal Detail Info */}
            <div style={{ padding: "1.75rem", color: "#F8FAFC" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
                <div>
                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#38BDF8" }}>
                    {selectedPhoto.subtitle}
                  </span>
                  <h3 className="heading-md" style={{ color: "#FFFFFF", marginTop: "0.2rem" }}>
                    {selectedPhoto.title}
                  </h3>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {selectedPhoto.badges.map((badge, bIdx) => (
                    <span
                      key={bIdx}
                      style={{
                        fontSize: "0.75rem",
                        color: badge.color,
                        backgroundColor: "rgba(30, 41, 59, 0.8)",
                        padding: "0.3rem 0.75rem",
                        borderRadius: "9999px",
                        border: `1px solid ${badge.color}40`,
                        display: "flex",
                        alignItems: "center",
                        gap: "0.3rem",
                      }}
                    >
                      {badge.icon} {badge.text}
                    </span>
                  ))}
                </div>
              </div>
              <p style={{ color: "#CBD5E1", fontSize: "0.95rem", lineHeight: 1.6, marginTop: "1rem" }}>
                {selectedPhoto.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
