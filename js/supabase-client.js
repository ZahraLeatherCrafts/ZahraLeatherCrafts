/**
 * Zahra Leather Crafts — Live Supabase Products Bridge
 * Keeps public website in sync with live Supabase database.
 */

(function () {
  const SUPABASE_URL = 'https://qzyszxyzgxruhjwexrnn.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_eUdZyIx7UjRg0cBDa3e7Qw_GQUW-cwH';

  let client = null;
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    window.zahraSupabaseClient = client;
  }

  function normalizeProduct(p) {
    const hasDiscount = p.old_price && Number(p.old_price) > Number(p.price);
    const oldPriceVal = hasDiscount ? Number(p.old_price) : null;
    const showDiscountBadge = p.show_discount_badge !== false && p.showDiscountBadge !== false;

    return {
      ...p,
      isCustomizable: p.is_customizable !== undefined ? p.is_customizable : true,
      isFeatured: p.is_featured !== undefined ? p.is_featured : false,
      isOutOfStock: p.is_out_of_stock === true || p.isOutOfStock === true,
      is_out_of_stock: p.is_out_of_stock === true || p.isOutOfStock === true,
      colorVariants: p.color_variants && typeof p.color_variants === 'object' ? p.color_variants : (p.colorVariants || {}),
      color_variants: p.color_variants && typeof p.color_variants === 'object' ? p.color_variants : (p.colorVariants || {}),
      isVisible: p.is_visible !== false,
      is_visible: p.is_visible !== false,
      additionalCategories: Array.isArray(p.additional_categories) ? p.additional_categories : (p.additionalCategories || []),
      oldPrice: oldPriceVal,
      old_price: oldPriceVal,
      price: Number(p.price) || 0,
      showDiscountBadge: showDiscountBadge,
      show_discount_badge: showDiscountBadge,
    };
  }

  async function syncProductsFromSupabase() {
    if (!client) {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      } else {
        return;
      }
    }

    try {
      const { data, error } = await client
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.warn('[Zahra] Could not load live products from Supabase:', error.message);
        return;
      }

      if (data && data.length > 0) {
        const liveProducts = data.map(normalizeProduct);

        // Update global PRODUCTS
        window.PRODUCTS = PRODUCTS = liveProducts;

        // Dispatch custom event for all pages to re-render
        window.dispatchEvent(new CustomEvent('zahra:productsloaded', { detail: liveProducts }));
      }
    } catch (err) {
      console.warn('[Zahra] Live sync error:', err);
    }
  }

  async function syncWebsiteContentFromSupabase() {
    if (!client) {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        window.zahraSupabaseClient = client;
      } else {
        return;
      }
    }

    try {
      const { data, error } = await client
        .from('website_content')
        .select('*');

      if (error || !data || data.length === 0) return;

      const isAboutPage = window.location.pathname.toLowerCase().includes('about');

      data.forEach(item => {
        if (!item.image_url) return;

        // 1. Direct data-content-id attribute match
        document.querySelectorAll(`[data-content-id="${item.id}"]`).forEach(el => {
          el.src = item.image_url;
        });

        // 2. Semantic selector match for existing frontend HTML
        let targetEl = null;
        if (item.id === 'hero_bg') {
          targetEl = document.querySelector('.hero-background-image');
        } else if (item.id === 'custom_banner') {
          targetEl = document.querySelector('#custom-banner .custom-banner-image-wrap img');
        } else if (item.id === 'about_workshop' && !isAboutPage) {
          targetEl = document.querySelector('.about-teaser-image-wrap img');
        } else if (item.id === 'about_page_story' && isAboutPage) {
          targetEl = document.querySelector('.about-teaser-image-wrap img');
        } else if (item.id.startsWith('cat_')) {
          const catSlug = item.id.replace('cat_', '');
          targetEl = document.querySelector(`a[href*="cat=${catSlug}"] .category-card-image`);
        }

        if (targetEl && targetEl.getAttribute('src') !== item.image_url) {
          targetEl.src = item.image_url;
        }
      });
    } catch (err) {
      console.warn('[Zahra Content] Could not sync website images:', err);
    }
  }

  window.syncProductsFromSupabase = syncProductsFromSupabase;
  window.syncWebsiteContentFromSupabase = syncWebsiteContentFromSupabase;

  function initSupabaseSync() {
    syncProductsFromSupabase();
    syncWebsiteContentFromSupabase();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSupabaseSync);
  } else {
    initSupabaseSync();
  }
})();
