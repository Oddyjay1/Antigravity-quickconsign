"use client";

import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { sendMessage } from "@/actions/messages";

interface ContactSellerProps {
  sellerId: string;
  productId: string;
  productTitle: string;
  sellerName: string;
}

export function ContactSellerButton({
  sellerId,
  productId,
  productTitle,
  sellerName,
}: ContactSellerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message?: string; error?: string } | null>(null);

  const handleSend = async () => {
    if (!message.trim()) return;
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.set("receiver_id", sellerId);
    formData.set("product_id", productId);
    formData.set("content", message);

    const res = await sendMessage(formData);
    setResult(res);
    setLoading(false);

    if (res.success) {
      setMessage("");
      setTimeout(() => {
        setIsOpen(false);
        setResult(null);
      }, 2000);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-primary btn-lg w-full"
      >
        <MessageCircle size={18} />
        Contact Seller
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setResult(null);
        }}
        title={`Message ${sellerName}`}
      >
        <p className="text-sm text-muted" style={{ marginBottom: "var(--space-4)" }}>
          About: <strong>{productTitle}</strong>
        </p>

        {result?.success ? (
          <div
            style={{
              padding: "var(--space-4)",
              background: "var(--status-success-bg)",
              color: "var(--status-success)",
              borderRadius: "var(--radius-lg)",
              textAlign: "center",
            }}
          >
            ✓ {result.message}
          </div>
        ) : (
          <>
            {result?.error && (
              <div
                style={{
                  padding: "var(--space-3) var(--space-4)",
                  background: "var(--status-error-bg)",
                  color: "var(--status-error)",
                  borderRadius: "var(--radius-lg)",
                  fontSize: "var(--text-sm)",
                  marginBottom: "var(--space-4)",
                }}
              >
                {result.error}
              </div>
            )}
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi, I'm interested in this item..."
              className="input"
              style={{ minHeight: "120px" }}
            />
            <div
              style={{
                display: "flex",
                gap: "var(--space-3)",
                marginTop: "var(--space-4)",
                justifyContent: "flex-end",
              }}
            >
              <button
                onClick={() => setIsOpen(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                className="btn btn-primary"
                disabled={loading || !message.trim()}
              >
                {loading ? (
                  <span className="spinner spinner-sm" />
                ) : (
                  <>
                    <Send size={16} />
                    Send Message
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
