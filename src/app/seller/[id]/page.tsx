import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSellerProducts } from "@/actions/products";
import { ProductCard } from "@/components/ui/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { getInitials, formatFullDate } from "@/lib/utils";
import { Package } from "lucide-react";
import type { Profile } from "@/types/database";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: seller } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", id)
    .single();

  if (!seller) return { title: "Seller Not Found" };
  return {
    title: `${seller.full_name}'s Shop`,
    description: `Browse items from ${seller.full_name} on QuickConsign.`,
  };
}

export default async function SellerProfilePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: seller } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (!seller) {
    notFound();
  }

  const profile = seller as Profile;
  const products = await getSellerProducts(id);

  return (
    <section className="section" style={{ paddingTop: "var(--space-8)" }}>
      <div className="container">
        {/* Profile Header */}
        <div className="seller-profile-header animate-fade-in">
          <div
            className="avatar"
            style={{
              width: 96,
              height: 96,
              fontSize: "var(--text-4xl)",
              margin: "0 auto var(--space-5)",
            }}
          >
            {getInitials(profile.full_name)}
          </div>
          <h1>{profile.full_name}</h1>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "var(--space-2)",
              marginTop: "var(--space-3)",
              marginBottom: "var(--space-3)",
            }}
          >
            <Badge variant={profile.role as "seller" | "buyer" | "admin"}>
              {profile.role}
            </Badge>
          </div>
          {profile.bio && (
            <p>{profile.bio}</p>
          )}
          <div className="seller-profile-stats">
            <div className="seller-profile-stat">
              <div className="seller-profile-stat-value">{products.length}</div>
              <div className="seller-profile-stat-label">Listings</div>
            </div>
            <div className="seller-profile-stat">
              <div className="seller-profile-stat-value">
                {formatFullDate(profile.created_at)}
              </div>
              <div className="seller-profile-stat-label">Member Since</div>
            </div>
          </div>
        </div>

        {/* Products */}
        <div>
          <h2
            style={{
              fontSize: "var(--text-2xl)",
              marginBottom: "var(--space-6)",
            }}
          >
            Listings ({products.length})
          </h2>

          {products.length > 0 ? (
            <div className="grid grid-cols-4 stagger-children">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Package size={36} />}
              title="No listings yet"
              description="This seller hasn't listed any products yet."
            />
          )}
        </div>
      </div>
    </section>
  );
}
