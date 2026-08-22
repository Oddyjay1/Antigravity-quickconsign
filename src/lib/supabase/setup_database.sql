-- =========================================
-- QuickConsign — Complete Database Setup
-- Copy and run this ENTIRE script in your
-- Supabase SQL Editor (supabase.com → SQL Editor)
-- =========================================

-- ── 0. Enable Required Extensions ──
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 1. Profiles Table ──
-- Auto-populated when a user signs up via the trigger below
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  phone TEXT,
  bio TEXT,
  role TEXT NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure role constraint allows all app roles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_role_check'
  ) THEN
    ALTER TABLE public.profiles DROP CONSTRAINT profiles_role_check;
  END IF;

  ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check
    CHECK (role IN ('customer', 'buyer', 'seller', 'admin'));
END $$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can manage profiles" ON public.profiles;
CREATE POLICY "Admins can manage profiles"
  ON public.profiles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ── 2. Shipments Table ──
CREATE TABLE IF NOT EXISTS public.shipments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  tracking_number TEXT NOT NULL UNIQUE,
  sender_name TEXT NOT NULL,
  sender_phone TEXT NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  receiver_name TEXT NOT NULL,
  receiver_phone TEXT NOT NULL,
  receiver_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  pickup_address TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  parcel_description TEXT NOT NULL DEFAULT '',
  parcel_weight NUMERIC(10, 2) NOT NULL DEFAULT 1.0 CHECK (parcel_weight > 0),
  delivery_type TEXT NOT NULL DEFAULT 'Standard' CHECK (delivery_type IN ('Standard', 'Express', 'Same Day')),
  status TEXT NOT NULL DEFAULT 'Shipment Created' CHECK (status IN (
    'Shipment Created',
    'Parcel Received',
    'Processing',
    'In Transit',
    'Arrived at Distribution Center',
    'Out for Delivery',
    'Delivered',
    'Delivery Failed',
    'Returned to Sender'
  )),
  current_location TEXT NOT NULL DEFAULT 'Origin Sorting Facility',
  estimated_delivery_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;

-- Public can view any shipment (needed for tracking page)
DROP POLICY IF EXISTS "Anyone can search and track shipment by tracking number" ON public.shipments;
CREATE POLICY "Anyone can search and track shipment by tracking number"
  ON public.shipments FOR SELECT
  USING (true);

-- Admins have full CRUD over shipments
DROP POLICY IF EXISTS "Admins have full access to shipments" ON public.shipments;
CREATE POLICY "Admins have full access to shipments"
  ON public.shipments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ── 3. Shipment Updates / Tracking History ──
CREATE TABLE IF NOT EXISTS public.shipment_updates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL,
  location TEXT NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.shipment_updates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view shipment tracking history" ON public.shipment_updates;
CREATE POLICY "Anyone can view shipment tracking history"
  ON public.shipment_updates FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can insert shipment updates" ON public.shipment_updates;
CREATE POLICY "Admins can insert shipment updates"
  ON public.shipment_updates FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
    OR auth.role() = 'authenticated'
  );

-- ── 4. Notifications Table ──
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their notifications" ON public.notifications;
CREATE POLICY "Users can view their notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their notifications" ON public.notifications;
CREATE POLICY "Users can update their notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can insert notifications" ON public.notifications;
CREATE POLICY "Admins can insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

-- ── 5. Products Table (Legacy Marketplace) ──
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  seller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  category TEXT NOT NULL DEFAULT 'other',
  condition TEXT NOT NULL DEFAULT 'used' CHECK (condition IN ('new', 'used')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'sold')),
  images TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Approved products are viewable by everyone" ON public.products;
CREATE POLICY "Approved products are viewable by everyone"
  ON public.products FOR SELECT
  USING (
    status = 'approved'
    OR seller_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Sellers can insert products" ON public.products;
CREATE POLICY "Sellers can insert products"
  ON public.products FOR INSERT
  WITH CHECK (
    auth.uid() = seller_id
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('seller', 'admin')
    )
  );

