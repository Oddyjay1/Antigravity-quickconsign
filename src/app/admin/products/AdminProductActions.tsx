"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  approveProduct,
  rejectProduct,
  deleteProductAdmin,
} from "@/actions/admin";
import { CheckCircle, XCircle, Trash2 } from "lucide-react";

interface AdminProductActionsProps {
  productId: string;
  status: string;
}

export function AdminProductActions({
  productId,
  status,
}: AdminProductActionsProps) {
  const [loading, setLoading] = useState("");
  const router = useRouter();

  const handleAction = async (
    action: "approve" | "reject" | "delete"
  ) => {
    if (action === "delete" && !confirm("Permanently delete this product?"))
      return;

    setLoading(action);

    if (action === "approve") await approveProduct(productId);
    else if (action === "reject") await rejectProduct(productId);
    else await deleteProductAdmin(productId);

    setLoading("");
    router.refresh();
  };

  return (
    <div style={{ display: "flex", gap: "var(--space-1)" }}>
      {status !== "approved" && (
        <button
          onClick={() => handleAction("approve")}
          className="btn btn-ghost btn-sm"
          disabled={!!loading}
          title="Approve"
          style={{ color: "var(--status-success)" }}
        >
          {loading === "approve" ? (
            <span className="spinner spinner-sm" />
          ) : (
            <CheckCircle size={16} />
          )}
        </button>
      )}
      {status !== "rejected" && (
        <button
          onClick={() => handleAction("reject")}
          className="btn btn-ghost btn-sm"
          disabled={!!loading}
          title="Reject"
          style={{ color: "var(--status-warning)" }}
        >
          {loading === "reject" ? (
            <span className="spinner spinner-sm" />
          ) : (
            <XCircle size={16} />
          )}
        </button>
      )}
      <button
        onClick={() => handleAction("delete")}
        className="btn btn-ghost btn-sm"
        disabled={!!loading}
        title="Delete"
        style={{ color: "var(--status-error)" }}
      >
        {loading === "delete" ? (
          <span className="spinner spinner-sm" />
        ) : (
          <Trash2 size={16} />
        )}
      </button>
    </div>
  );
}
