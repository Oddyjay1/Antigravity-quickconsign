"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProduct } from "@/actions/products";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/types/database";

export default function NewListingPage() {
  const router = useRouter();
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [condition, setCondition] = useState<"new" | "used">("used");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("condition", condition);

    // Remove any existing image fields and re-add from state
    formData.delete("images");
    images.forEach((file) => formData.append("images", file));

    const result = await createProduct(formData);

    if (result.success) {
      router.push("/dashboard/listings");
      router.refresh();
    } else {
      setError(result.error || "Failed to create listing");
      setLoading(false);
    }
  };

  return (
    <section className="section" style={{ paddingTop: "var(--space-8)" }}>
      <div className="container" style={{ maxWidth: "700px" }}>
        <div className="dashboard-header">
          <h1>Create New Listing</h1>
          <p>Add details about your product</p>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: "var(--space-8)" }}>
          {error && (
            <div
              style={{
                padding: "var(--space-3) var(--space-4)",
                background: "var(--status-error-bg)",
                color: "var(--status-error)",
                borderRadius: "var(--radius-lg)",
                fontSize: "var(--text-sm)",
                marginBottom: "var(--space-6)",
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
            {/* Title */}
            <div className="input-group">
              <label htmlFor="title">Product Title *</label>
              <input
                id="title"
                name="title"
                type="text"
                required
                placeholder="e.g., iPhone 14 Pro Max 256GB"
                className="input"
                maxLength={120}
              />
            </div>

            {/* Description */}
            <div className="input-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                required
                placeholder="Describe your item — condition, features, any flaws..."
                className="input"
                maxLength={2000}
              />
            </div>

            {/* Price & Category */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
              <div className="input-group">
                <label htmlFor="price">Price (USD) *</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  required
                  placeholder="0.00"
                  className="input"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="input-group">
                <label htmlFor="category">Category *</label>
                <select id="category" name="category" required className="input">
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat as Category]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Condition */}
            <div className="input-group">
              <label>Condition *</label>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-option ${condition === "new" ? "selected" : ""}`}
                  onClick={() => setCondition("new")}
                  style={{ padding: "var(--space-4)" }}
                >
                  <h4>New</h4>
                  <p>Brand new, unused</p>
                </button>
                <button
                  type="button"
                  className={`role-option ${condition === "used" ? "selected" : ""}`}
                  onClick={() => setCondition("used")}
                  style={{ padding: "var(--space-4)" }}
                >
                  <h4>Used</h4>
                  <p>Previously owned</p>
                </button>
              </div>
            </div>

            {/* Images */}
            <div className="input-group">
              <label>Product Images (up to 5)</label>
              <ImageUpload
                images={images}
                onImagesChange={setImages}
                maxImages={5}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? (
                <span className="spinner spinner-sm" />
              ) : (
                "Create Listing"
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
