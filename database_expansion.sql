-- ==============================================================================
-- Zahra Leather Crafts — Database Expansion SQL
-- Features: 1. Reviews System | 2. Discount Codes | 3. Website Content Images
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)
-- ==============================================================================

-- 1. Ensure extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- SECTION 1: REVIEWS SYSTEM
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    image_url TEXT,
    show_image BOOLEAN DEFAULT true,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    display_order INTEGER DEFAULT 10,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS location TEXT;

-- Index for public display queries
CREATE INDEX IF NOT EXISTS idx_reviews_status_order ON public.reviews (status, display_order ASC, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Drop old policies if any
DROP POLICY IF EXISTS "Public can view approved reviews" ON public.reviews;
DROP POLICY IF EXISTS "Public can submit reviews" ON public.reviews;
DROP POLICY IF EXISTS "Admins have full access to reviews" ON public.reviews;

-- 1) Public users can ONLY view APPROVED reviews
CREATE POLICY "Public can view approved reviews"
ON public.reviews FOR SELECT
USING (status = 'approved');

-- 2) Public users can SUBMIT reviews (status must be 'pending')
CREATE POLICY "Public can submit reviews"
ON public.reviews FOR INSERT
WITH CHECK (status = 'pending');

-- 3) Authenticated admins have full control over all reviews
CREATE POLICY "Admins have full access to reviews"
ON public.reviews FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Permissions
GRANT SELECT, INSERT ON public.reviews TO anon;
GRANT ALL ON public.reviews TO authenticated;

-- Clean up any previously duplicated reviews sharing the same author & comment
DELETE FROM public.reviews a
USING public.reviews b
WHERE a.ctid > b.ctid
  AND a.customer_name = b.customer_name
  AND a.comment = b.comment;

-- Sample approved reviews to start with (only inserted when table is empty)
INSERT INTO public.reviews (customer_name, rating, comment, image_url, show_image, status, display_order)
SELECT v.customer_name, v.rating, v.comment, v.image_url, v.show_image, v.status, v.display_order
FROM (
  VALUES
  ('نادية الشريف — القاهرة', 5, 'الحقيبة الكروس تفاصيلها مبهرة بجد! ريحة الجلد الطبيعي والخياطة اليدوية متقنة جداً، والتغليف راقي كأنه هدية ملكية.', 'assets/images/product-classic-crossbody-01.jpg', true, 'approved', 1),
  ('طارق محمود — الإسكندرية', 5, 'اشتريت محفظة جلد طبيعي بحفر اسمي بالخط العربي، جودة عالمية وفخر للصناعة اليدوية المصرية. تسلم إيديكم يا أهل زهرة!', 'assets/images/product-classic-crossbody-02.jpg', true, 'approved', 2),
  ('Sarah Jenkins — Cairo', 5, 'Exceptional Egyptian leather craftsmanship. The mandala hand-painted detailing is unique and gets compliments everywhere I go.', 'assets/images/product-classic-crossbody-03.jpg', true, 'approved', 3)
) AS v(customer_name, rating, comment, image_url, show_image, status, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.reviews);


-- ==============================================================================
-- SECTION 2: DISCOUNT CODES SYSTEM
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.discount_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    discount_percent INTEGER NOT NULL CHECK (discount_percent >= 1 AND discount_percent <= 100),
    min_cart_value NUMERIC DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    valid_days INTEGER,
    valid_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.discount_codes ADD COLUMN IF NOT EXISTS max_uses INTEGER;
ALTER TABLE public.discount_codes ADD COLUMN IF NOT EXISTS used_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.discount_codes DROP CONSTRAINT IF EXISTS discount_codes_max_uses_check;
ALTER TABLE public.discount_codes ADD CONSTRAINT discount_codes_max_uses_check CHECK (max_uses IS NULL OR max_uses >= 1);

-- Index for code lookup
CREATE INDEX IF NOT EXISTS idx_discount_codes_code ON public.discount_codes (code);

-- Enable Row Level Security
ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active discount codes" ON public.discount_codes;
DROP POLICY IF EXISTS "Admins have full access to discount codes" ON public.discount_codes;

-- 1) Public can only view active, unexpired discount codes
CREATE POLICY "Public can view active discount codes"
ON public.discount_codes FOR SELECT
USING (
    is_active = true
    AND (valid_until IS NULL OR valid_until >= now())
    AND (max_uses IS NULL OR used_count < max_uses)
);

