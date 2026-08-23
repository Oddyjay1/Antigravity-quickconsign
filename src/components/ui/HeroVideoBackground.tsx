"use client";

import React, { useState, useEffect, useRef } from "react";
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
}

export function FullSiteBackground({
  videoUrl = "/videos/hero-background.mp4",
  webmUrl,
  fallbackImageUrl = LOCAL_WAREHOUSE_PHOTO_PATH,
  overlayOpacity = 0.45,
}: FullSiteBackgroundProps) {
  const [videoError, setVideoError] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const activePhotoSrc = fallbackImageUrl || QUICKCONSIGN_WAREHOUSE_PHOTO;
  const activeVideoSrc = videoUrl;

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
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
  }, [activeVideoSrc]);

  return (
    <>
      {/* Dynamic Keyframes for Ken Burns Photo Motion */}
      <style
        dangerouslySetInnerHTML={{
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
        `,
        }}
      />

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
        {videoError && (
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
            className="full-site-photo-motion"
          />
        )}

        {/* ── 2. VIDEO BACKGROUND (Autoplay, Loop, Muted, Inline) ── */}
        {!videoError && (
          <video
            ref={videoRef}
            src={activeVideoSrc}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster={activePhotoSrc}
            onCanPlay={() => setIsVideoLoaded(true)}
            onError={() => {
              setVideoError(true);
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
            <source
              src="https://assets.mixkit.co/videos/preview/mixkit-cargo-ship-sailing-in-the-sea-43093-large.mp4"
              type="video/mp4"
            />
          </video>
        )}

        {/* ── 3. SUBTLE DARK OVERLAY (45% Opacity) ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `rgba(11, 17, 32, ${overlayOpacity})`,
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
    </>
  );
}

export const HeroVideoBackground = FullSiteBackground;
