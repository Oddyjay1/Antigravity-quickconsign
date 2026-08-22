"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/actions/products";

export function DeleteProductButton({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    setLoading(true);
    await deleteProduct(productId);
    router.refresh();
  };

  return (
    <button
      onClick={handleDelete}
      className="btn btn-ghost btn-sm"
      disabled={loading}
      style={{ color: "var(--status-error)" }}
      title="Delete listing"
    >
      {loading ? <span className="spinner spinner-sm" /> : <Trash2 size={14} />}
    </button>
  );
}
