"use client";

import React, { useState, useEffect, useRef } from "react";
import { Upload, Video, Image as ImageIcon, RefreshCw, Check, Sparkles, Play, Pause } from "lucide-react";
import { QUICKCONSIGN_WAREHOUSE_PHOTO, LOCAL_WAREHOUSE_PHOTO_PATH } from "./uploadedWarehousePhoto";

interface FullSiteBackgroundProps {
  /** Optional custom primary video source URL */
  videoUrl?: string;
  /** Optional secondary fallback video format (e.g. webm) */
  webmUrl?: string;
  /** Fallback static background photo URL */
  fallbackImageUrl?: string;
  /** Initial opacity of the dark overlay */
  overlayOpacity?: number;
  /** Default mode: 'photo' or 'video' */
  defaultMode?: "photo" | "video";
}

export function FullSiteBackground({
  videoUrl = "/videos/hero-background.mp4",
  webmUrl,
  fallbackImageUrl = LOCAL_WAREHOUSE_PHOTO_PATH,
  overlayOpacity = 0.45,
  defaultMode = "video",
}: FullSiteBackgroundProps) {
  const [bgMode, setBgMode] = useState<"photo" | "video">(defaultMode);
  const [videoError, setVideoError] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [customPhotoSrc, setCustomPhotoSrc] = useState<string | null>(null);
  const [customVideoSrc, setCustomVideoSrc] = useState<string | null>(null);
  const [currentOverlayOpacity, setCurrentOverlayOpacity] = useState(overlayOpacity);
  const [showControls, setShowControls] = useState(false);
  const [isMotionActive, setIsMotionActive] = useState(true);
  const isMuted = true;
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Load custom saved media selections on mount
  useEffect(() => {
    try {
      const savedPhoto = localStorage.getItem("quickconsign_hero_photo");
      if (savedPhoto) setCustomPhotoSrc(savedPhoto);

      const savedVideo = sessionStorage.getItem("quickconsign_hero_video_session");
      if (savedVideo) setCustomVideoSrc(savedVideo);

      const savedMode = localStorage.getItem("quickconsign_hero_mode");
      if (savedMode === "photo" || savedMode === "video") {
        setBgMode(savedMode as "photo" | "video");
      } else {
        setBgMode("video");
      }
    } catch {
      console.warn("Media settings access notice");
    }
  }, []);

  const activePhotoSrc = customPhotoSrc || fallbackImageUrl || QUICKCONSIGN_WAREHOUSE_PHOTO;
  const activeVideoSrc = customVideoSrc || videoUrl;

  // Handle video element play / reload state
  useEffect(() => {
    if (bgMode !== "video") return;

    const video = videoRef.current;
    if (video) {
      video.muted = isMuted;
      video.defaultMuted = true;
      video.playsInline = true;

      try {
        video.load();
      } catch {}

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsVideoLoaded(true);
            setVideoError(false);
          })
          .catch((err) => {
            console.warn("Video autoplay deferred:", err);
          });
      }
    }
  }, [activeVideoSrc, bgMode]);

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please select a valid photo file.");
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      setCustomPhotoSrc(objectUrl);
      setBgMode("photo");
      setUploadMessage("Custom photo loaded!");
      setTimeout(() => setUploadMessage(null), 3000);

      // Save to localStorage if <= 5MB
      if (file.size <= 5 * 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const dataUrl = event.target?.result as string;
            localStorage.setItem("quickconsign_hero_photo", dataUrl);
            localStorage.setItem("quickconsign_hero_mode", "photo");
          } catch {}
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Handle Video Upload (Memory safe via Session URL, no localStorage size exceptions)
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideoFile = file.type.startsWith("video/") || file.name.endsWith(".mp4") || file.name.endsWith(".webm") || file.name.endsWith(".mov");
      if (!isVideoFile) {
        alert("Please select a valid video file.");
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      setCustomVideoSrc(objectUrl);
      setBgMode("video");
      setVideoError(false);
      setIsVideoLoaded(true);
      setUploadMessage(`Loaded "${file.name}"`);
      setTimeout(() => setUploadMessage(null), 3000);

      try {
        localStorage.setItem("quickconsign_hero_mode", "video");
      } catch {}

      // Apply source dynamically and play immediately
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.src = objectUrl;
          videoRef.current.load();
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    }
  };

  const handleResetMedia = () => {
    setCustomPhotoSrc(null);
    setCustomVideoSrc(null);
    setBgMode("video");
    setVideoError(false);
    setUploadMessage("Reset to original background.");
    setTimeout(() => setUploadMessage(null), 3000);
    try {
      localStorage.removeItem("quickconsign_hero_photo");
      localStorage.removeItem("quickconsign_hero_mode");
      sessionStorage.removeItem("quickconsign_hero_video_session");
    } catch {}
  };

  return (
    <>
      {/* Dynamic Keyframes for Ken Burns Photo Motion */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes fullSiteKenBurns {
            0% {
              transform: scale(1) translate(0, 0);
            }
            50% {
              transform: scale(1.06) translate(-1%, -0.8%);
            }
            100% {
              transform: scale(1.03) translate(0.8%, 0.5%);
            }
          }
          .full-site-photo-motion {
            animation: fullSiteKenBurns 32s ease-in-out infinite alternate;
          }
        `
      }} />

      {/* ── FIXED FULL-SITE BACKGROUND CONTAINER ── */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: -10,
          overflow: "hidden",
          backgroundColor: "#0B1120",
          pointerEvents: "none",
        }}
      >
        {/* ── 1. PHOTO BACKGROUND (Kinetic Motion fallback) ── */}
        {(bgMode === "photo" || videoError) && (
          <div
            style={{
              position: "absolute",
              inset: "-25px",
              backgroundImage: `url(${activePhotoSrc}), url(${QUICKCONSIGN_WAREHOUSE_PHOTO})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              zIndex: 0,
              transition: "opacity 0.8s ease-in-out",
            }}
            className={isMotionActive ? "full-site-photo-motion" : ""}
          />
        )}

        {/* ── 2. VIDEO BACKGROUND (Autoplay, Loop, Muted, Inline) ── */}
        {bgMode === "video" && !videoError && (
          <video
            ref={videoRef}
            src={activeVideoSrc}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            poster={activePhotoSrc}
            onCanPlay={() => setIsVideoLoaded(true)}
            onError={() => {
              console.warn("Primary background video not loaded yet. Trying alternative extensions...");
            }}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: "100%",
              height: "100%",
              minWidth: "100vw",
              minHeight: "100vh",
              objectFit: "cover",
              transform: "translate3d(-50%, -50%, 0)",
              willChange: "transform",
              zIndex: 0,
              opacity: isVideoLoaded ? 1 : 0.9,
              transition: "opacity 0.8s ease-in-out",
              pointerEvents: "none",
            }}
          >
            <source src="/videos/hero-background.mp4" type="video/mp4" />
            <source src={activeVideoSrc} type="video/mp4" />
            {webmUrl && <source src={webmUrl} type="video/webm" />}
            <source src="https://assets.mixkit.co/videos/preview/mixkit-cargo-ship-sailing-in-the-sea-43093-large.mp4" type="video/mp4" />
          </video>
        )}

        {/* ── 3. SUBTLE DARK OVERLAY (45% Opacity) ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `rgba(11, 17, 32, ${currentOverlayOpacity})`,
            backgroundImage: `
              radial-gradient(circle at 50% 25%, rgba(2, 132, 199, 0.15) 0%, rgba(11, 17, 32, 0.5) 75%),
              linear-gradient(180deg, rgba(11, 17, 32, 0.6) 0%, rgba(11, 17, 32, 0.4) 50%, rgba(11, 17, 32, 0.75) 100%)
            `,
            zIndex: 1,
            pointerEvents: "none",
            transform: "translateZ(0)",
          }}
        />
      </div>

      {/* ── 4. FLOATING MEDIA CONTROLS & UPLOADER DRAWER ── */}
      <div
        style={{
          position: "fixed",
          bottom: "1rem",
          right: "1rem",
          zIndex: 999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "0.5rem",
        }}
      >
        <input
          type="file"
          ref={photoInputRef}
          onChange={handlePhotoUpload}
          accept="image/*"
          style={{ display: "none" }}
        />
        <input
          type="file"
          ref={videoInputRef}
          onChange={handleVideoUpload}
          accept="video/*"
          style={{ display: "none" }}
        />

        {uploadMessage && (
          <div
            style={{
              backgroundColor: "rgba(2, 132, 199, 0.95)",
              color: "#FFFFFF",
              padding: "0.5rem 0.9rem",
              borderRadius: "0.75rem",
              fontSize: "0.8rem",
              fontWeight: 600,
              boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <Check size={14} /> {uploadMessage}
          </div>
        )}

        {showControls && (
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              backdropFilter: "blur(18px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: "1rem",
              padding: "1.1rem",
              boxShadow: "0 20px 40px -5px rgba(0, 0, 0, 0.7)",
              color: "#F8FAFC",
              fontSize: "0.85rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.85rem",
              minWidth: "295px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 600 }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <Sparkles size={16} style={{ color: "#38BDF8" }} /> Website Background
              </span>
              {(customPhotoSrc || customVideoSrc) && (
                <span style={{ fontSize: "0.75rem", color: "#4ADE80", display: "flex", alignItems: "center", gap: "0.2rem" }}>
                  <Check size={12} /> Custom Active
                </span>
              )}
            </div>

            {/* Mode Switcher */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem", backgroundColor: "rgba(30, 41, 59, 0.7)", padding: "0.25rem", borderRadius: "0.5rem" }}>
              <button
                onClick={() => {
                  setBgMode("photo");
                  localStorage.setItem("quickconsign_hero_mode", "photo");
                }}
                style={{
                  border: "none",
                  borderRadius: "0.4rem",
                  padding: "0.4rem 0.5rem",
                  fontSize: "0.775rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.3rem",
                  backgroundColor: bgMode === "photo" ? "#0284C7" : "transparent",
                  color: bgMode === "photo" ? "#FFFFFF" : "#94A3B8",
                  transition: "all 0.15s ease",
                }}
              >
                <ImageIcon size={14} /> Uploaded Photo
              </button>
              <button
                onClick={() => {
                  setBgMode("video");
                  setVideoError(false);
                  localStorage.setItem("quickconsign_hero_mode", "video");
                }}
                style={{
                  border: "none",
                  borderRadius: "0.4rem",
                  padding: "0.4rem 0.5rem",
                  fontSize: "0.775rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.3rem",
                  backgroundColor: bgMode === "video" ? "#0284C7" : "transparent",
                  color: bgMode === "video" ? "#FFFFFF" : "#94A3B8",
                  transition: "all 0.15s ease",
                }}
              >
                <Video size={14} /> Video Loop
              </button>
            </div>

            {/* Media Upload Buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <button
                onClick={() => photoInputRef.current?.click()}
                className="btn btn-sm"
                style={{
                  backgroundColor: "rgba(56, 189, 248, 0.15)",
                  color: "#38BDF8",
                  border: "1px solid rgba(56, 189, 248, 0.3)",
                  width: "100%",
                  justifyContent: "center",
                }}
              >
                <Upload size={14} /> Select Photo File
              </button>
              <button
                onClick={() => videoInputRef.current?.click()}
                className="btn btn-sm"
                style={{
                  backgroundColor: "rgba(168, 85, 247, 0.15)",
                  color: "#C084FC",
                  border: "1px solid rgba(168, 85, 247, 0.3)",
                  width: "100%",
                  justifyContent: "center",
                }}
              >
                <Upload size={14} /> Select Video File
              </button>
            </div>

            {/* Motion toggle for photo mode */}
            {bgMode === "photo" && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ color: "#94A3B8", fontSize: "0.75rem" }}>Ambient Motion</span>
                <button
                  onClick={() => setIsMotionActive(!isMotionActive)}
                  style={{
                    background: "none",
                    border: "none",
                    color: isMotionActive ? "#38BDF8" : "#94A3B8",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.3rem",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  {isMotionActive ? <Play size={13} /> : <Pause size={13} />}
                  {isMotionActive ? "Kinetic Loop" : "Static Photo"}
                </button>
              </div>
            )}

            {/* Dark Overlay Opacity Slider */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "#94A3B8", fontSize: "0.75rem" }}>
                <span>Dark Overlay Opacity</span>
                <span style={{ color: "#38BDF8", fontWeight: 600 }}>{Math.round(currentOverlayOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="0.8"
                step="0.05"
                value={currentOverlayOpacity}
                onChange={(e) => setCurrentOverlayOpacity(parseFloat(e.target.value))}
                style={{ accentColor: "#38BDF8", cursor: "pointer" }}
              />
            </div>

            {(customPhotoSrc || customVideoSrc) && (
              <button
                onClick={handleResetMedia}
                className="btn btn-sm"
                style={{
                  backgroundColor: "rgba(239, 68, 68, 0.15)",
                  color: "#F87171",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  width: "100%",
                  justifyContent: "center",
                  marginTop: "0.2rem",
                }}
              >
                <RefreshCw size={14} /> Reset Media Selection
              </button>
            )}
          </div>
        )}

        <button
          onClick={() => setShowControls(!showControls)}
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.88)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 255, 255, 0.22)",
            color: "#F8FAFC",
            borderRadius: "9999px",
            padding: "0.45rem 0.95rem",
            fontSize: "0.775rem",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.45rem",
            boxShadow: "0 6px 16px rgba(0,0,0,0.5)",
            transition: "all 0.2s ease",
          }}
          title="Customize Full Website Background Photo / Video"
        >
          <Sparkles size={14} style={{ color: "#38BDF8" }} />
          <span>{showControls ? "Close Controls" : "Change Site Media"}</span>
        </button>
      </div>
    </>
  );
}

export const HeroVideoBackground = FullSiteBackground;
