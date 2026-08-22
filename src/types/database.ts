/* ── Enums & Constants ── */

export type UserRole = "customer" | "buyer" | "seller" | "admin";

export type ShipmentStatus =
  | "Shipment Created"
  | "Parcel Received"
  | "Processing"
  | "In Transit"
  | "Arrived at Distribution Center"
  | "Out for Delivery"
  | "Delivered"
  | "Delivery Failed"
  | "Returned to Sender";

export const SHIPMENT_STATUSES: ShipmentStatus[] = [
  "Shipment Created",
  "Parcel Received",
  "Processing",
  "In Transit",
  "Arrived at Distribution Center",
  "Out for Delivery",
  "Delivered",
  "Delivery Failed",
  "Returned to Sender",
];

export type DeliveryType = "Standard" | "Express" | "Same Day";

export const DELIVERY_TYPES: DeliveryType[] = ["Standard", "Express", "Same Day"];

/* Legacy Category Definitions (Backward Compatibility) */
export const CATEGORIES = [
  "express-parcel",
  "standard-freight",
  "same-day",
  "international",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<string, string> = {
  "express-parcel": "Express Parcel",
  "standard-freight": "Standard Freight",
  "same-day": "Same Day Courier",
  international: "International Shipping",
  other: "Other Logistics",
};

export type ProductCondition = "new" | "used";
export type ProductStatus = "pending" | "approved" | "rejected" | "sold";

/* ── Profiles ── */

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  phone: string | null;
  bio: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

/* ── Shipments ── */

export interface Shipment {
  id: string;
  tracking_number: string;
  sender_name: string;
  sender_phone: string;
  sender_id?: string | null;
  receiver_name: string;
  receiver_phone: string;
  receiver_id?: string | null;
  pickup_address: string;
  delivery_address: string;
  parcel_description: string;
  parcel_weight: number;
  delivery_type: DeliveryType;
  status: ShipmentStatus;
  current_location: string;
  estimated_delivery_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShipmentUpdate {
  id: string;
  shipment_id: string;
  status: ShipmentStatus;
  location: string;
  notes: string | null;
  created_by?: string | null;
  created_at: string;
}

export interface ShipmentWithHistory extends Shipment {
  updates: ShipmentUpdate[];
}

export interface Notification {
  id: string;
  user_id: string;
  shipment_id: string | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

/* Legacy Interfaces (Backward Compatibility) */
export interface Product {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  price: number;
  category: Category;
  condition: ProductCondition;
  status: ProductStatus;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface ProductWithSeller extends Product {
  seller: Profile;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  product_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface MessageWithDetails extends Message {
  sender: Profile;
  product: Product;
}

export interface ProductFilters {
  search?: string;
  category?: Category;
  condition?: ProductCondition;
  status?: ProductStatus;
  sellerId?: string;
  page?: number;
  pageSize?: number;
}

/* ── Pagination & Filters ── */

export interface PaginatedResult<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ShipmentFilters {
  search?: string;
  status?: ShipmentStatus | "All";
  deliveryType?: DeliveryType | "All";
  page?: number;
  pageSize?: number;
}

/* ── Action Results ── */

export interface ActionResult {
  success: boolean;
  error?: string;
  message?: string;
}

export interface ActionResultWithData<T> extends ActionResult {
  data?: T;
}