DROP POLICY IF EXISTS "Sellers can update their own products" ON public.products;
CREATE POLICY "Sellers can update their own products"
  ON public.products FOR UPDATE
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "Sellers can delete own products or admins any" ON public.products;
CREATE POLICY "Sellers can delete own products or admins any"
  ON public.products FOR DELETE
  USING (
    auth.uid() = seller_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ── 6. Messages Table (Legacy Marketplace) ──
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own messages" ON public.messages;
CREATE POLICY "Users can view their own messages"
  ON public.messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

DROP POLICY IF EXISTS "Authenticated users can send messages" ON public.messages;
CREATE POLICY "Authenticated users can send messages"
  ON public.messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

DROP POLICY IF EXISTS "Receivers can update messages" ON public.messages;
CREATE POLICY "Receivers can update messages"
  ON public.messages FOR UPDATE
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

-- ── 7. Triggers: Auto-update `updated_at` ──
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS shipments_updated_at ON public.shipments;
CREATE TRIGGER shipments_updated_at
  BEFORE UPDATE ON public.shipments
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS products_updated_at ON public.products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ── 8. Trigger: Auto-create profile on user signup ──
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer'),
    COALESCE(NEW.raw_user_meta_data->>'phone', NULL)
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ── 9. Storage Bucket for Product Images ──
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT DO NOTHING;

DROP POLICY IF EXISTS "Users can upload product images" ON storage.objects;
CREATE POLICY "Users can upload product images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Anyone can view product images" ON storage.objects;
CREATE POLICY "Anyone can view product images"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;
CREATE POLICY "Users can delete their own images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ── 10. Seed Sample Shipments (for testing) ──
INSERT INTO public.shipments (
  tracking_number, sender_name, sender_phone, receiver_name, receiver_phone,
  pickup_address, delivery_address, parcel_description, parcel_weight,
  delivery_type, status, current_location, estimated_delivery_date
) VALUES
(
  'QC-84920194', 'Alexander Wright', '+1 (555) 234-5678', 'Sophia Martinez', '+1 (555) 987-6543',
  '742 Evergreen Terrace, Springfield, IL', '100 Wilshire Blvd, Suite 400, Los Angeles, CA',
  'High-precision electronic components & accessories', 3.5,
  'Express', 'In Transit', 'Chicago Central Sorting Hub', NOW() + INTERVAL '2 days'
),
(
  'QC-71029482', 'Global Tech Ltd', '+1 (555) 345-6789', 'Marcus Vance', '+1 (555) 876-5432',
  '120 Innovation Way, Austin, TX', '45 Market Street, San Francisco, CA',
  'Document dossier and branded merchandise', 1.2,
  'Standard', 'Out for Delivery', 'San Francisco Local Depot', NOW() + INTERVAL '4 hours'
),
(
  'QC-39481029', 'Elena Rostova', '+1 (555) 456-7890', 'David Miller', '+1 (555) 765-4321',
  '500 5th Avenue, New York, NY', '200 E Randolph St, Chicago, IL',
  'Fragile glass cookware set', 5.8,
  'Same Day', 'Delivered', 'Recipient Front Desk (Signed)', NOW() - INTERVAL '1 day'
)
ON CONFLICT (tracking_number) DO NOTHING;

-- Seed tracking history for sample shipments
INSERT INTO public.shipment_updates (shipment_id, status, location, notes)
SELECT id, 'Shipment Created', pickup_address, 'Shipment order created and shipping label generated.'
FROM public.shipments
WHERE tracking_number IN ('QC-84920194', 'QC-71029482', 'QC-39481029')
ON CONFLICT DO NOTHING;

INSERT INTO public.shipment_updates (shipment_id, status, location, notes)
SELECT id, 'In Transit', current_location, 'Parcel loaded on transit vehicle heading to destination facility.'
FROM public.shipments WHERE status = 'In Transit' AND tracking_number = 'QC-84920194'
ON CONFLICT DO NOTHING;

INSERT INTO public.shipment_updates (shipment_id, status, location, notes)
SELECT id, 'Out for Delivery', current_location, 'Package out for final-mile delivery to recipient address.'
FROM public.shipments WHERE status = 'Out for Delivery' AND tracking_number = 'QC-71029482'
ON CONFLICT DO NOTHING;

INSERT INTO public.shipment_updates (shipment_id, status, location, notes)
SELECT id, 'Delivered', delivery_address, 'Package successfully handed over to recipient.'
FROM public.shipments WHERE status = 'Delivered' AND tracking_number = 'QC-39481029'
ON CONFLICT DO NOTHING;

-- =========================================
-- ✅ Setup Complete!
-- Your QuickConsign database is ready.
-- 
-- Tables created:
--   • profiles (auto-created on signup)
--   • shipments
--   • shipment_updates (tracking history)
--   • notifications
--   • products (marketplace)
--   • messages (marketplace)
--
-- Next steps:
--   1. Register a user at /register
--   2. Go to Supabase Dashboard → Authentication → Users
--   3. Manually set their role to 'admin' in the profiles table
--   4. That user can now access /admin to create shipments
-- =========================================