-- 2) Authenticated admins have full CRUD
CREATE POLICY "Admins have full access to discount codes"
ON public.discount_codes FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Permissions
GRANT SELECT ON public.discount_codes TO anon;
GRANT ALL ON public.discount_codes TO authenticated;

-- Initial starter discount codes
INSERT INTO public.discount_codes (code, discount_percent, min_cart_value, is_active, valid_days, valid_until)
VALUES
('WELCOME10', 10, 500, true, 30, now() + interval '30 days'),
('ZAHRA15', 15, 1200, true, 60, now() + interval '60 days')
ON CONFLICT (code) DO NOTHING;

-- Backend RPC function to validate discount securely
CREATE OR REPLACE FUNCTION public.validate_discount_code(p_code TEXT, p_subtotal NUMERIC)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_code RECORD;
    v_calc_amount NUMERIC;
BEGIN
    SELECT * INTO v_code
    FROM public.discount_codes
    WHERE upper(code) = upper(trim(p_code));

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'valid', false,
            'reason', 'invalid',
            'message', 'Invalid discount code. Please check and try again.',
            'message_ar', 'كود الخصم غير صحيح. يرجى التأكد وإعادة المحاولة.'
        );
    END IF;

    IF NOT v_code.is_active THEN
        RETURN jsonb_build_object(
            'valid', false,
            'reason', 'inactive',
            'message', 'This discount code is no longer available.',
            'message_ar', 'كود الخصم هذا لم يعد متاحاً.'
        );
    END IF;

    IF v_code.max_uses IS NOT NULL AND v_code.used_count >= v_code.max_uses THEN
        RETURN jsonb_build_object(
            'valid', false,
            'reason', 'usage_limit',
            'message', 'This discount code has reached its usage limit.',
            'message_ar', 'اكتمل عدد مرات استخدام كود الخصم المتاح.'
        );
    END IF;

    IF v_code.valid_until IS NOT NULL AND v_code.valid_until < now() THEN
        RETURN jsonb_build_object(
            'valid', false,
            'reason', 'expired',
            'message', 'This discount code has expired.',
            'message_ar', 'انتهت صلاحية كود الخصم هذا.'
        );
    END IF;

    IF v_code.min_cart_value IS NOT NULL AND v_code.min_cart_value > 0 AND p_subtotal < v_code.min_cart_value THEN
        RETURN jsonb_build_object(
            'valid', false,
            'reason', 'min_value',
            'min_cart_value', v_code.min_cart_value,
            'message', 'This discount code requires a minimum cart value of ' || v_code.min_cart_value || ' EGP.',
            'message_ar', 'يتطلب كود الخصم حداً أدنى للطلب بقيمة ' || v_code.min_cart_value || ' ج.م.'
        );
    END IF;

    v_calc_amount := round(p_subtotal * (v_code.discount_percent::numeric / 100.0));

    RETURN jsonb_build_object(
        'valid', true,
        'code', v_code.code,
        'discount_percent', v_code.discount_percent,
        'min_cart_value', v_code.min_cart_value,
        'max_uses', v_code.max_uses,
        'used_count', v_code.used_count,
        'discount_amount', v_calc_amount,
        'final_total', greatest(0, p_subtotal - v_calc_amount),
        'message', 'Discount applied successfully! (' || v_code.discount_percent || '% OFF)',
        'message_ar', 'تم تطبيق الخصم بنجاح! (خصم ' || v_code.discount_percent || '%)'
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.validate_discount_code(TEXT, NUMERIC) TO anon, authenticated;

-- Atomically count a successful checkout use and deactivate exhausted codes.
CREATE OR REPLACE FUNCTION public.redeem_discount_code(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_code RECORD;
BEGIN
    UPDATE public.discount_codes
    SET used_count = used_count + 1,
        is_active = CASE
            WHEN max_uses IS NOT NULL AND used_count + 1 >= max_uses THEN false
            ELSE is_active
        END
    WHERE upper(code) = upper(trim(p_code))
      AND is_active = true
      AND (valid_until IS NULL OR valid_until >= now())
      AND (max_uses IS NULL OR used_count < max_uses)
    RETURNING code, max_uses, used_count, is_active INTO v_code;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'redeemed', false,
            'message', 'This discount code is no longer available.',
            'message_ar', 'كود الخصم لم يعد متاحاً.'
        );
    END IF;

    RETURN jsonb_build_object(
        'redeemed', true,
        'code', v_code.code,
        'max_uses', v_code.max_uses,
        'used_count', v_code.used_count,
        'is_active', v_code.is_active
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.redeem_discount_code(TEXT) TO anon, authenticated;


-- ==============================================================================
-- SECTION 3: WEBSITE CONTENT & IMAGES MANAGEMENT
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.website_content (
    id TEXT PRIMARY KEY,
    section_name TEXT NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    default_url TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Seed with default general website image references
INSERT INTO public.website_content (id, section_name, description, image_url, default_url)
VALUES
('hero_bg', 'Homepage Hero Banner', 'Background banner image at the top of the homepage', 'assets/images/placeholder-hero.jpg', 'assets/images/placeholder-hero.jpg'),
('custom_banner', 'Personalization & Custom Section', 'Image in the custom orders and calligraphy highlight banner', 'assets/images/placeholder-custom-banner.jpg', 'assets/images/placeholder-custom-banner.jpg'),
('about_workshop', 'Homepage Brand Story / About Teaser', 'Artisan workshop and leather tools photo on the homepage', 'assets/images/placeholder-about-workshop.jpg', 'assets/images/placeholder-about-workshop.jpg'),
('about_page_story', 'About Page Workshop Story', 'Main workshop showcase photo on the About Us page', 'assets/images/placeholder-about-workshop.jpg', 'assets/images/placeholder-about-workshop.jpg'),
('cat_bags', 'Category: Bags', 'Bags card photo in the categories showcase', 'assets/images/placeholder-category-bags.jpg', 'assets/images/placeholder-category-bags.jpg'),
('cat_wallets', 'Category: Wallets', 'Wallets card photo in the categories showcase', 'assets/images/placeholder-category-wallets.jpg', 'assets/images/placeholder-category-wallets.jpg'),
('cat_passports', 'Category: Passports', 'Passport covers card photo in the categories showcase', 'assets/images/placeholder-category-passports.jpg', 'assets/images/placeholder-category-passports.jpg'),
('cat_belts', 'Category: Belts', 'Belts card photo in the categories showcase', 'assets/images/placeholder-category-belts.jpg', 'assets/images/placeholder-category-belts.jpg'),
('cat_mens', 'Category: Men''s Collection', 'Men''s collection card photo in the categories showcase', 'assets/images/placeholder-category-wallets.jpg', 'assets/images/placeholder-category-wallets.jpg'),
('cat_quran', 'Category: Quran Covers', 'Quran covers card photo in the categories showcase', 'assets/images/placeholder-category-quran.jpg', 'assets/images/placeholder-category-quran.jpg'),
('cat_custom', 'Category: Custom Orders', 'Custom orders card photo in the categories showcase', 'assets/images/placeholder-category-custom.jpg', 'assets/images/placeholder-category-custom.jpg')
ON CONFLICT (id) DO UPDATE SET
  section_name = EXCLUDED.section_name,
  description = EXCLUDED.description;

-- Enable Row Level Security
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view website content" ON public.website_content;
DROP POLICY IF EXISTS "Admins can update website content" ON public.website_content;

-- 1) Public can view website content images
CREATE POLICY "Public can view website content"
ON public.website_content FOR SELECT
USING (true);

-- 2) Authenticated admins can update/insert website content
CREATE POLICY "Admins can update website content"
ON public.website_content FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Permissions
GRANT SELECT ON public.website_content TO anon;
GRANT ALL ON public.website_content TO authenticated;


-- ==============================================================================
-- SECTION 4: STORAGE BUCKETS & POLICIES
-- ==============================================================================

-- Create buckets for review uploads and site images if not exists
INSERT INTO storage.buckets (id, name, public) VALUES
('product-images', 'product-images', true),
('review-images', 'review-images', true),
('site-images', 'site-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop old storage policies to prevent duplicates
DROP POLICY IF EXISTS "Public can view review images" ON storage.objects;
DROP POLICY IF EXISTS "Public can upload review images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can manage review images" ON storage.objects;
DROP POLICY IF EXISTS "Public can view site images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can manage site images" ON storage.objects;

-- 1) review-images policies
CREATE POLICY "Public can view review images"
ON storage.objects FOR SELECT
USING (bucket_id = 'review-images');

CREATE POLICY "Public can upload review images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'review-images');

CREATE POLICY "Admins can manage review images"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'review-images')
WITH CHECK (bucket_id = 'review-images');

