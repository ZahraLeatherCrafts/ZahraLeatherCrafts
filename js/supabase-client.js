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
  const CACHE_KEYS = {
    products: 'zahra_cache_products_v1',
    categories: 'zahra_cache_categories_v1',
    content: 'zahra_cache_content_v1'
  };

  function readCache(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeCache(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Ignore storage quota / private mode errors
    }
  }

  function ensureOriginalImageUrl(url) {
    if (typeof url !== 'string' || !url) return url;
    if (url.indexOf('supabase.co/storage/v1/') === -1) return url;
    let normalized = url.replace('/storage/v1/render/image/public/', '/storage/v1/object/public/');
    try {
      const parsed = new URL(normalized);
      ['width', 'height', 'quality', 'resize', 'format'].forEach(param => parsed.searchParams.delete(param));
      normalized = parsed.toString();
    } catch (e) {
      // Keep string as-is if URL parsing fails
    }
    return normalized;
  }

  function normalizeColorVariants(variants) {
    if (!variants || typeof variants !== 'object') return {};
    const out = {};
    Object.keys(variants).forEach(color => {
      const entry = variants[color];
      if (Array.isArray(entry)) {
        out[color] = entry.map(ensureOriginalImageUrl);
      } else if (entry && typeof entry === 'object') {
        out[color] = {
          ...entry,
          main: entry.main ? ensureOriginalImageUrl(entry.main) : entry.main,
          photos: Array.isArray(entry.photos) ? entry.photos.map(ensureOriginalImageUrl) : entry.photos
        };
      } else {
        out[color] = entry;
      }
    });
    return out;
  }

  function normalizeResponsiveImages(map) {
    if (!map || typeof map !== 'object') return {};
    const out = {};
    Object.keys(map).forEach(origUrl => {
      const entry = map[origUrl];
      if (!entry || typeof entry !== 'object') return;
      const cleanOrig = ensureOriginalImageUrl(origUrl);
      const next = { ...entry };
      ['w400', 'w800', 'w960', 'w1200'].forEach(key => {
        if (entry[key]) next[key] = ensureOriginalImageUrl(entry[key]);
      });
      out[cleanOrig] = next;
    });
    return out;
  }

  function normalizeProduct(p) {
    const hasDiscount = p.old_price && Number(p.old_price) > Number(p.price);
    const oldPriceVal = hasDiscount ? Number(p.old_price) : null;
    const showDiscountBadge = p.show_discount_badge !== false && p.showDiscountBadge !== false;
    const normalizedVariants = normalizeColorVariants(
      p.color_variants && typeof p.color_variants === 'object' ? p.color_variants : (p.colorVariants || {})
    );
    const normalizedResponsive = normalizeResponsiveImages(p.responsive_images || p.responsiveImages);
    const rawCovers = Array.isArray(p.cover_photos) ? p.cover_photos : (Array.isArray(p.coverPhotos) ? p.coverPhotos : []);
    const normalizedCovers = rawCovers.map(ensureOriginalImageUrl).filter((u, i, arr) => u && arr.indexOf(u) === i);

    return {
      ...p,
      image: ensureOriginalImageUrl(p.image),
      gallery: Array.isArray(p.gallery) ? p.gallery.map(ensureOriginalImageUrl) : p.gallery,
      cover_photos: normalizedCovers,
      coverPhotos: normalizedCovers,
      responsive_images: normalizedResponsive,
      responsiveImages: normalizedResponsive,
      material_en: (p.material_en && String(p.material_en).trim()) ? p.material_en : DEFAULT_MATERIAL_EN,
      material_ar: (p.material_ar && String(p.material_ar).trim()) ? p.material_ar : DEFAULT_MATERIAL_AR,
      isCustomizable: p.is_customizable !== undefined ? p.is_customizable : true,
      isFeatured: p.is_featured !== undefined ? p.is_featured : false,
      isOutOfStock: p.is_out_of_stock === true || p.isOutOfStock === true,
      is_out_of_stock: p.is_out_of_stock === true || p.isOutOfStock === true,
      colorVariants: normalizedVariants,
      color_variants: normalizedVariants,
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
  let lastProductsDigest = '';
  let lastCategoriesDigest = '';

  function applyHiddenCategoriesToProducts(shouldDispatch) {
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
    if (shouldDispatch !== false) {
      window.dispatchEvent(new CustomEvent('zahra:productsloaded', { detail: filtered }));
    }
  }

  function applyWebsiteContentItems(data) {
    if (!Array.isArray(data) || !data.length) return;
    const isAboutPage = window.location.pathname.toLowerCase().includes('about');

    data.forEach(item => {
      if (!item.image_url) return;
      const originalUrl = ensureOriginalImageUrl(item.image_url);

      // 1. Direct data-content-id attribute match
      document.querySelectorAll(`[data-content-id="${item.id}"]`).forEach(el => {
        if (el.getAttribute('src') !== originalUrl) el.src = originalUrl;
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

      if (targetEl && (targetEl.dataset.originalSrc || targetEl.getAttribute('src')) !== originalUrl) {
        delete targetEl.dataset.originalSrc;
        delete targetEl.dataset.enhancedFor;
        delete targetEl.dataset.queuedFor;
        targetEl.removeAttribute('srcset');
        targetEl.src = originalUrl;
      }
    });
  }

  function hydrateFromCache() {
    const cachedCats = readCache(CACHE_KEYS.categories);
    if (cachedCats && Array.isArray(cachedCats.mapped) && cachedCats.mapped.length) {
      window.HIDDEN_CATEGORY_IDS = new Set(Array.isArray(cachedCats.hiddenIds) ? cachedCats.hiddenIds : []);
      const mapped = cachedCats.mapped.map(c => ({ ...c, image: ensureOriginalImageUrl(c.image) }));
      if (typeof CATEGORIES !== 'undefined' && Array.isArray(CATEGORIES)) {
        CATEGORIES.splice(0, CATEGORIES.length, ...mapped);
      }
      window.CATEGORIES = mapped;
      window.__ZAHRA_CATEGORIES_HYDRATED = true;
      lastCategoriesDigest = JSON.stringify({ hiddenIds: [...window.HIDDEN_CATEGORY_IDS], mapped });
    }

    const cachedProducts = readCache(CACHE_KEYS.products);
    if (Array.isArray(cachedProducts) && cachedProducts.length) {
      allSyncedProducts = cachedProducts.map(normalizeProduct);
      lastProductsDigest = JSON.stringify(allSyncedProducts);
      applyHiddenCategoriesToProducts(false);
    }
  }

  hydrateFromCache();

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
        const normalized = data.map(normalizeProduct);
        const digest = JSON.stringify(normalized);
        writeCache(CACHE_KEYS.products, normalized);
        if (digest !== lastProductsDigest) {
          lastProductsDigest = digest;
          allSyncedProducts = normalized;
          const runApply = () => applyHiddenCategoriesToProducts(true);
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', runApply, { once: true });
          } else {
            runApply();
          }
        }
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

      writeCache(CACHE_KEYS.content, data);
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => applyWebsiteContentItems(data), { once: true });
      } else {
        applyWebsiteContentItems(data);
      }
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

      const hiddenIds = data.filter(c => c.is_visible === false).map(c => c.id);
      const mapped = data
        .filter(c => c.is_visible !== false)
        .map(c => ({
          id: c.id,
          slug: c.slug || c.id,
          name_en: c.name_en || c.id,
          name_ar: c.name_ar || c.name_en || c.id,
          description_en: c.description_en || '',
          description_ar: c.description_ar || '',
          image: ensureOriginalImageUrl(c.image || 'assets/images/placeholder-category-bags.jpg'),
          responsive_images: normalizeResponsiveImages(c.responsive_images || c.responsiveImages),
          sort_order: typeof c.sort_order === 'number' ? c.sort_order : 100
        }));

      const digest = JSON.stringify({ hiddenIds, mapped });
      writeCache(CACHE_KEYS.categories, { hiddenIds, mapped });
      if (digest === lastCategoriesDigest) return;
      lastCategoriesDigest = digest;

      const applyCats = () => {
        window.HIDDEN_CATEGORY_IDS = new Set(hiddenIds);
        if (typeof CATEGORIES !== 'undefined' && Array.isArray(CATEGORIES)) {
          CATEGORIES.splice(0, CATEGORIES.length, ...mapped);
        }
        window.CATEGORIES = mapped;
        applyHiddenCategoriesToProducts(true);
        document.dispatchEvent(new CustomEvent('zahra:categories-updated', { detail: { categories: mapped } }));
        if (window.ZahraApp && window.ZahraApp.applyLanguage && window.ZahraApp.currentLang) {
          window.ZahraApp.applyLanguage(window.ZahraApp.currentLang);
        }
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyCats, { once: true });
      } else {
        applyCats();
      }
    } catch (err) {
      console.warn('[Zahra Categories] Could not sync categories:', err);
    }
  }

  window.syncProductsFromSupabase = syncProductsFromSupabase;
  window.syncWebsiteContentFromSupabase = syncWebsiteContentFromSupabase;
  window.syncCategoriesFromSupabase = syncCategoriesFromSupabase;
  window.applyCachedWebsiteContent = applyCachedDomContent;

  function applyCachedDomContent() {
    const cachedContent = readCache(CACHE_KEYS.content);
    if (Array.isArray(cachedContent) && cachedContent.length) {
      applyWebsiteContentItems(cachedContent);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyCachedDomContent, { once: true });
  } else {
    applyCachedDomContent();
  }

  // Start network sync immediately without waiting for DOMContentLoaded
  syncCategoriesFromSupabase();
  syncProductsFromSupabase();
  syncWebsiteContentFromSupabase();
})();
