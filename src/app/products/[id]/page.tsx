import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductById } from "@/actions/products";
import { ProductGallery } from "@/components/ui/ProductGallery";
import { ContactSellerButton } from "@/components/ui/ContactSellerButton";
import { Badge } from "@/components/ui/Badge";
import {
  formatPrice,
  formatFullDate,
  getCategoryLabel,
  getConditionLabel,
  getInitials,
} from "@/lib/utils";
import { Calendar, Tag, Layers, User as UserIcon } from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.title,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <section className="section" style={{ paddingTop: "var(--space-8)" }}>
      <div className="container">
        {/* Breadcrumb */}
        <div
          style={{
            display: "flex",
            gap: "var(--space-2)",
            alignItems: "center",
            marginBottom: "var(--space-8)",
            fontSize: "var(--text-sm)",
            color: "var(--text-tertiary)",
          }}
        >
          <Link href="/products" style={{ color: "var(--text-secondary)" }}>
            Products
          </Link>
          <span>/</span>
          <Link
            href={`/products?category=${product.category}`}
            style={{ color: "var(--text-secondary)" }}
          >
            {getCategoryLabel(product.category)}
          </Link>
          <span>/</span>
          <span style={{ color: "var(--text-primary)" }}>{product.title}</span>
        </div>

        <div
          className="product-detail-layout"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
            gap: "clamp(1.5rem, 4vw, 3rem)",
            alignItems: "start",
          }}
        >
          {/* Gallery */}
          <div className="animate-fade-in">
            <ProductGallery images={product.images} title={product.title} />
          </div>

          {/* Info */}
          <div className="product-info animate-slide-up">
            <div>
              <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
                <Badge variant={product.condition === "new" ? "new" : "used"}>
                  {getConditionLabel(product.condition)}
                </Badge>
              </div>
              <h1 style={{ fontSize: "var(--text-3xl)", marginBottom: "var(--space-4)" }}>
                {product.title}
              </h1>
              <div className="product-price-tag">
                {formatPrice(product.price)}
              </div>
            </div>

            <div className="product-meta">
              <div className="product-meta-item">
                <Tag size={14} />
                {getCategoryLabel(product.category)}
              </div>
              <div className="product-meta-item">
                <Layers size={14} />
                {getConditionLabel(product.condition)}
              </div>
              <div className="product-meta-item">
                <Calendar size={14} />
                Listed {formatFullDate(product.created_at)}
              </div>
            </div>

            {/* Description */}
            <div>
              <h3
                style={{
                  fontSize: "var(--text-base)",
                  marginBottom: "var(--space-3)",
                }}
              >
                Description
              </h3>
              <p
                style={{
                  color: "var(--text-secondary)",
                  lineHeight: "var(--leading-relaxed)",
                  whiteSpace: "pre-wrap",
                }}
              >
                {product.description}
              </p>
            </div>

            {/* Seller Card */}
            <Link
              href={`/seller/${product.seller_id}`}
              className="seller-card"
              style={{ textDecoration: "none" }}
            >
              <div className="avatar" style={{ width: 56, height: 56, fontSize: "var(--text-xl)" }}>
                {getInitials(product.seller.full_name)}
              </div>
              <div className="seller-card-info">
                <h4>{product.seller.full_name}</h4>
                <p>
                  <UserIcon
                    size={12}
                    style={{ display: "inline", marginRight: "4px" }}
                  />
                  Member since {formatFullDate(product.seller.created_at)}
                </p>
              </div>
            </Link>

            {/* Contact Button */}
            <ContactSellerButton
              sellerId={product.seller_id}
              productId={product.id}
              productTitle={product.title}
              sellerName={product.seller.full_name}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
