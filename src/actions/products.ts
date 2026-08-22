"use server";

import { createClient } from "@/lib/supabase/server";
import { generateFileName } from "@/lib/utils";
import type {
  ActionResult,
  Product,
  ProductWithSeller,
  PaginatedResult,
  ProductFilters,
  Profile,
} from "@/types/database";

const PAGE_SIZE = 12;

export async function createProduct(formData: FormData): Promise<ActionResult & { productId?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category = formData.get("category") as string;
  const condition = formData.get("condition") as string;

  if (!title || !description || isNaN(price) || !category || !condition) {
    return { success: false, error: "All fields are required" };
  }

  if (price < 0) {
    return { success: false, error: "Price must be a positive number" };
  }

  // Upload images
  const imageFiles = formData.getAll("images") as File[];
  const imagePaths: string[] = [];

  for (const file of imageFiles) {
    if (file.size === 0) continue;
    const fileName = `${user.id}/${generateFileName(file.name)}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, file);

    if (uploadError) {
      console.error("Upload error:", uploadError);
      continue;
    }
    imagePaths.push(fileName);
  }

  const { data, error } = await supabase
    .from("products")
    .insert({
      seller_id: user.id,
      title,
      description,
      price,
      category,
      condition,
      images: imagePaths,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, message: "Product listed! It will be reviewed shortly.", productId: data.id };
}

export async function updateProduct(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const productId = formData.get("product_id") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category = formData.get("category") as string;
  const condition = formData.get("condition") as string;
  const existingImages = JSON.parse(
    (formData.get("existing_images") as string) || "[]"
  ) as string[];

  // Upload new images
  const newImageFiles = formData.getAll("new_images") as File[];
  const newImagePaths: string[] = [];

  for (const file of newImageFiles) {
    if (file.size === 0) continue;
    const fileName = `${user.id}/${generateFileName(file.name)}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, file);

    if (!uploadError) {
      newImagePaths.push(fileName);
    }
  }

  const allImages = [...existingImages, ...newImagePaths];

  const { error } = await supabase
    .from("products")
    .update({
      title,
      description,
      price,
      category,
      condition,
      images: allImages,
      status: "pending", // Reset to pending on edit
    })
    .eq("id", productId)
    .eq("seller_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, message: "Product updated!" };
}

export async function deleteProduct(productId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("seller_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, message: "Product deleted" };
}

export async function getProducts(
  filters: ProductFilters = {}
): Promise<PaginatedResult<ProductWithSeller>> {
  const supabase = await createClient();
  const page = filters.page || 1;
  const pageSize = filters.pageSize || PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("products")
    .select("*, seller:profiles!seller_id(*)", { count: "exact" })
    .eq("status", filters.status || "approved")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.search) {
    query = query.ilike("title", `%${filters.search}%`);
  }

  if (filters.category) {
    query = query.eq("category", filters.category);
  }

  if (filters.condition) {
    query = query.eq("condition", filters.condition);
  }

  if (filters.sellerId) {
    query = query.eq("seller_id", filters.sellerId);
  }

  const { data, count, error } = await query;

  if (error) {
    console.error("Error fetching products:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  const products = (data || []).map((item) => ({
    ...item,
    seller: item.seller as unknown as Profile,
  })) as ProductWithSeller[];

  return {
    data: products,
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getProductById(
  id: string
): Promise<ProductWithSeller | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("*, seller:profiles!seller_id(*)")
    .eq("id", id)
    .single();

  if (error || !data) return null;

  return {
    ...data,
    seller: data.seller as unknown as Profile,
  } as ProductWithSeller;
}

export async function getSellerProducts(
  sellerId: string
): Promise<Product[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("seller_id", sellerId)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data || []) as Product[];
}

export async function getMyProducts(): Promise<Product[]> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data || []) as Product[];
}

export async function getFeaturedProducts(): Promise<ProductWithSeller[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("*, seller:profiles!seller_id(*)")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(8);

  if (error) return [];

  return (data || []).map((item) => ({
    ...item,
    seller: item.seller as unknown as Profile,
  })) as ProductWithSeller[];
}
