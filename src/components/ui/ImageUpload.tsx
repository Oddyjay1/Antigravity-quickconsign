"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X } from "lucide-react";
import { validateImageFile } from "@/lib/utils";

interface ImageUploadProps {
  images: File[];
  existingUrls?: string[];
  onImagesChange: (files: File[]) => void;
  onRemoveExisting?: (url: string) => void;
  maxImages?: number;
}

export function ImageUpload({
  images,
  existingUrls = [],
  onImagesChange,
  onRemoveExisting,
  maxImages = 5,
}: ImageUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const totalImages = images.length + existingUrls.length;

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      setError("");
      const fileArray = Array.from(files);
      const remaining = maxImages - totalImages;

      if (remaining <= 0) {
        setError(`Maximum ${maxImages} images allowed`);
        return;
      }

      const validFiles: File[] = [];
      for (const file of fileArray.slice(0, remaining)) {
        const result = validateImageFile(file);
        if (!result.valid) {
          setError(result.error || "Invalid file");
          return;
        }
        validFiles.push(file);
      }

      onImagesChange([...images, ...validFiles]);
    },
    [images, maxImages, totalImages, onImagesChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const handleRemoveNew = (index: number) => {
    onImagesChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div
        className={`image-upload-zone ${dragOver ? "dragover" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <div className="image-upload-icon">
          <Upload size={24} />
        </div>
        <p>
          <strong>Click to upload</strong> or drag and drop
        </p>
        <p style={{ marginTop: "var(--space-1)", fontSize: "var(--text-xs)", color: "var(--text-tertiary)" }}>
          JPEG, PNG, WebP or GIF (max 5MB each) · {totalImages}/{maxImages} images
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={(e) => e.target.files && addFiles(e.target.files)}
          style={{ display: "none" }}
        />
      </div>

      {error && <p className="error-text" style={{ marginTop: "var(--space-2)" }}>{error}</p>}

      {(existingUrls.length > 0 || images.length > 0) && (
        <div className="image-previews">
          {existingUrls.map((url) => (
            <div key={url} className="image-preview">
              <img src={url} alt="Product" />
              {onRemoveExisting && (
                <button
                  type="button"
                  className="image-preview-remove"
                  onClick={() => onRemoveExisting(url)}
                  aria-label="Remove image"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          ))}
          {images.map((file, i) => (
            <div key={`new-${i}`} className="image-preview">
              <img src={URL.createObjectURL(file)} alt={`Upload ${i + 1}`} />
              <button
                type="button"
                className="image-preview-remove"
                onClick={() => handleRemoveNew(i)}
                aria-label="Remove image"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
