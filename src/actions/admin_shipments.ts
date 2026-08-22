"use server";

import { createClient } from "@/lib/supabase/server";
import { generateTrackingNumber } from "@/lib/utils";
import type {
  Shipment,
  ShipmentStatus,
  DeliveryType,
  Profile,
  ActionResult,
  ActionResultWithData,
} from "@/types/database";



export interface CreateShipmentInput {
  sender_name: string;
  sender_phone: string;
  sender_id?: string;
  receiver_name: string;
  receiver_phone: string;
  receiver_id?: string;
  pickup_address: string;
  delivery_address: string;
  parcel_description: string;
  parcel_weight: number;
  delivery_type: DeliveryType;
  estimated_delivery_date?: string;
}

/**
 * Create a new shipment (Admin Action)
 */
export async function createShipment(
  input: CreateShipmentInput
): Promise<ActionResultWithData<Shipment>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const trackingNumber = generateTrackingNumber();

  // Insert main shipment record
  const { data: shipment, error: shipmentError } = await supabase
    .from("shipments")
    .insert({
      tracking_number: trackingNumber,
      sender_name: input.sender_name,
      sender_phone: input.sender_phone,
      sender_id: input.sender_id || null,
      receiver_name: input.receiver_name,
      receiver_phone: input.receiver_phone,
      receiver_id: input.receiver_id || null,
      pickup_address: input.pickup_address,
      delivery_address: input.delivery_address,
      parcel_description: input.parcel_description,
      parcel_weight: Number(input.parcel_weight) || 1.0,
      delivery_type: input.delivery_type || "Standard",
      status: "Shipment Created",
      current_location: input.pickup_address || "Origin Sorting Facility",
      estimated_delivery_date: input.estimated_delivery_date || null,
    })
    .select()
    .single();

  if (shipmentError || !shipment) {
    return { success: false, error: shipmentError?.message || "Failed to create shipment." };
  }

  // Create initial shipment update entry in history log
  await supabase.from("shipment_updates").insert({
    shipment_id: shipment.id,
    status: "Shipment Created",
    location: input.pickup_address || "Origin Sorting Facility",
    notes: "Shipment order created and tracking number generated.",
    created_by: user.id,
  });

  // Create notification for receiver/sender if user IDs provided
  const notifyUsers = [input.sender_id, input.receiver_id].filter(Boolean) as string[];
  for (const userId of notifyUsers) {
    await supabase.from("notifications").insert({
      user_id: userId,
      shipment_id: shipment.id,
      title: "New Shipment Registered",
      message: `Shipment ${shipment.tracking_number} has been created and registered for delivery.`,
    });
  }

  return {
    success: true,
    message: `Shipment created successfully! Tracking Number: ${trackingNumber}`,
    data: shipment,
  };
}

export interface UpdateShipmentStatusInput {
  shipment_id: string;
  status: ShipmentStatus;
  location: string;
  notes?: string;
}

/**
 * Update shipment status and location (Admin Action)
 */
export async function updateShipmentStatus(
  input: UpdateShipmentStatusInput
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Not authenticated" };

  // Fetch current shipment
  const { data: shipment, error: fetchError } = await supabase
    .from("shipments")
    .select("*")
    .eq("id", input.shipment_id)
    .single();

  if (fetchError || !shipment) {
    return { success: false, error: "Shipment not found." };
  }

  // Update shipment
  const { error: updateError } = await supabase
    .from("shipments")
    .update({
      status: input.status,
      current_location: input.location,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.shipment_id);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  // Log status change in shipment_updates history
  await supabase.from("shipment_updates").insert({
    shipment_id: input.shipment_id,
    status: input.status,
    location: input.location,
    notes: input.notes || `Status updated to ${input.status}`,
    created_by: user.id,
  });

  // Notify customer
  const notifyUsers = [shipment.sender_id, shipment.receiver_id].filter(Boolean) as string[];
  for (const uId of notifyUsers) {
    await supabase.from("notifications").insert({
      user_id: uId,
      shipment_id: shipment.id,
      title: `Shipment ${input.status}`,
      message: `Your package (${shipment.tracking_number}) status is now: ${input.status} at ${input.location}.`,
    });
  }

  return { success: true, message: `Status updated to "${input.status}".` };
}

/**
 * Quick action to mark shipment as Delivered (Admin Action)
 */
export async function markShipmentAsDelivered(
  shipmentId: string,
  notes?: string
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: shipment } = await supabase
    .from("shipments")
    .select("delivery_address")
    .eq("id", shipmentId)
    .single();

  const location = shipment?.delivery_address || "Destination Address";
  return updateShipmentStatus({
    shipment_id: shipmentId,
    status: "Delivered",
    location: location,
    notes: notes || "Parcel handed over to recipient and marked as Delivered.",
  });
}

/**
 * Get all shipments with search and status filtering (Admin Action)
 */
export async function getAdminShipments(
  searchQuery?: string,
  statusFilter?: string
): Promise<ActionResultWithData<Shipment[]>> {
  const supabase = await createClient();

  let query = supabase
    .from("shipments")
    .select("*")
    .order("created_at", { ascending: false });

  if (statusFilter && statusFilter !== "All") {
    query = query.eq("status", statusFilter);
  }

  if (searchQuery && searchQuery.trim()) {
    const q = `%${searchQuery.trim()}%`;
    query = query.or(
      `tracking_number.ilike.${q},sender_name.ilike.${q},receiver_name.ilike.${q},pickup_address.ilike.${q},delivery_address.ilike.${q}`
    );
  }

  const { data, error } = await query;

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: data || [] };
}

/**
 * Get all customer profiles for Admin view
 */
export async function getAdminCustomers(): Promise<ActionResultWithData<Profile[]>> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return { success: false, error: error.message };
  return { success: true, data: data || [] };
}
