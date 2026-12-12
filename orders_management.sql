-- Zahra Leather Crafts: secure order capture and admin order management.
-- Run this migration in the Supabase SQL Editor before deploying the updated site.

CREATE SEQUENCE IF NOT EXISTS public.order_number_seq START WITH 1001;

CREATE TABLE IF NOT EXISTS public.orders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE DEFAULT ('ORD-' || nextval('public.order_number_seq')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_secondary_phone TEXT,
  customer_address TEXT NOT NULL,
  customer_city TEXT,
  customer_notes TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_code TEXT,
  discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 100),
  product_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  shipping_fee NUMERIC(12,2),
  admin_discount_code TEXT,
  admin_discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (admin_discount_percent BETWEEN 0 AND 100),
  admin_discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (admin_discount_amount >= 0),
  status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Accepted & In Progress', 'Ready for Shipment', 'Shipment Done', 'Cancelled')),
  internal_note TEXT NOT NULL DEFAULT '',
  customer_message_note TEXT NOT NULL DEFAULT '',
  is_custom_order BOOLEAN NOT NULL DEFAULT false,
  custom_price NUMERIC(12,2),
  custom_order_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  paid_amount NUMERIC(12,2),
  second_paid_amount NUMERIC(12,2),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT orders_shipping_fee_nonnegative CHECK (shipping_fee IS NULL OR shipping_fee >= 0),
  CONSTRAINT orders_custom_price_nonnegative CHECK (custom_price IS NULL OR custom_price >= 0),
  CONSTRAINT orders_paid_amount_nonnegative CHECK (paid_amount IS NULL OR paid_amount >= 0),
  CONSTRAINT orders_second_paid_amount_nonnegative CHECK (second_paid_amount IS NULL OR second_paid_amount >= 0),
  CONSTRAINT orders_items_is_array CHECK (jsonb_typeof(items) = 'array')
);

-- Additions for databases where an earlier version of this migration ran.
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 100);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS admin_discount_code TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS admin_discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (admin_discount_percent BETWEEN 0 AND 100);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS admin_discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (admin_discount_amount >= 0);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS customer_message_note TEXT NOT NULL DEFAULT '';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS is_custom_order BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS custom_price NUMERIC(12,2);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS custom_order_details JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_custom_price_nonnegative;
ALTER TABLE public.orders ADD CONSTRAINT orders_custom_price_nonnegative CHECK (custom_price IS NULL OR custom_price >= 0);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(12,2);
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_paid_amount_nonnegative;
ALTER TABLE public.orders ADD CONSTRAINT orders_paid_amount_nonnegative CHECK (paid_amount IS NULL OR paid_amount >= 0);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS second_paid_amount NUMERIC(12,2);
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_second_paid_amount_nonnegative;
ALTER TABLE public.orders ADD CONSTRAINT orders_second_paid_amount_nonnegative CHECK (second_paid_amount IS NULL OR second_paid_amount >= 0);
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
UPDATE public.orders SET status = 'Ready for Shipment' WHERE status = 'Being Shipped';
UPDATE public.orders SET status = 'Shipment Done' WHERE status = 'Done';
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check CHECK (status IN ('Pending', 'Accepted & In Progress', 'Ready for Shipment', 'Shipment Done', 'Cancelled'));

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON public.orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders (order_number);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage orders" ON public.orders;
CREATE POLICY "Admins can manage orders"
  ON public.orders FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

REVOKE ALL ON public.orders FROM anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.orders_id_seq TO authenticated;

