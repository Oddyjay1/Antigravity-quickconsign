"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  Shipment,
  ShipmentWithHistory,
  Notification,
  ActionResult,
  ActionResultWithData,
} from "@/types/database";

/**
 * Public search for a shipment by tracking number
 */
export async function getShipmentByTrackingNumber(
  trackingNumber: string
): Promise<ActionResultWithData<ShipmentWithHistory>> {
  if (!trackingNumber || !trackingNumber.trim()) {
    return { success: false, error: "Please enter a valid tracking number." };
  }

  const supabase = await createClient();
  const cleanNumber = trackingNumber.trim().toUpperCase();

  const { data: shipment, error: shipmentError } = await supabase
    .from("shipments")
    .select("*")
    .eq("tracking_number", cleanNumber)
    .single();

  if (shipmentError || !shipment) {
    return {
      success: false,
      error: `No shipment found matching tracking number "${cleanNumber}". Please check the number and try again.`,
    };
  }

  const { data: updates, error: updatesError } = await supabase
    .from("shipment_updates")
    .select("*")
    .eq("shipment_id", shipment.id)
    .order("created_at", { ascending: false });

  if (updatesError) {
    console.error("Error fetching shipment updates:", updatesError);
  }

  return {
    success: true,
    data: {
      ...shipment,
      updates: updates || [],
    },
  };
}

/**
 * Get shipments for currently authenticated customer
 */
export async function getCustomerShipments(): Promise<ActionResultWithData<Shipment[]>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "User is not authenticated." };
  }

  // Get profile to match phone if available
  const { data: profile } = await supabase
    .from("profiles")
    .select("phone")
    .eq("id", user.id)
    .single();

  let query = supabase
    .from("shipments")
    .select("*")
    .order("created_at", { ascending: false });

  if (profile?.phone) {
    query = query.or(
      `sender_id.eq.${user.id},receiver_id.eq.${user.id},sender_phone.eq.${profile.phone},receiver_phone.eq.${profile.phone}`
    );
  } else {
    query = query.or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);
  }

  const { data, error } = await query;

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: data || [] };
}

/**
 * Fetch customer notifications
 */
export async function getCustomerNotifications(): Promise<ActionResultWithData<Notification[]>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Not authenticated" };

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { success: false, error: error.message };
  return { success: true, data: data || [] };
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

/**
 * Update customer profile details
 */
export async function updateCustomerProfile(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Not authenticated" };

  const fullName = (formData.get("full_name") as string)?.trim();
  const phone = (formData.get("phone") as string)?.trim();
  const bio = (formData.get("bio") as string)?.trim();

  if (!fullName) return { success: false, error: "Full name is required." };

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      phone: phone || null,
      bio: bio || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) return { success: false, error: error.message };
  return { success: true, message: "Profile updated successfully!" };
}