-- 2) site-images policies
CREATE POLICY "Public can view site images"
ON storage.objects FOR SELECT
USING (bucket_id = 'site-images');

CREATE POLICY "Admins can manage site images"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'site-images')
WITH CHECK (bucket_id = 'site-images');

-- Ensure products table has show_discount_badge column as well
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS show_discount_badge BOOLEAN DEFAULT true;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_out_of_stock BOOLEAN DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS color_variants JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS responsive_images JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS cover_photos JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.products ALTER COLUMN material_en SET DEFAULT '100% Genuine Tanned Cowhide Leather';
ALTER TABLE public.products ALTER COLUMN material_ar SET DEFAULT 'جلد بقري مدبوغ طبيعي ١٠٠٪';

UPDATE public.products
SET material_en = '100% Genuine Tanned Cowhide Leather',
    material_ar = 'جلد بقري مدبوغ طبيعي ١٠٠٪'
WHERE COALESCE(material_ar, '') NOT IN (
  'جلد بقري مدبوغ طبيعي ١٠٠٪',
  'جلد بقري نباتي مصبوغ طبيعي ١٠٠٪',
  'جلد ماعز طبيعي ١٠٠٪',
  'جلد لباني نباتي مصبوغ طبيعي ١٠٠٪',
  'جلد بقري طبع تمساح طبيعي ١٠٠٪'
);


