"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { updateProduct } from "@/actions/products";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { CATEGORIES, CATEGORY_LABELS, type Category, type Product } from "@/types/database";
import { getImageUrl } from "@/lib/utils";
import { PageLoader } from "@/components/ui/LoadingSpinner";

export default function EditListingPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [newImages, setNewImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [condition, setCondition] = useState<"new" | "used">("used");

  useEffect(() => {
    const fetchProduct = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (data) {
        const p = data as Product;
        setProduct(p);
        setExistingImages(p.images || []);
        setCondition(p.condition);
      }
      setLoading(false);
    };

    fetchProduct();
  }, [productId]);

  if (loading) return <PageLoader />;
  if (!product) {
    return (
      <section className="section" style={{ paddingTop: "var(--space-8)" }}>
        <div className="container text-center">
          <h2>Product not found</h2>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const formData = new FormData(e.currentTarget);
    formData.set("product_id", productId);
    formData.set("condition", condition);
    formData.set("existing_images", JSON.stringify(existingImages));

    formData.delete("new_images");
    newImages.forEach((file) => formData.append("new_images", file));

    const result = await updateProduct(formData);

    if (result.success) {
      router.push("/dashboard/listings");
      router.refresh();
    } else {
      setError(result.error || "Failed to update");
      setSaving(false);
    }
  };

  return (
    <section className="section" style={{ paddingTop: "var(--space-8)" }}>
      <div className="container" style={{ maxWidth: "700px" }}>
        <div className="dashboard-header">
          <h1>Edit Listing</h1>
          <p>Update your product details</p>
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
            <div className="input-group">
              <label htmlFor="title">Product Title *</label>
              <input
                id="title"
                name="title"
                type="text"
                required
                defaultValue={product.title}
                className="input"
                maxLength={120}
              />
            </div>

            <div className="input-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                required
                defaultValue={product.description}
                className="input"
                maxLength={2000}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
              <div className="input-group">
                <label htmlFor="price">Price (USD) *</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  required
                  defaultValue={product.price}
                  className="input"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="input-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  required
                  className="input"
                  defaultValue={product.category}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat as Category]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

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

            <div className="input-group">
              <label>Product Images (up to 5)</label>
              <ImageUpload
                images={newImages}
                existingUrls={existingImages.map(getImageUrl)}
                onImagesChange={setNewImages}
                onRemoveExisting={(url) => {
                  // Find the path from the URL
                  const path = existingImages.find((p) => getImageUrl(p) === url);
                  if (path) {
                    setExistingImages((prev) => prev.filter((p) => p !== path));
                  }
                }}
                maxImages={5}
              />
            </div>

            <div style={{ display: "flex", gap: "var(--space-4)" }}>
              <button
                type="button"
                onClick={() => router.back()}
                className="btn btn-secondary btn-lg"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={saving}
                style={{ flex: 2 }}
              >
                {saving ? <span className="spinner spinner-sm" /> : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
