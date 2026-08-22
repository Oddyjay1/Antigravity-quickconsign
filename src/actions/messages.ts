"use server";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult, MessageWithDetails, Profile, Product } from "@/types/database";

export async function sendMessage(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const receiverId = formData.get("receiver_id") as string;
  const productId = formData.get("product_id") as string;
  const content = formData.get("content") as string;

  if (!receiverId || !productId || !content?.trim()) {
    return { success: false, error: "Message content is required" };
  }

  if (receiverId === user.id) {
    return { success: false, error: "You cannot message yourself" };
  }

  const { error } = await supabase.from("messages").insert({
    sender_id: user.id,
    receiver_id: receiverId,
    product_id: productId,
    content: content.trim(),
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, message: "Message sent to seller!" };
}

export async function getMessages(): Promise<MessageWithDetails[]> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("messages")
    .select("*, sender:profiles!sender_id(*), product:products!product_id(*)")
    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order("created_at", { ascending: false });

  if (error) return [];

  return (data || []).map((item) => ({
    ...item,
    sender: item.sender as unknown as Profile,
    product: item.product as unknown as Product,
  })) as MessageWithDetails[];
}

export async function markAsRead(messageId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("messages")
    .update({ is_read: true })
    .eq("id", messageId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}
