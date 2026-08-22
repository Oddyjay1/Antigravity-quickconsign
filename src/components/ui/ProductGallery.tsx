"use client";

import { useState } from "react";
import { getImageUrl } from "@/lib/utils";
import { ImageIcon } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="product-main-image">
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--text-tertiary)",
            minHeight: "400px",
          }}
        >
          <ImageIcon size={64} />
        </div>
      </div>
    );
  }

  return (
    <div className="product-gallery">
      {images.length > 1 && (
        <div className="product-thumbnails">
          {images.map((img, i) => (
            <button
              key={i}
              className={`product-thumbnail ${i === activeIndex ? "active" : ""}`}
              onClick={() => setActiveIndex(i)}
            >
              <img src={getImageUrl(img)} alt={`${title} ${i + 1}`} />
            </button>
          ))}
        </div>
      )}
      <div className="product-main-image">
        <img
          src={getImageUrl(images[activeIndex])}
          alt={title}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
    </div>
  );
}
