"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  ActionResult,
  Profile,
  ProductWithSeller,
} from "@/types/database";

// ── Product Management ──

export async function approveProduct(productId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ status: "approved" })
    .eq("id", productId);

  if (error) return { success: false, error: error.message };
  return { success: true, message: "Product approved" };
}

export async function rejectProduct(productId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ status: "rejected" })
    .eq("id", productId);

  if (error) return { success: false, error: error.message };
  return { success: true, message: "Product rejected" };
}

export async function deleteProductAdmin(productId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);

  if (error) return { success: false, error: error.message };
  return { success: true, message: "Product deleted" };
}

export async function getAllProductsAdmin(
  statusFilter?: string
): Promise<ProductWithSeller[]> {
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("*, seller:profiles!seller_id(*)")
    .order("created_at", { ascending: false });

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;

  if (error) return [];

  return (data || []).map((item) => ({
    ...item,
    seller: item.seller as unknown as Profile,
  })) as ProductWithSeller[];
}

// ── User Management ──

export async function getAllUsers(): Promise<Profile[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data || []) as Profile[];
}

export async function updateUserRole(
  userId: string,
  role: string
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", userId);

  if (error) return { success: false, error: error.message };
  return { success: true, message: "User role updated" };
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  const supabase = await createClient();

  // Delete profile (cascade will handle products and messages)
  const { error } = await supabase
    .from("profiles")
    .delete()
    .eq("id", userId);

  if (error) return { success: false, error: error.message };
  return { success: true, message: "User deleted" };
}

// ── Dashboard Stats ──

export async function getDashboardStats() {
  const supabase = await createClient();

  const [
    { count: totalUsers },
    { count: totalProducts },
    { count: pendingProducts },
    { count: approvedProducts },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("status", "approved"),
  ]);

  return {
    totalUsers: totalUsers || 0,
    totalProducts: totalProducts || 0,
    pendingProducts: pendingProducts || 0,
    approvedProducts: approvedProducts || 0,
  };
}
