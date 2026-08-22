"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateUserRole, deleteUser } from "@/actions/admin";
import { Trash2 } from "lucide-react";

interface AdminUserActionsProps {
  userId: string;
  currentRole: string;
}

export function AdminUserActions({
  userId,
  currentRole,
}: AdminUserActionsProps) {
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  const handleRoleChange = async (newRole: string) => {
    setLoading(true);
    await updateUserRole(userId, newRole);
    setLoading(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!confirm("Permanently delete this user and all their data?")) return;
    setDeleting(true);
    await deleteUser(userId);
    setDeleting(false);
    router.refresh();
  };

  return (
    <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
      <select
        value={currentRole}
        onChange={(e) => handleRoleChange(e.target.value)}
        disabled={loading}
        className="input"
        style={{
          padding: "var(--space-1) var(--space-3)",
          fontSize: "var(--text-xs)",
          width: "auto",
          minWidth: 100,
        }}
      >
        <option value="buyer">Buyer</option>
        <option value="seller">Seller</option>
        <option value="admin">Admin</option>
      </select>
      <button
        onClick={handleDelete}
        className="btn btn-ghost btn-sm"
        disabled={deleting}
        title="Delete user"
        style={{ color: "var(--status-error)" }}
      >
        {deleting ? (
          <span className="spinner spinner-sm" />
        ) : (
          <Trash2 size={14} />
        )}
      </button>
    </div>
  );
}