-- ==============================================================================
-- SECTION 5: DYNAMIC PRODUCT CATEGORIES MANAGEMENT
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    description_en TEXT DEFAULT '',
    description_ar TEXT DEFAULT '',
    image TEXT DEFAULT 'assets/images/placeholder-category-bags.jpg',
    sort_order INTEGER NOT NULL DEFAULT 10,
    is_visible BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS responsive_images JSONB NOT NULL DEFAULT '{}'::jsonb;

INSERT INTO public.categories (id, slug, name_en, name_ar, description_en, description_ar, image, sort_order)
VALUES
('bags', 'bags', 'Crossbody & Bags', 'حقائب وكروس', 'Artisanal shoulder bags, backpacks and totes tailored from full-grain leather.', 'حقائب كتف وظهر وتوت يدوية الصنع من أجود أنواع الجلود الطبيعية.', 'assets/images/placeholder-category-bags.jpg', 10),
('wallets', 'wallets', 'Wallets & Cardholders', 'محافظ وحوامل بطاقات', 'Sleek bifold wallets and slim minimalist cardholders with stamped initials.', 'محافظ ثنائية الطي وحوامل بطاقات رفيعة مع حفر الحروف والأسماء.', 'assets/images/placeholder-category-wallets.jpg', 20),
('passports', 'passports', 'Passport Holders', 'أغلفة جوازات السفر', 'Heritage travel covers with custom Arabic calligraphy and gold foil stamping.', 'أغلفة سفر تراثية راقية بتطريز وحفر الخط العربي والرقائق الذهبية.', 'assets/images/placeholder-category-passports.jpg', 30),
('belts', 'belts', 'Handcrafted Belts', 'أحزمة جلد طبيعي', 'Full-grain thick leather belts with solid brushed antique brass buckles.', 'أحزمة متينة من الجلد السميك الفاخر بإبزيم نحاسي كلاسيكي عتيق.', 'assets/images/placeholder-category-belts.jpg', 40),
('mens', 'mens', 'Men''s Collection', 'تشكيلة رجالي', 'Classic men''s leather wallets, belts, cardholders, and everyday essentials.', 'محافظ وأحزمة وإكسسوارات رجالية فاخرة من الجلد الطبيعي الخالص.', 'assets/images/placeholder-category-wallets.jpg', 50),
('quran', 'quran', 'Quran Covers', 'أغلفة المصحف الشريف', 'Hand-embossed genuine leather covers featuring intricate Islamic Arabesque motifs.', 'أغلفة جلدية فاخرة محفورة يدويًا بنقوش إسلامية وزخارف أرابيسك أصيلة.', 'assets/images/placeholder-category-quran.jpg', 60),
('custom', 'custom', 'Custom Orders', 'طلبات خاصة وتطريز', 'Bespoke handmade gifts, customized monograms, initials, and tailored dimensions.', 'هدايا يدوية مخصصة، حفر الأسماء والأحرف، ومقاسات خاصة حسب الطلب.', 'assets/images/placeholder-category-custom.jpg', 70)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;

CREATE POLICY "Public can view categories"
ON public.categories FOR SELECT
USING (true);

CREATE POLICY "Admins can manage categories"
ON public.categories FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

GRANT SELECT ON public.categories TO anon;
GRANT ALL ON public.categories TO authenticated;
