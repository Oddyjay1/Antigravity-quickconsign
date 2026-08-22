import type { Metadata } from "next";
import Link from "next/link";
import { getAllUsers } from "@/actions/admin";
import { AdminUserActions } from "./AdminUserActions";
import { getInitials, formatDate } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Manage Users — Admin" };

export default async function AdminUsersPage() {
  const users = await getAllUsers();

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
            <h1 style={{ fontSize: "var(--text-3xl)" }}>Manage Users</h1>
            <p className="text-muted">{users.length} registered users</p>
          </div>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                      <div
                        className="avatar"
                        style={{ width: 32, height: 32, fontSize: 12, flexShrink: 0 }}
                      >
                        {getInitials(user.full_name)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
                          {user.full_name || "Unnamed User"}
                        </div>
                        <Link
                          href={`/seller/${user.id}`}
                          style={{
                            fontSize: "var(--text-xs)",
                            color: "var(--text-tertiary)",
                          }}
                        >
                          View profile →
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${user.role}`}>
                      {user.role}
                    </span>
                  </td>
                  <td
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: "var(--text-sm)",
                    }}
                  >
                    {user.phone || "—"}
                  </td>
                  <td
                    style={{
                      color: "var(--text-tertiary)",
                      fontSize: "var(--text-sm)",
                    }}
                  >
                    {formatDate(user.created_at)}
                  </td>
                  <td>
                    <AdminUserActions
                      userId={user.id}
                      currentRole={user.role}
                    />
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "var(--space-10)", color: "var(--text-tertiary)" }}>
                    No users found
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