-- Public checkout can only create an order through this RPC. It never accepts
-- client-supplied prices or totals; all prices and discount calculations come
-- from the database within the same transaction as order creation.
CREATE OR REPLACE FUNCTION public.create_customer_order(p_order JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_item JSONB;
  v_product RECORD;
  v_items JSONB := '[]'::jsonb;
  v_subtotal NUMERIC(12,2) := 0;
  v_discount NUMERIC(12,2) := 0;
  v_discount_percent NUMERIC(5,2) := 0;
  v_discount_code TEXT;
  v_discount_row RECORD;
  v_qty INTEGER;
  v_order_id BIGINT;
  v_order_number TEXT;
  v_name TEXT;
  v_phone TEXT;
  v_address TEXT;
BEGIN
  v_name := NULLIF(trim(p_order->>'customer_name'), '');
  v_phone := NULLIF(trim(p_order->>'customer_phone'), '');
  v_address := NULLIF(trim(p_order->>'customer_address'), '');
  IF v_name IS NULL OR v_phone IS NULL OR v_address IS NULL THEN
    RAISE EXCEPTION 'Name, phone, and address are required.' USING ERRCODE = '22023';
  END IF;
  IF jsonb_typeof(p_order->'items') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'The order items are invalid.' USING ERRCODE = '22023';
  END IF;
  IF jsonb_array_length(p_order->'items') = 0 THEN
    RAISE EXCEPTION 'The order must contain at least one item.' USING ERRCODE = '22023';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_order->'items') LOOP
    IF COALESCE(v_item->>'qty', '') !~ '^[1-9][0-9]{0,2}$' THEN
      RAISE EXCEPTION 'Invalid item quantity.' USING ERRCODE = '22023';
    END IF;
    v_qty := (v_item->>'qty')::INTEGER;
    SELECT id::text AS id, name_en, name_ar, price, image
      INTO v_product FROM public.products
      WHERE id::text = (v_item->>'id')
        AND COALESCE(is_visible, true) = true
        AND COALESCE(is_out_of_stock, false) = false;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'A product is unavailable. Please refresh your cart.' USING ERRCODE = '22023';
    END IF;
    v_subtotal := v_subtotal + (v_product.price::NUMERIC * v_qty);
    v_items := v_items || jsonb_build_array(jsonb_build_object(
      'id', v_product.id,
      'name_en', v_product.name_en,
      'name_ar', v_product.name_ar,
      'image', v_product.image,
      'unit_price', v_product.price,
      'qty', v_qty,
      'custom_note', COALESCE(v_item->>'custom_note', ''),
      'custom_images', CASE
        WHEN jsonb_typeof(v_item->'custom_images') = 'array' THEN v_item->'custom_images'
        ELSE '[]'::jsonb
      END,
      'variant', COALESCE(v_item->>'variant', '')
    ));
  END LOOP;

  v_discount_code := NULLIF(upper(trim(p_order->>'discount_code')), '');
  IF v_discount_code IS NOT NULL THEN
    SELECT * INTO v_discount_row FROM public.discount_codes
      WHERE upper(code) = v_discount_code
      FOR UPDATE;
    IF NOT FOUND OR NOT v_discount_row.is_active
      OR (v_discount_row.valid_until IS NOT NULL AND v_discount_row.valid_until < now())
      OR (v_discount_row.max_uses IS NOT NULL AND v_discount_row.used_count >= v_discount_row.max_uses)
      OR (COALESCE(v_discount_row.min_cart_value, 0) > v_subtotal) THEN
      RAISE EXCEPTION 'The discount code is no longer valid. Please remove it and retry.' USING ERRCODE = '22023';
    END IF;
    v_discount := round(v_subtotal * v_discount_row.discount_percent / 100.0);
    v_discount_percent := v_discount_row.discount_percent;
    UPDATE public.discount_codes
      SET used_count = used_count + 1,
          is_active = CASE WHEN max_uses IS NOT NULL AND used_count + 1 >= max_uses THEN false ELSE is_active END
      WHERE id = v_discount_row.id;
    v_discount_code := v_discount_row.code;
  END IF;

  INSERT INTO public.orders (
    customer_name, customer_phone, customer_secondary_phone, customer_address,
    customer_city, customer_notes, items, subtotal, discount_amount,
    discount_code, discount_percent, product_total, status
  ) VALUES (
    v_name, v_phone, NULLIF(trim(p_order->>'customer_secondary_phone'), ''), v_address,
    NULLIF(trim(p_order->>'customer_city'), ''), NULLIF(trim(p_order->>'customer_notes'), ''),
    v_items, v_subtotal, v_discount, v_discount_code, v_discount_percent,
    greatest(0, v_subtotal - v_discount), 'Pending'
  ) RETURNING id, order_number INTO v_order_id, v_order_number;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount_amount', v_discount,
    'product_total', greatest(0, v_subtotal - v_discount)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_customer_order(JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_customer_order(JSONB) TO anon, authenticated;

-- Storage bucket for customer-uploaded reference photos on customized orders.
INSERT INTO storage.buckets (id, name, public)
VALUES ('custom-order-images', 'custom-order-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public can view custom order images" ON storage.objects;
DROP POLICY IF EXISTS "Public can upload custom order images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can manage custom order images" ON storage.objects;

CREATE POLICY "Public can view custom order images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'custom-order-images');

CREATE POLICY "Public can upload custom order images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'custom-order-images');

CREATE POLICY "Admins can manage custom order images"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'custom-order-images')
  WITH CHECK (bucket_id = 'custom-order-images');

-- Public custom order submission RPC. Captures custom product specs and
-- uploaded photo URLs with no initial price until the admin sets price and shipping.
CREATE OR REPLACE FUNCTION public.create_custom_order(p_order JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_name TEXT;
  v_phone TEXT;
  v_secondary_phone TEXT;
  v_city TEXT;
  v_address TEXT;
  v_description TEXT;
  v_color TEXT;
  v_dimensions TEXT;
  v_notes TEXT;
  v_images JSONB := '[]'::jsonb;
  v_img TEXT;
  v_first_image TEXT;
  v_details JSONB;
  v_items JSONB;
  v_order_id BIGINT;
  v_order_number TEXT;
BEGIN
  v_name := NULLIF(trim(p_order->>'customer_name'), '');
  v_phone := NULLIF(trim(p_order->>'customer_phone'), '');
  v_secondary_phone := NULLIF(trim(p_order->>'customer_secondary_phone'), '');
  v_city := NULLIF(trim(p_order->>'customer_city'), '');
  v_address := NULLIF(trim(p_order->>'customer_address'), '');
  v_description := NULLIF(trim(p_order->>'description'), '');
  v_color := NULLIF(trim(p_order->>'color'), '');
  v_dimensions := NULLIF(trim(p_order->>'dimensions'), '');
  v_notes := NULLIF(trim(p_order->>'notes'), '');

  IF v_name IS NULL OR v_phone IS NULL OR v_address IS NULL THEN
    RAISE EXCEPTION 'Name, phone, and delivery location are required.' USING ERRCODE = '22023';
  END IF;
  IF v_description IS NULL OR v_color IS NULL OR v_dimensions IS NULL THEN
    RAISE EXCEPTION 'Product description, color, and dimensions are required.' USING ERRCODE = '22023';
  END IF;
  IF jsonb_typeof(p_order->'images') IS DISTINCT FROM 'array' OR jsonb_array_length(p_order->'images') = 0 THEN
    RAISE EXCEPTION 'At least one reference photo is required.' USING ERRCODE = '22023';
  END IF;
  IF jsonb_array_length(p_order->'images') > 10 THEN
    RAISE EXCEPTION 'Maximum 10 reference photos are allowed per custom order.' USING ERRCODE = '22023';
  END IF;

  FOR v_img IN SELECT jsonb_array_elements_text(p_order->'images') LOOP
    v_img := NULLIF(trim(v_img), '');
    IF v_img IS NOT NULL THEN
      v_images := v_images || jsonb_build_array(v_img);
    END IF;
  END LOOP;

  IF jsonb_array_length(v_images) = 0 THEN
    RAISE EXCEPTION 'At least one valid reference photo URL is required.' USING ERRCODE = '22023';
  END IF;

  v_first_image := v_images->>0;
  v_details := jsonb_build_object(
    'description', v_description,
    'color', v_color,
    'dimensions', v_dimensions,
    'notes', COALESCE(v_notes, ''),
    'images', v_images
  );
  v_items := jsonb_build_array(jsonb_build_object(
    'id', 'custom-order',
    'name_en', 'Customized Order',
    'name_ar', 'طلب مخصص',
    'image', v_first_image,
    'unit_price', 0,
    'qty', 1,
    'variant', v_color || ' • ' || v_dimensions,
    'custom_note', v_description
  ));

  INSERT INTO public.orders (
    customer_name, customer_phone, customer_secondary_phone, customer_city, customer_address,
    customer_notes, items, subtotal, discount_amount, discount_percent,
    product_total, shipping_fee, status, is_custom_order, custom_price, custom_order_details
  ) VALUES (
    v_name, v_phone, v_secondary_phone, v_city, v_address,
    v_notes, v_items, 0, 0, 0,
    0, NULL, 'Pending', true, NULL, v_details
  ) RETURNING id, order_number INTO v_order_id, v_order_number;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_custom_order(JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_custom_order(JSONB) TO anon, authenticated;

