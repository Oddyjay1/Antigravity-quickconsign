import type { Metadata } from "next";
import Link from "next/link";
import { getAllProductsAdmin } from "@/actions/admin";
import { AdminProductActions } from "./AdminProductActions";
import { formatPrice, formatDate, truncateText } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Manage Products — Admin" };

interface Props {
  searchParams: Promise<{ status?: string }>;
}

export default async function AdminProductsPage({ searchParams }: Props) {
  const params = await searchParams;
  const statusFilter = params.status || "all";
  const products = await getAllProductsAdmin(statusFilter);

  const statuses = ["all", "pending", "approved", "rejected", "sold"];

  return (
    <section className="section" style={{ paddingTop: "var(--space-8)" }}>
      <div className="container">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-4)",
            marginBottom: "var(--space-8)",
          }}
        >
          <Link href="/admin" className="btn btn-ghost btn-icon">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 style={{ fontSize: "var(--text-3xl)" }}>Manage Products</h1>
            <p className="text-muted">{products.length} products</p>
          </div>
        </div>

        {/* Status Filter */}
        <div className="filter-pills" style={{ marginBottom: "var(--space-6)" }}>
          {statuses.map((s) => (
            <Link
              key={s}
              href={`/admin/products${s !== "all" ? `?status=${s}` : ""}`}
              className={`filter-pill ${statusFilter === s ? "active" : ""}`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </Link>
          ))}
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Seller</th>
                <th>Price</th>
                <th>Category</th>
                <th>Status</th>
                <th>Listed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link
                      href={`/products/${p.id}`}
                      style={{ fontWeight: 600 }}
                    >
                      {truncateText(p.title, 40)}
                    </Link>
                  </td>
                  <td>
                    <Link
                      href={`/seller/${p.seller_id}`}
                      style={{ fontSize: "var(--text-sm)" }}
                    >
                      {p.seller.full_name}
                    </Link>
                  </td>
                  <td>{formatPrice(p.price)}</td>
                  <td style={{ textTransform: "capitalize" }}>
                    {p.category.replace("-", " ")}
                  </td>
                  <td>
                    <span className={`badge badge-${p.status}`}>
                      {p.status}
                    </span>
                  </td>
                  <td
                    style={{
                      color: "var(--text-tertiary)",
                      fontSize: "var(--text-sm)",
                    }}
                  >
                    {formatDate(p.created_at)}
                  </td>
                  <td>
                    <AdminProductActions
                      productId={p.id}
                      status={p.status}
                    />
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "var(--space-10)", color: "var(--text-tertiary)" }}>
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
