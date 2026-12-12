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

  const DEFAULT_MATERIAL_EN = '100% Genuine Tanned Cowhide Leather';
  const DEFAULT_MATERIAL_AR = 'جلد بقري مدبوغ طبيعي ١٠٠٪';

  function normalizeProduct(p) {
    const hasDiscount = p.old_price && Number(p.old_price) > Number(p.price);
    const oldPriceVal = hasDiscount ? Number(p.old_price) : null;
    const showDiscountBadge = p.show_discount_badge !== false && p.showDiscountBadge !== false;

    return {
      ...p,
      material_en: (p.material_en && String(p.material_en).trim()) ? p.material_en : DEFAULT_MATERIAL_EN,
      material_ar: (p.material_ar && String(p.material_ar).trim()) ? p.material_ar : DEFAULT_MATERIAL_AR,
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

  window.HIDDEN_CATEGORY_IDS = window.HIDDEN_CATEGORY_IDS || new Set();
  let allSyncedProducts = null;

  function applyHiddenCategoriesToProducts() {
    const source = Array.isArray(allSyncedProducts)
      ? allSyncedProducts
      : (typeof PRODUCTS !== 'undefined' && Array.isArray(PRODUCTS) ? PRODUCTS : []);
    if (!source.length) return;

    const hiddenSet = window.HIDDEN_CATEGORY_IDS instanceof Set ? window.HIDDEN_CATEGORY_IDS : new Set();
    const filtered = source
      .filter(p => !hiddenSet.has(p.category))
      .map(p => ({
        ...p,
        additionalCategories: Array.isArray(p.additionalCategories)
          ? p.additionalCategories.filter(catId => !hiddenSet.has(catId))
          : []
      }));

    if (typeof PRODUCTS !== 'undefined') {
      PRODUCTS = filtered;
    }
    window.PRODUCTS = filtered;
    window.dispatchEvent(new CustomEvent('zahra:productsloaded', { detail: filtered }));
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
        allSyncedProducts = data.map(normalizeProduct);
        applyHiddenCategoriesToProducts();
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

  async function syncCategoriesFromSupabase() {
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
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (error || !data || data.length === 0) return;

      window.HIDDEN_CATEGORY_IDS = new Set(data.filter(c => c.is_visible === false).map(c => c.id));

      const mapped = data
        .filter(c => c.is_visible !== false)
        .map(c => ({
          id: c.id,
          slug: c.slug || c.id,
          name_en: c.name_en || c.id,
          name_ar: c.name_ar || c.name_en || c.id,
          description_en: c.description_en || '',
          description_ar: c.description_ar || '',
          image: c.image || 'assets/images/placeholder-category-bags.jpg',
          sort_order: typeof c.sort_order === 'number' ? c.sort_order : 100
        }));

      if (typeof CATEGORIES !== 'undefined' && Array.isArray(CATEGORIES)) {
        CATEGORIES.splice(0, CATEGORIES.length, ...mapped);
      }
      window.CATEGORIES = mapped;

      applyHiddenCategoriesToProducts();
      document.dispatchEvent(new CustomEvent('zahra:categories-updated', { detail: { categories: mapped } }));
      if (window.ZahraApp && window.ZahraApp.applyLanguage && window.ZahraApp.currentLang) {
        window.ZahraApp.applyLanguage(window.ZahraApp.currentLang);
      }
    } catch (err) {
      console.warn('[Zahra Categories] Could not sync categories:', err);
    }
  }

  window.syncProductsFromSupabase = syncProductsFromSupabase;
  window.syncWebsiteContentFromSupabase = syncWebsiteContentFromSupabase;
  window.syncCategoriesFromSupabase = syncCategoriesFromSupabase;

  function initSupabaseSync() {
    syncCategoriesFromSupabase();
    syncProductsFromSupabase();
    syncWebsiteContentFromSupabase();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSupabaseSync);
  } else {
    initSupabaseSync();
  }
})();
