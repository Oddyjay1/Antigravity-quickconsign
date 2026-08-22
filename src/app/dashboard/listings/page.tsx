import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/auth";
import { getMyProducts } from "@/actions/products";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatPrice, formatDate } from "@/lib/utils";
import { Plus, Edit, Package } from "lucide-react";
import { DeleteProductButton } from "./DeleteProductButton";

export const metadata: Metadata = { title: "My Listings" };

export default async function ListingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const products = await getMyProducts();

  return (
    <section className="section" style={{ paddingTop: "var(--space-8)" }}>
      <div className="container">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "var(--space-8)",
          }}
        >
          <div>
            <h1 style={{ fontSize: "var(--text-3xl)" }}>My Listings</h1>
            <p className="text-muted">{products.length} products</p>
          </div>
          {user.role !== "buyer" && (
            <Link href="/dashboard/listings/new" className="btn btn-primary">
              <Plus size={16} />
              New Listing
            </Link>
          )}
        </div>

        {products.length === 0 ? (
          <EmptyState
            icon={<Package size={36} />}
            title="No listings yet"
            description="Create your first listing to start selling on QuickConsign."
            action={{ label: "Create Listing", href: "/dashboard/listings/new" }}
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Condition</th>
                  <th>Status</th>
                  <th>Listed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600, maxWidth: 200 }}>
                      {p.title}
                    </td>
                    <td>{formatPrice(p.price)}</td>
                    <td style={{ textTransform: "capitalize" }}>
                      {p.category.replace("-", " ")}
                    </td>
                    <td>
                      <span className={`badge badge-${p.condition}`}>
                        {p.condition}
                      </span>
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
                      <div style={{ display: "flex", gap: "var(--space-2)" }}>
                        <Link
                          href={`/dashboard/listings/${p.id}/edit`}
                          className="btn btn-ghost btn-sm"
                        >
                          <Edit size={14} />
                        </Link>
                        <DeleteProductButton productId={p.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
