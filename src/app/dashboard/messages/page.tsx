import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/auth";
import { getMessages } from "@/actions/messages";
import { EmptyState } from "@/components/ui/EmptyState";
import { getInitials, formatDate } from "@/lib/utils";
import { MessageSquare } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const messages = await getMessages();

  return (
    <section className="section" style={{ paddingTop: "var(--space-8)" }}>
      <div className="container" style={{ maxWidth: "800px" }}>
        <div className="dashboard-header">
          <h1>Messages</h1>
          <p>Your conversations with buyers and sellers</p>
        </div>

        {messages.length === 0 ? (
          <EmptyState
            icon={<MessageSquare size={36} />}
            title="No messages yet"
            description="When you contact a seller or receive a message, it will appear here."
            action={{ label: "Browse Products", href: "/products" }}
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
            {messages.map((msg) => {
              const isSender = msg.sender_id === user.id;
              return (
                <div
                  key={msg.id}
                  className={`message-card ${!msg.is_read && !isSender ? "unread" : ""}`}
                >
                  <div className="avatar" style={{ flexShrink: 0 }}>
                    {getInitials(msg.sender.full_name)}
                  </div>
                  <div className="message-card-content">
                    <div className="message-card-header">
                      <span className="message-card-sender">
                        {isSender ? `You → ${msg.sender.full_name}` : msg.sender.full_name}
                      </span>
                      <span className="message-card-time">
                        {formatDate(msg.created_at)}
                      </span>
                    </div>
                    <Link
                      href={`/products/${msg.product_id}`}
                      className="message-card-product"
                    >
                      Re: {msg.product.title}
                    </Link>
                    <p className="message-card-text">{msg.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
