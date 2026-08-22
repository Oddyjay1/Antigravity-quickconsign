import Link from "next/link";
import { type Product, type Profile } from "@/types/database";
import { formatPrice, getCategoryLabel, getConditionLabel, getInitials, getImageUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ImageIcon } from "lucide-react";

interface ProductCardProps {
  product: Product;
  seller?: Profile;
  showStatus?: boolean;
}

export function ProductCard({ product, seller, showStatus }: ProductCardProps) {
  const mainImage = product.images?.[0];

  return (
    <Link href={`/products/${product.id}`} className="product-card">
      <div className="product-card-image">
        {mainImage ? (
          <img
            src={getImageUrl(mainImage)}
            alt={product.title}
            loading="lazy"
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-tertiary)",
            }}
          >
            <ImageIcon size={48} />
          </div>
        )}
        <div className="product-card-badges">
          <Badge variant={product.condition === "new" ? "new" : "used"}>
            {getConditionLabel(product.condition)}
          </Badge>
          {showStatus && product.status !== "approved" && (
            <Badge
              variant={
                product.status as "pending" | "rejected" | "sold" | "approved"
              }
            >
              {product.status}
            </Badge>
          )}
        </div>
      </div>
      <div className="product-card-body">
        <span className="product-card-category">
          {getCategoryLabel(product.category)}
        </span>
        <h3 className="product-card-title">{product.title}</h3>
        <p className="product-card-price">{formatPrice(product.price)}</p>
      </div>
      {seller && (
        <div className="product-card-footer">
          <div className="product-card-seller">
            <div className="avatar">{getInitials(seller.full_name)}</div>
            <span>{seller.full_name}</span>
          </div>
        </div>
      )}
    </Link>
  );
}
