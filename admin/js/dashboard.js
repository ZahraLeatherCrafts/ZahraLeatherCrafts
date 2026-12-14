/**
 * Zahra Leather Crafts — Mobile-First Admin Dashboard Logic
 * Full CRUD with Photo Gallery Management, Visibility, & Discounts
 */

// Global State
let allProducts = [];
let currentCategory = 'all';
let currentSearch = '';
let editingProductId = null; // null = adding new, string = editing existing
let currentPhotos = [];      // Array of photo URLs/paths for currently edited product
let colorVariantNames = [];
let colorVariantEntries = [];
let photoColorAssignments = {};
let colorVariantMains = {};
let currentCoverPhotos = [];
let currentProductResponsiveImages = {};
let currentCategoryResponsiveImages = {};
let isCustomIdEnabled = false;

async function createResponsiveVariantsFromFile(file, widths = [400, 800, 1200], quality = 0.88) {
  if (!file || !file.type || !file.type.startsWith('image/')) return null;
  const objUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objUrl;
    });
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    if (!natW || !natH) return null;

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = natW;
    srcCanvas.height = natH;
    const sctx = srcCanvas.getContext('2d');
    if (!sctx) return null;
    sctx.drawImage(img, 0, 0, natW, natH);
    const src = sctx.getImageData(0, 0, natW, natH).data;
    const aspect = natH / natW;

    const variants = {};
    for (const targetWidth of widths) {
      if (natW <= targetWidth + 40) continue;
      const dw = targetWidth;
      const dh = Math.max(1, Math.round(dw * aspect));
      const dstCanvas = document.createElement('canvas');
      dstCanvas.width = dw;
      dstCanvas.height = dh;
      const dctx = dstCanvas.getContext('2d');
      if (!dctx) continue;
      const out = dctx.createImageData(dw, dh);
      const dst = out.data;
      const scaleX = natW / dw;
      const scaleY = natH / dh;
      for (let dy = 0; dy < dh; dy++) {
        const sy0 = dy * scaleY;
        const sy1 = (dy + 1) * scaleY;
        const iy0 = Math.floor(sy0);
        const iy1 = Math.min(natH - 1, Math.floor(sy1));
        for (let dx = 0; dx < dw; dx++) {
          const sx0 = dx * scaleX;
          const sx1 = (dx + 1) * scaleX;
          const ix0 = Math.floor(sx0);
          const ix1 = Math.min(natW - 1, Math.floor(sx1));
          let r = 0, g = 0, b = 0, a = 0, wSum = 0;
          for (let sy = iy0; sy <= iy1; sy++) {
            const wy = (sy + 1 < sy1 ? sy + 1 : sy1) - (sy > sy0 ? sy : sy0);
            if (wy <= 0) continue;
            const rowOff = sy * natW;
            for (let sx = ix0; sx <= ix1; sx++) {
              const wx = (sx + 1 < sx1 ? sx + 1 : sx1) - (sx > sx0 ? sx : sx0);
              if (wx <= 0) continue;
              const wt = wx * wy;
              const idx = (rowOff + sx) * 4;
              r += src[idx] * wt;
              g += src[idx + 1] * wt;
              b += src[idx + 2] * wt;
              a += src[idx + 3] * wt;
              wSum += wt;
            }
          }
          const oidx = (dy * dw + dx) * 4;
          dst[oidx] = r / wSum;
          dst[oidx + 1] = g / wSum;
          dst[oidx + 2] = b / wSum;
          dst[oidx + 3] = a / wSum;
        }
      }
      dctx.putImageData(out, 0, 0);

      const blob = await new Promise(resolve => {
        dstCanvas.toBlob(b => {
          if (b) resolve(b);
          else dstCanvas.toBlob(resolve, 'image/jpeg', quality);
        }, 'image/webp', quality);
      });
      if (blob) {
        const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
        variants[`w${targetWidth}`] = { blob, ext };
      }
    }
    return { origW: natW, origH: natH, variants };
  } catch (e) {
    return null;
  } finally {
    URL.revokeObjectURL(objUrl);
  }
}

const MATERIAL_PRESETS = {
  tanned_cowhide: {
    en: '100% Genuine Tanned Cowhide Leather',
    ar: 'جلد بقري مدبوغ طبيعي ١٠٠٪'
  },
  veg_dyed_cowhide: {
    en: '100% Genuine Vegetable-Tanned & Dyed Cowhide Leather',
    ar: 'جلد بقري نباتي مصبوغ طبيعي ١٠٠٪'
  },
  goatskin: {
    en: '100% Genuine Goatskin Leather',
    ar: 'جلد ماعز طبيعي ١٠٠٪'
  },
  veg_dyed_calfskin: {
    en: '100% Genuine Vegetable-Tanned & Dyed Calfskin Leather',
    ar: 'جلد لباني نباتي مصبوغ طبيعي ١٠٠٪'
  },
  croco_cowhide: {
    en: '100% Genuine Crocodile-Embossed Cowhide Leather',
    ar: 'جلد بقري طبع تمساح طبيعي ١٠٠٪'
  }
};

function applyMaterialPreset(presetKey) {
  const preset = MATERIAL_PRESETS[presetKey];
  const select = document.getElementById('formMaterialPreset');
  const enInput = document.getElementById('formMaterialEn');
  const arInput = document.getElementById('formMaterialAr');
  if (!preset) return;
  if (select) select.value = presetKey;
  if (enInput) enInput.value = preset.en;
  if (arInput) arInput.value = preset.ar;
}

function onMaterialPresetChange(presetKey) {
  if (MATERIAL_PRESETS[presetKey]) {
    applyMaterialPreset(presetKey);
  }
}

function syncMaterialPresetFromInputs() {
  const select = document.getElementById('formMaterialPreset');
  const enVal = (document.getElementById('formMaterialEn')?.value || '').trim();
  const arVal = (document.getElementById('formMaterialAr')?.value || '').trim();
  if (!select) return;
  const matchedKey = Object.keys(MATERIAL_PRESETS).find(key => {
    const p = MATERIAL_PRESETS[key];
    return p.en === enVal && p.ar === arVal;
  });
  select.value = matchedKey || 'custom';
}
let allCategories = [];
let categoriesLoaded = false;

const DEFAULT_ADMIN_CATEGORIES = [
  { id: 'bags', slug: 'bags', name_en: 'Crossbody & Bags', name_ar: 'حقائب وكروس', description_en: 'Artisanal shoulder bags, backpacks and totes tailored from full-grain leather.', description_ar: 'حقائب كتف وظهر وتوت يدوية الصنع من أجود أنواع الجلود الطبيعية.', image: 'assets/images/placeholder-category-bags.jpg', sort_order: 10, is_visible: true },
  { id: 'wallets', slug: 'wallets', name_en: 'Wallets & Cardholders', name_ar: 'محافظ وحوامل بطاقات', description_en: 'Sleek bifold wallets and slim minimalist cardholders with stamped initials.', description_ar: 'محافظ ثنائية الطي وحوامل بطاقات رفيعة مع حفر الحروف والأسماء.', image: 'assets/images/placeholder-category-wallets.jpg', sort_order: 20, is_visible: true },
  { id: 'passports', slug: 'passports', name_en: 'Passport Holders', name_ar: 'أغلفة جوازات السفر', description_en: 'Heritage travel covers with custom Arabic calligraphy and gold foil stamping.', description_ar: 'أغلفة سفر تراثية راقية بتطريز وحفر الخط العربي والرقائق الذهبية.', image: 'assets/images/placeholder-category-passports.jpg', sort_order: 30, is_visible: true },
  { id: 'belts', slug: 'belts', name_en: 'Handcrafted Belts', name_ar: 'أحزمة جلد طبيعي', description_en: 'Full-grain thick leather belts with solid brushed antique brass buckles.', description_ar: 'أحزمة متينة من الجلد السميك الفاخر بإبزيم نحاسي كلاسيكي عتيق.', image: 'assets/images/placeholder-category-belts.jpg', sort_order: 40, is_visible: true },
  { id: 'mens', slug: 'mens', name_en: "Men's Collection", name_ar: 'تشكيلة رجالي', description_en: "Classic men's leather wallets, belts, cardholders, and everyday essentials.", description_ar: 'محافظ وأحزمة وإكسسوارات رجالية فاخرة من الجلد الطبيعي الخالص.', image: 'assets/images/placeholder-category-wallets.jpg', sort_order: 50, is_visible: true },
  { id: 'quran', slug: 'quran', name_en: 'Quran Covers', name_ar: 'أغلفة المصحف الشريف', description_en: 'Hand-embossed genuine leather covers featuring intricate Islamic Arabesque motifs.', description_ar: 'أغلفة جلدية فاخرة محفورة يدويًا بنقوش إسلامية وزخارف أرابيسك أصيلة.', image: 'assets/images/placeholder-category-quran.jpg', sort_order: 60, is_visible: true },
  { id: 'custom', slug: 'custom', name_en: 'Custom Orders', name_ar: 'طلبات خاصة وتطريز', description_en: 'Bespoke handmade gifts, customized monograms, initials, and tailored dimensions.', description_ar: 'هدايا يدوية مخصصة، حفر الأسماء والأحرف، ومقاسات خاصة حسب الطلب.', image: 'assets/images/placeholder-category-custom.jpg', sort_order: 70, is_visible: true }
];

// ─── INITIALIZATION ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Authenticate user
  const session = await guardDashboard();
  if (!session) return;

  // 2. Fetch categories & products
  await loadCategories();
  await loadProducts();

  // 3. Bind search & UI events
  bindSearchEvents();

  // 4. Check pending reviews count badge
  checkPendingReviewsBadge();
  const ordersSearchInput = document.getElementById('ordersSearchInput');
  if (ordersSearchInput) ordersSearchInput.addEventListener('input', renderOrders);
});

// ─── LOAD PRODUCTS FROM SUPABASE ────────────────────────────────────
async function loadProducts() {
  showLoading(true);

  try {
    const { data, error } = await supabaseClient
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      showToast('Error loading products: ' + error.message, 'error');
      showLoading(false);
      return;
    }

    allProducts = data || [];
    updateCategoryCounts();
    applyFiltersAndRender();
  } catch (err) {
    showToast('Connection error: ' + err.message, 'error');
  } finally {
    showLoading(false);
  }
}

// ─── FILTER & RENDER CARDS ──────────────────────────────────────────
function applyFiltersAndRender() {
  const container = document.getElementById('productsContainer');
  const emptyState = document.getElementById('emptyState');
  const resultsCount = document.getElementById('resultsCount');

  let filtered = allProducts;

  // Filter by category
  if (currentCategory === 'featured') {
    filtered = filtered.filter(p => !!p.is_featured);
  } else if (currentCategory === 'hidden') {
    filtered = filtered.filter(p => p.is_visible === false);
  } else if (currentCategory !== 'all') {
    filtered = filtered.filter(p => {
      if (p.category === currentCategory) return true;
      if (Array.isArray(p.additional_categories) && p.additional_categories.includes(currentCategory)) {
        return true;
      }
      return false;
    });
  }

  // Filter by search query
  if (currentSearch.trim()) {
    const q = currentSearch.toLowerCase().trim();
    filtered = filtered.filter(p =>
      (p.name_en && p.name_en.toLowerCase().includes(q)) ||
      (p.name_ar && p.name_ar.includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q)) ||
      (p.id && p.id.toLowerCase().includes(q))
    );
  }

  // Update counts
  resultsCount.textContent = `Showing ${filtered.length} of ${allProducts.length} product${allProducts.length === 1 ? '' : 's'}`;

  // Handle empty state
  if (filtered.length === 0) {
    container.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  // Render cards
  container.innerHTML = filtered.map(product => renderProductCard(product)).join('');
}

// ─── RENDER SINGLE PRODUCT CARD (MOBILE-OPTIMIZED) ──────────────────
function renderProductCard(p) {
  const imgSrc = resolveImageUrl(p.image);
  const priceDisplay = p.price ? Number(p.price).toLocaleString() : '—';
  const categoryLabel = p.category || 'other';
  const isVisible = p.is_visible !== false;
  const hasDiscount = p.old_price && Number(p.old_price) > Number(p.price);

  return `
    <div class="product-card ${!isVisible ? 'is-hidden-card' : ''}" data-id="${escapeHtml(p.id)}">
      <div class="card-top">
        <div class="card-thumb-container">
          <img
            src="${escapeHtml(imgSrc)}"
            alt="${escapeHtml(p.name_en || '')}"
            class="card-thumb-img"
            loading="lazy"
            onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2290%22 height=%2290%22 viewBox=%220 0 90 90%22><rect width=%2290%22 height=%2290%22 fill=%22%23f3ece4%22/><text x=%2250%25%22 y=%2255%25%22 font-size=%2232%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22>🧳</text></svg>'"
          />
          <span class="card-category-badge cat-${escapeHtml(categoryLabel)}">${escapeHtml(categoryLabel)}</span>
        </div>

        <div class="card-main-info">
          <div class="card-titles">
            <h3 class="card-name-en">${escapeHtml(p.name_en || 'Untitled Product')}</h3>
            <div class="card-name-ar" dir="rtl">${escapeHtml(p.name_ar || '')}</div>
          </div>

          <div class="card-pricing-row">
            <div class="card-price-group">
              <span class="card-price-value">${priceDisplay} <span class="currency">EGP</span></span>
              ${hasDiscount ? `
                <span class="old-price-crossed"><span class="old-price-num">${Number(p.old_price).toLocaleString()}</span> EGP</span>
                <span class="discount-pill">-${Math.round((1 - p.price / p.old_price) * 100)}%</span>
                ${p.show_discount_badge === false ? '<span style="font-size:10px; color:#8c786a; margin-inline-start:4px; font-weight:600;" title="Badge hidden on main website">(badge off on site)</span>' : ''}
              ` : ''}
            </div>

            <div class="card-mini-badges">
              ${!isVisible ? '<span class="status-badge hidden" title="Hidden from customer store">🚫 Hidden</span>' : ''}
              ${p.is_featured ? '<span class="status-badge featured" title="Featured on homepage">⭐ Featured</span>' : ''}
              ${p.is_customizable ? '<span class="status-badge custom" title="Customizable">✏️ Custom</span>' : ''}
            </div>
          </div>

          <div class="card-meta-line">
            <span class="card-id-pill">${escapeHtml(p.id)}</span>
            ${p.sort_order !== undefined ? `<span class="card-order">Order: ${p.sort_order}</span>` : ''}
          </div>
        </div>
      </div>

      <div class="card-actions-bar">
        <!-- Edit Button -->
        <button class="btn-edit-product" onclick="openEditModal('${escapeHtml(p.id)}')">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
          <span>Edit</span>
        </button>

        <!-- Quick Visibility Toggle (Show / Hide on Store) -->
        <button
          class="btn-toggle-action ${isVisible ? 'active-vis' : 'inactive-vis'}"
          onclick="quickToggleVisibility('${escapeHtml(p.id)}', ${isVisible})"
          title="${isVisible ? 'Visible in store — click to hide' : 'Hidden from store — click to show'}"
          aria-label="Toggle Visibility"
        >
          ${isVisible ? '👁️' : '🚫'}
        </button>

        <!-- Quick Feature Toggle (⭐) -->
        <button
          class="btn-toggle-action ${p.is_featured ? 'active-star' : ''}"
          onclick="quickToggleFeatured('${escapeHtml(p.id)}', ${!p.is_featured})"
          title="${p.is_featured ? 'Featured on home — click to unfeature' : 'Click to feature on homepage'}"
          aria-label="Toggle Featured"
        >
          ⭐
        </button>

        <!-- View on Website Button -->
        <a
          href="../product.html?id=${encodeURIComponent(p.id)}"
          target="_blank"
          rel="noopener"
          class="btn-view-site"
          title="Open product on live website"
          aria-label="View on site"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </a>

        <!-- Delete Button -->
        <button
          class="btn-delete-product"
          onclick="confirmDeleteProduct('${escapeHtml(p.id)}', '${escapeJs(p.name_en || '')}')"
          title="Delete product"
          aria-label="Delete Product"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>
  `;
}

// ─── QUICK TOGGLE VISIBILITY (SHOW / HIDE ON SITE) ───────────────────
async function quickToggleVisibility(productId, isCurrentlyVisible) {
  const newVisibility = !isCurrentlyVisible;
  const product = allProducts.find(p => p.id === productId);
  if (product) product.is_visible = newVisibility;
  applyFiltersAndRender();
  updateCategoryCounts();

  const { error } = await supabaseClient
    .from('products')
    .update({ is_visible: newVisibility })
    .eq('id', productId);

  if (error) {
    if (product) product.is_visible = isCurrentlyVisible;
    applyFiltersAndRender();
    updateCategoryCounts();

    if (error.message.includes('column') && error.message.includes('is_visible')) {
      showToast('⚠️ Please run SQL: ALTER TABLE products ADD COLUMN is_visible BOOLEAN DEFAULT true;', 'error');
    } else {
      showToast('Failed to update visibility: ' + error.message, 'error');
    }
    return;
  }

  showToast(newVisibility ? '👁️ Product visible in store' : '🚫 Product hidden from store', 'success');
}

// ─── QUICK TOGGLE FEATURED ON CARD ──────────────────────────────────
async function quickToggleFeatured(productId, newValue) {
  // Optimistic UI update
  const product = allProducts.find(p => p.id === productId);
  if (product) product.is_featured = newValue;
  applyFiltersAndRender();
  updateCategoryCounts();

  const { error } = await supabaseClient
    .from('products')
    .update({ is_featured: newValue })
    .eq('id', productId);

  if (error) {
    // Rollback on failure
    if (product) product.is_featured = !newValue;
    applyFiltersAndRender();
    updateCategoryCounts();
    showToast('Failed to update featured status: ' + error.message, 'error');
    return;
  }

  showToast(newValue ? '⭐ Added to Featured products' : 'Removed from Featured', 'success');
}

// ─── DELETE PRODUCT ─────────────────────────────────────────────────
async function confirmDeleteProduct(productId, productName) {
  const label = productName || productId;
  const proceed = confirm(`Delete "${label}"?\n\nThis will permanently remove the product from your store.`);
  if (!proceed) return;

  const { error } = await supabaseClient
    .from('products')
    .delete()
    .eq('id', productId);

  if (error) {
    showToast('Failed to delete product: ' + error.message, 'error');
    return;
  }

  allProducts = allProducts.filter(p => p.id !== productId);
  updateCategoryCounts();
  applyFiltersAndRender();
  showToast(`"${label}" deleted successfully.`, 'success');
}

// ─── CATEGORY FILTER CHIPS ──────────────────────────────────────────
function filterByCategory(cat) {
  currentCategory = cat;

  // Update active chip styling
  document.querySelectorAll('.filter-chips .chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === cat);
  });

  applyFiltersAndRender();
}

function updateCategoryCounts() {
  document.getElementById('countAll').textContent = allProducts.length;
  document.getElementById('countFeatured').textContent = allProducts.filter(p => p.is_featured).length;
  const countHiddenEl = document.getElementById('countHidden');
  if (countHiddenEl) {
    countHiddenEl.textContent = allProducts.filter(p => p.is_visible === false).length;
  }
}

// ─── SEARCH HANDLERS ────────────────────────────────────────────────
function bindSearchEvents() {
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearchBtn');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value;
      if (clearBtn) clearBtn.style.display = currentSearch ? 'block' : 'none';
      applyFiltersAndRender();
    });
  }

  const reviewsSearch = document.getElementById('reviewsSearchInput');
  if (reviewsSearch) {
    reviewsSearch.addEventListener('input', (e) => {
      currentReviewSearch = e.target.value.trim();
      renderReviews();
    });
  }

  const discountsSearch = document.getElementById('discountsSearchInput');
  if (discountsSearch) {
    discountsSearch.addEventListener('input', () => {
      renderDiscounts();
    });
  }
}

function clearSearch() {
  const searchInput = document.getElementById('searchInput');
  searchInput.value = '';
  currentSearch = '';
  document.getElementById('clearSearchBtn').style.display = 'none';
  currentCategory = 'all';
  filterByCategory('all');
}

// ─── DISCOUNT PRICE & BIDIRECTIONAL CALCULATOR IN FORM ──────────────────
let lastDiscountInputSource = 'percent';

function toggleDiscountField() {
  const isChecked = document.getElementById('formHasDiscount').checked;
  const inputRow = document.getElementById('discountInputRow');
  const discountPriceInput = document.getElementById('formDiscountPrice');
  const percentInput = document.getElementById('formDiscountPercent');
  const summaryEl = document.getElementById('discountCalcSummary');

  inputRow.style.display = isChecked ? 'block' : 'none';
  if (isChecked) {
    if (percentInput.value) {
      syncDiscountInputs('percent');
    } else if (discountPriceInput.value) {
      syncDiscountInputs('price');
    } else {
      discountPriceInput.focus();
      if (summaryEl) summaryEl.style.display = 'none';
    }
  } else {
    discountPriceInput.value = '';
    percentInput.value = '';
    if (summaryEl) summaryEl.style.display = 'none';
  }
}

function onDiscountPriceInput() {
  lastDiscountInputSource = 'price';
  syncDiscountInputs('price');
}

function onDiscountPercentInput() {
  lastDiscountInputSource = 'percent';
  syncDiscountInputs('percent');
}

function syncDiscountInputs(changedField) {
  const basePriceInput = document.getElementById('formPrice');
  const discountPriceInput = document.getElementById('formDiscountPrice');
  const percentInput = document.getElementById('formDiscountPercent');
  const summaryEl = document.getElementById('discountCalcSummary');

  if (!basePriceInput || !discountPriceInput || !percentInput || !summaryEl) return;

  const basePrice = parseFloat(basePriceInput.value) || 0;
  const discountPrice = parseFloat(discountPriceInput.value) || 0;
  const percent = parseFloat(percentInput.value) || 0;

  if (basePrice <= 0) {
    summaryEl.style.display = 'block';
    summaryEl.innerHTML = '⚠️ <strong>Please enter the Original / Regular Price first</strong> in the field above.';
    return;
  }

  if (changedField === 'percent') {
    if (percent > 0 && percent < 100) {
      const calculatedSellingPrice = Math.round(basePrice * (1 - percent / 100));
      discountPriceInput.value = calculatedSellingPrice;
      const savings = basePrice - calculatedSellingPrice;
      summaryEl.style.display = 'block';
      summaryEl.innerHTML = `🏷️ <strong>${percent}% Discount:</strong> Customer pays <strong>${calculatedSellingPrice.toLocaleString()} EGP</strong> (Original <strong>${basePrice.toLocaleString()} EGP</strong> crossed out, saves <strong>${savings.toLocaleString()} EGP</strong>).`;
    } else if (percent >= 100) {
      summaryEl.style.display = 'block';
      summaryEl.innerHTML = '⚠️ Discount percentage must be less than 100%.';
    } else {
      discountPriceInput.value = '';
      summaryEl.style.display = 'none';
    }
  } else if (changedField === 'price') {
    if (discountPrice > 0 && discountPrice < basePrice) {
      const calculatedPercent = Math.round(((basePrice - discountPrice) / basePrice) * 100);
      percentInput.value = calculatedPercent;
      const savings = basePrice - discountPrice;
      summaryEl.style.display = 'block';
      summaryEl.innerHTML = `🏷️ <strong>${calculatedPercent}% Discount:</strong> Customer pays <strong>${discountPrice.toLocaleString()} EGP</strong> (Original <strong>${basePrice.toLocaleString()} EGP</strong> crossed out, saves <strong>${savings.toLocaleString()} EGP</strong>).`;
    } else if (discountPrice >= basePrice) {
      percentInput.value = '';
      summaryEl.style.display = 'block';
      summaryEl.innerHTML = `⚠️ Selling price after discount (<strong>${discountPrice.toLocaleString()} EGP</strong>) must be less than regular price (<strong>${basePrice.toLocaleString()} EGP</strong>).`;
    } else {
      percentInput.value = '';
      summaryEl.style.display = 'none';
    }
  }
}

// ─── EXTRA CATEGORY PILLS SELECTOR ──────────────────────────────────
function toggleExtraCategoryPill(btn) {
  btn.classList.toggle('selected');
}

function getSelectedExtraCategories() {
  const selected = [];
  document.querySelectorAll('#extraCategoriesSelector .cat-pill.selected').forEach(btn => {
    selected.push(btn.dataset.cat);
  });
  return selected;
}

function setExtraCategoriesPills(categoriesArray) {
  const list = Array.isArray(categoriesArray) ? categoriesArray : [];
  document.querySelectorAll('#extraCategoriesSelector .cat-pill').forEach(btn => {
    btn.classList.toggle('selected', list.includes(btn.dataset.cat));
  });
}

// ─── ADD / EDIT MODAL OPEN & CLOSE ──────────────────────────────────
function openAddModal() {
  editingProductId = null;
  currentPhotos = [];
  colorVariantNames = [];
  colorVariantEntries = [];
  photoColorAssignments = {};
  colorVariantMains = {};
  currentCoverPhotos = [];
  currentProductResponsiveImages = {};
  isCustomIdEnabled = false;

  document.getElementById('modalTitle').textContent = 'Add New Product';
  document.getElementById('modalSubtitle').textContent = 'Fill in details & photos for the new product';
  document.getElementById('saveBtnText').textContent = 'Add Product';
  document.getElementById('saveHeaderBtn').textContent = 'Save';

  // Reset form fields
  document.getElementById('productForm').reset();
  document.getElementById('formIsVisible').checked = true;
  document.getElementById('formIsCustomizable').checked = true;
  document.getElementById('formIsFeatured').checked = false;
  document.getElementById('formIsOutOfStock').checked = false;
  document.getElementById('formHasColorVariants').checked = false;
  document.getElementById('colorVariantsOptions').hidden = true;
  renderColorVariantsList();
  document.getElementById('formSortOrder').value = (allProducts.length + 1) * 10;

  // Reset discount fields
  document.getElementById('formHasDiscount').checked = false;
  document.getElementById('discountInputRow').style.display = 'none';
  document.getElementById('formDiscountPrice').value = '';
  document.getElementById('formDiscountPercent').value = '';
  const addSummary = document.getElementById('discountCalcSummary');
  if (addSummary) addSummary.style.display = 'none';
  document.getElementById('formShowDiscountBadge').checked = true;

  // Reset extra category pills
  setExtraCategoriesPills([]);

  // Default leather material
  applyMaterialPreset('tanned_cowhide');

  // Auto-generate ID
  generateNewProductId();
  renderPhotosGrid();

  // Reset to first tab
  switchTab('tab-photos');

  // Open modal
  openModalUI();
}

function openEditModal(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  editingProductId = productId;
  isCustomIdEnabled = false;

  document.getElementById('modalTitle').textContent = 'Edit Product';
  document.getElementById('modalSubtitle').textContent = product.name_en || productId;
  document.getElementById('saveBtnText').textContent = 'Save Changes';
  document.getElementById('saveHeaderBtn').textContent = 'Save';

  // Prepare photos array
  currentPhotos = [];
  if (product.image) currentPhotos.push(product.image);
  if (Array.isArray(product.gallery)) {
    product.gallery.forEach(img => {
      if (img && !currentPhotos.includes(img)) {
        currentPhotos.push(img);
      }
    });
  }
  const savedVariants = product.color_variants || product.colorVariants || {};
  const rawImageOrder = [product.image].concat(Array.isArray(product.gallery) ? product.gallery : []).filter(Boolean);
  const sortedVariantKeys = Object.keys(savedVariants).filter(Boolean).map((color, idx) => {
    const value = savedVariants[color];
    const photos = Array.isArray(value) ? value : (value && Array.isArray(value.photos) ? value.photos : []);
    const explicitOrder = value && !Array.isArray(value) && typeof value.order === 'number'
      ? value.order
      : Number.MAX_SAFE_INTEGER;
    const mainPhoto = value && !Array.isArray(value) && value.main ? value.main : photos[0];
    const photoRank = mainPhoto && rawImageOrder.includes(mainPhoto)
      ? rawImageOrder.indexOf(mainPhoto)
      : photos.reduce((best, url) => {
          const pos = rawImageOrder.indexOf(url);
          return pos >= 0 && pos < best ? pos : best;
        }, Number.MAX_SAFE_INTEGER);
    return { color, idx, explicitOrder, photoRank };
  }).sort((a, b) => (a.explicitOrder - b.explicitOrder) || (a.photoRank - b.photoRank) || (a.idx - b.idx));

  const hasExplicitColorOrder = sortedVariantKeys.some(item => item.explicitOrder !== Number.MAX_SAFE_INTEGER);

  colorVariantEntries = sortedVariantKeys.map(({ color }) => {
    const value = savedVariants[color];
    return { name: color, hex: value && !Array.isArray(value) ? (value.hex || '#6b3f27') : '#6b3f27', photos: Array.isArray(value) ? value : (value.photos || []), main: value && !Array.isArray(value) ? value.main : '' };
  });
  colorVariantNames = colorVariantEntries.map(v => v.name);
  photoColorAssignments = {};
  colorVariantMains = {};
  colorVariantEntries.forEach(entry => { entry.photos.forEach(url => { photoColorAssignments[url] = entry.name; }); colorVariantMains[entry.name] = entry.main || entry.photos[0] || ''; });
  if (!hasExplicitColorOrder && product.image && photoColorAssignments[product.image]) {
    const coverColor = photoColorAssignments[product.image];
    colorVariantMains[coverColor] = product.image;
    const coverColorIndex = colorVariantEntries.findIndex(entry => entry.name === coverColor);
    if (coverColorIndex > 0) colorVariantEntries.unshift(colorVariantEntries.splice(coverColorIndex, 1)[0]);
  }
  currentPhotos = buildColorGroupedPhotoOrder();
  const savedCoverList = Array.isArray(product.cover_photos) ? product.cover_photos : (Array.isArray(product.coverPhotos) ? product.coverPhotos : []);
  currentCoverPhotos = savedCoverList.filter(url => url && currentPhotos.includes(url));
  if (currentPhotos[0] && currentCoverPhotos.length > 1 && currentCoverPhotos[0] !== currentPhotos[0]) {
    currentCoverPhotos = [currentPhotos[0]].concat(currentCoverPhotos.filter(u => u !== currentPhotos[0]));
  }
  currentProductResponsiveImages = (product.responsive_images && typeof product.responsive_images === 'object')
    ? { ...product.responsive_images }
    : {};
  document.getElementById('formHasColorVariants').checked = colorVariantNames.length > 0;
  document.getElementById('colorVariantsOptions').hidden = colorVariantNames.length === 0;
  renderColorVariantsList();

  // Populate identity
  document.getElementById('formProductId').value = product.id || '';
  document.getElementById('formProductId').readOnly = true;
  document.getElementById('toggleCustomIdBtn').style.display = 'none'; // Permanent ID for existing
  document.getElementById('idHelpText').textContent = 'Product ID is permanent for existing items.';

  // Populate names, category, sort order
  document.getElementById('formNameEn').value = product.name_en || '';
  document.getElementById('formNameAr').value = product.name_ar || '';
  document.getElementById('formCategory').value = product.category || 'bags';
  document.getElementById('formSortOrder').value = product.sort_order ?? 10;

  // Discount & Price handling:
  // If product has a discount:
  // - Base / Regular Price (formPrice) = product.old_price (e.g. 2500)
  // - Current Selling Price after discount (formDiscountPrice) = product.price (e.g. 1650)
  // If product has NO discount:
  // - Base / Regular Price (formPrice) = product.price (e.g. 1650)
  if (product.old_price && Number(product.old_price) > Number(product.price)) {
    document.getElementById('formPrice').value = product.old_price;
    document.getElementById('formHasDiscount').checked = true;
    document.getElementById('discountInputRow').style.display = 'block';
    document.getElementById('formDiscountPrice').value = product.price;
    document.getElementById('formShowDiscountBadge').checked = product.show_discount_badge !== false;
    syncDiscountInputs('price');
  } else {
    document.getElementById('formPrice').value = product.price || '';
    document.getElementById('formHasDiscount').checked = false;
    document.getElementById('discountInputRow').style.display = 'none';
    document.getElementById('formDiscountPrice').value = '';
    document.getElementById('formDiscountPercent').value = '';
    const editSummary = document.getElementById('discountCalcSummary');
    if (editSummary) editSummary.style.display = 'none';
    document.getElementById('formShowDiscountBadge').checked = true;
  }

  // Extra categories pills
  setExtraCategoriesPills(product.additional_categories);

  // Visibility, Featured, Customizable switches
  document.getElementById('formIsVisible').checked = product.is_visible !== false;
  document.getElementById('formIsFeatured').checked = !!product.is_featured;
  document.getElementById('formIsCustomizable').checked = !!product.is_customizable;
  document.getElementById('formIsOutOfStock').checked = !!product.is_out_of_stock;

  // Descriptions & Specs
  document.getElementById('formDescEn').value = product.description_en || '';
  document.getElementById('formDescAr').value = product.description_ar || '';
  document.getElementById('formDimsEn').value = product.dimensions_en || '';
  document.getElementById('formDimsAr').value = product.dimensions_ar || '';
  const matEn = (product.material_en || '').trim();
  const matAr = (product.material_ar || '').trim();
  if (!matEn && !matAr) {
    applyMaterialPreset('tanned_cowhide');
  } else {
    document.getElementById('formMaterialEn').value = matEn || MATERIAL_PRESETS.tanned_cowhide.en;
    document.getElementById('formMaterialAr').value = matAr || MATERIAL_PRESETS.tanned_cowhide.ar;
    syncMaterialPresetFromInputs();
  }

  renderPhotosGrid();

  // Reset to first tab
  switchTab('tab-photos');

  // Open modal
  openModalUI();
}

function openModalUI() {
  document.getElementById('modalBackdrop').classList.add('open');
  document.body.classList.add('modal-open');
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
  document.body.classList.remove('modal-open');
  editingProductId = null;
  currentPhotos = [];
  colorVariantNames = [];
  colorVariantEntries = [];
  photoColorAssignments = {};
  colorVariantMains = {};
  adminSelectedPickerHex = '#7C3A16';
  adminSelectedPickerIsCustom = false;
}

const ADMIN_COLOR_PALETTE = [
  { hex: '#B66E36', name: 'Tan' },
  { hex: '#7C3A16', name: 'Cognac' },
  { hex: '#3E2214', name: 'Espresso' },
  { hex: '#1A1715', name: 'Black' },
  { hex: '#6E1E2A', name: 'Burgundy' },
  { hex: '#A3321E', name: 'Red' },
  { hex: '#C85A3B', name: 'Coral Rust' },
  { hex: '#C68038', name: 'Camel Amber' },
  { hex: '#D6C2A8', name: 'Champagne Beige' },
  { hex: '#E4D2B8', name: 'Natural Cream' },
  { hex: '#1E5646', name: 'Green' },
  { hex: '#556B2F', name: 'Olive' },
  { hex: '#147B7F', name: 'Turquoise' },
  { hex: '#1E3A5F', name: 'Navy' },
  { hex: '#4A667E', name: 'Slate Blue' },
  { hex: '#6B4C7A', name: 'Purple' },
  { hex: '#C4A4D4', name: 'Lilac' },
  { hex: '#4A4E54', name: 'Charcoal' }
];
let adminSelectedPickerHex = '#7C3A16';
let adminSelectedPickerIsCustom = false;

function updateAdminSelectedColorPreview(hex, isCustom) {
  adminSelectedPickerHex = String(hex || '#7C3A16').toUpperCase();
  adminSelectedPickerIsCustom = Boolean(isCustom);
  const dotEl = document.getElementById('adminSelectedColorDot');
  const hexBadgeEl = document.getElementById('adminSelectedColorHex');
  if (dotEl) dotEl.style.background = adminSelectedPickerHex;
  if (hexBadgeEl) hexBadgeEl.textContent = adminSelectedPickerHex;
}

function selectAdminPaletteColor(hex, presetName) {
  updateAdminSelectedColorPreview(hex, false);
  const nameEl = document.getElementById('newColorName');
  const hexEl = document.getElementById('newColorValue');
  if (hexEl) hexEl.value = adminSelectedPickerHex;
  if (nameEl && presetName) nameEl.value = presetName;
  renderAdminColorPalette();
}

function onAdminCustomColorPick(hex) {
  updateAdminSelectedColorPreview(hex, true);
  const palette = document.getElementById('adminColorPalette');
  if (palette) {
    palette.querySelectorAll('.admin-color-swatch').forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-checked', 'false');
    });
    const customBtn = palette.querySelector('.admin-color-picker-btn');
    const wheel = palette.querySelector('.admin-color-picker-wheel');
    if (customBtn) customBtn.classList.add('active');
    if (wheel) wheel.style.background = adminSelectedPickerHex;
  }
}

function renderAdminColorPalette() {
  const palette = document.getElementById('adminColorPalette');
  if (!palette) return;
  const swatchesHtml = ADMIN_COLOR_PALETTE.map(swatch => {
    const isAdded = colorVariantEntries.some(entry =>
      String(entry.hex || '').toUpperCase() === swatch.hex.toUpperCase() ||
      String(entry.name || '').trim().toLowerCase() === swatch.name.toLowerCase()
    );
    const isActive = !adminSelectedPickerIsCustom && adminSelectedPickerHex.toUpperCase() === swatch.hex.toUpperCase();
    return `<button type="button" class="admin-color-swatch ${isActive ? 'active' : ''}" style="background:${swatch.hex}" title="${escapeHtml(swatch.name)} (${swatch.hex})" aria-label="${escapeHtml(swatch.name)}" role="radio" aria-checked="${isActive ? 'true' : 'false'}" onclick="selectAdminPaletteColor('${swatch.hex}', '${escapeJs(swatch.name)}')">${isAdded ? '✓' : ''}</button>`;
  }).join('');

  const customWheelBg = adminSelectedPickerIsCustom ? adminSelectedPickerHex : '';
  palette.innerHTML = swatchesHtml + `
    <label class="admin-color-picker-btn ${adminSelectedPickerIsCustom ? 'active' : ''}" title="Pick any custom shade">
      <span class="admin-color-picker-wheel" ${customWheelBg ? `style="background:${escapeHtml(customWheelBg)}"` : ''}></span>
      <span>Custom</span>
      <input type="color" id="newColorValue" value="${escapeHtml(adminSelectedPickerHex)}" aria-label="Pick custom color" oninput="onAdminCustomColorPick(this.value)" />
    </label>`;
  updateAdminSelectedColorPreview(adminSelectedPickerHex, adminSelectedPickerIsCustom);
}

function renderColorVariantsList() {
  const list = document.getElementById('colorVariantsList');
  if (!list) return;
  list.innerHTML = colorVariantEntries.map((entry, index) => `<div class="color-variant-row"><span class="color-swatch-preview" style="background:${escapeHtml(entry.hex)}"></span><strong>${escapeHtml(entry.name)}</strong><span class="color-variant-hex">${escapeHtml(String(entry.hex || '').toUpperCase())}</span><div class="color-order-actions"><button type="button" onclick="moveColorVariant(${index}, -1)" ${index === 0 ? 'disabled' : ''} aria-label="Move ${escapeHtml(entry.name)} earlier">↑</button><button type="button" onclick="moveColorVariant(${index}, 1)" ${index === colorVariantEntries.length - 1 ? 'disabled' : ''} aria-label="Move ${escapeHtml(entry.name)} later">↓</button></div><button type="button" onclick="removeColorVariant(${index})" aria-label="Remove ${escapeHtml(entry.name)}">×</button></div>`).join('');
  renderAdminColorPalette();
}

function moveColorVariant(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= colorVariantEntries.length) return;
  const moved = colorVariantEntries.splice(index, 1)[0];
  colorVariantEntries.splice(target, 0, moved);
  colorVariantNames = colorVariantEntries.map(entry => entry.name);
  currentPhotos = buildColorGroupedPhotoOrder();
  currentProductResponsiveImages = (product.responsive_images && typeof product.responsive_images === 'object')
    ? { ...product.responsive_images }
    : {};
  renderColorVariantsList();
  renderPhotosGrid();
}

function addColorVariant() {
  const nameEl = document.getElementById('newColorName');
  const hexEl = document.getElementById('newColorValue');
  const name = nameEl.value.trim();
  const chosenHex = (hexEl && hexEl.value ? hexEl.value : adminSelectedPickerHex || '#7C3A16').toUpperCase();
  if (!name) return showToast('Enter a color name first.', 'error');
  if (colorVariantEntries.some(entry => entry.name.toLowerCase() === name.toLowerCase())) return showToast('This color already exists.', 'error');
  colorVariantEntries.push({ name, hex: chosenHex, photos: [], main: '' });
  colorVariantNames = colorVariantEntries.map(entry => entry.name);
  nameEl.value = '';
  renderColorVariantsList();
  renderPhotosGrid();
}

function removeColorVariant(index) {
  const removed = colorVariantEntries.splice(index, 1)[0];
  if (removed) Object.keys(photoColorAssignments).forEach(url => { if (photoColorAssignments[url] === removed.name) delete photoColorAssignments[url]; });
  colorVariantNames = colorVariantEntries.map(entry => entry.name);
  delete colorVariantMains[removed?.name];
  currentPhotos = buildColorGroupedPhotoOrder();
  currentProductResponsiveImages = (product.responsive_images && typeof product.responsive_images === 'object')
    ? { ...product.responsive_images }
    : {};
  renderColorVariantsList();
  renderPhotosGrid();
}

function toggleColorVariants() {
  const enabled = document.getElementById('formHasColorVariants').checked;
  document.getElementById('colorVariantsOptions').hidden = !enabled;
  if (enabled) { renderColorVariantsList(); renderPhotosGrid(); }
  else { colorVariantNames = []; colorVariantEntries = []; photoColorAssignments = {}; colorVariantMains = {}; renderColorVariantsList(); renderPhotosGrid(); }
}

function setPhotoColor(index, color) {
  const url = currentPhotos[index];
  if (!url) return;
  if (color) {
    photoColorAssignments[url] = color;
    if (currentPhotos[0] === url) colorVariantMains[color] = url;
  }
  else delete photoColorAssignments[url];
  currentPhotos = buildColorGroupedPhotoOrder();
  currentProductResponsiveImages = (product.responsive_images && typeof product.responsive_images === 'object')
    ? { ...product.responsive_images }
    : {};
  renderPhotosGrid();
}

function setColorMain(index) {
  const url = currentPhotos[index];
  const color = photoColorAssignments[url];
  if (!color) return showToast('Assign this photo to a color first.', 'error');
  colorVariantMains[color] = url;
  if (photoColorAssignments[currentPhotos[0]] === color) {
    currentPhotos.splice(currentPhotos.indexOf(url), 1);
    currentPhotos.unshift(url);
  }
  currentPhotos = buildColorGroupedPhotoOrder();
  currentProductResponsiveImages = (product.responsive_images && typeof product.responsive_images === 'object')
    ? { ...product.responsive_images }
    : {};
  renderPhotosGrid();
}

function buildColorVariants() {
  const variants = {};
  colorVariantEntries.forEach((entry, idx) => {
    const color = entry.name;
    const photos = currentPhotos.filter(url => photoColorAssignments[url] === color);
    if (photos.length) variants[color] = { hex: entry.hex, photos, main: colorVariantMains[color] && photos.includes(colorVariantMains[color]) ? colorVariantMains[color] : photos[0], order: idx };
  });
  return variants;
}

function buildColorGroupedPhotoOrder() {
  if (!colorVariantEntries.length) return currentPhotos.slice();
  const groups = [];
  const added = new Set();
  colorVariantEntries.forEach(entry => {
    const photos = currentPhotos.filter(url => photoColorAssignments[url] === entry.name);
    if (!photos.length) return;
    const main = colorVariantMains[entry.name] && photos.includes(colorVariantMains[entry.name])
      ? colorVariantMains[entry.name]
      : photos[0];
    const groupPhotos = [main];
    added.add(main);
    photos.forEach(url => {
      if (!added.has(url)) {
        groupPhotos.push(url);
        added.add(url);
      }
    });
    groups.push({ name: entry.name, photos: groupPhotos });
  });
  const cover = currentPhotos[0];
  const coverColor = cover && photoColorAssignments[cover];
  if (coverColor) groups.sort((a, b) => a.name === coverColor ? -1 : b.name === coverColor ? 1 : 0);
  const ordered = [];
  if (cover && !photoColorAssignments[cover]) ordered.push(cover);
  groups.forEach(group => group.photos.forEach(url => { if (!ordered.includes(url)) ordered.push(url); }));
  currentPhotos.filter(url => !photoColorAssignments[url]).forEach(url => {
    if (!ordered.includes(url)) ordered.push(url);
  });
  return ordered;
}

function handleBackdropClick(event) {
  if (event.target.id === 'modalBackdrop') {
    closeModal();
  }
}

// ─── TAB NAVIGATION IN MODAL ────────────────────────────────────────
function switchTab(tabId) {
  document.querySelectorAll('.modal-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.tab === tabId);
  });

  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === tabId);
  });
}

// ─── AUTO-GENERATE PRODUCT ID ───────────────────────────────────────
function generateNewProductId() {
  const cat = document.getElementById('formCategory')?.value || 'item';
  const randNum = Math.floor(100 + Math.random() * 900);
  const newId = `prod-${cat}-${Date.now().toString().slice(-4)}${randNum}`;

  const idInput = document.getElementById('formProductId');
  idInput.value = newId;
  idInput.readOnly = true;

  const toggleBtn = document.getElementById('toggleCustomIdBtn');
  if (toggleBtn) toggleBtn.style.display = 'inline-block';
  document.getElementById('idHelpText').textContent = 'Auto-generated. Tap "Customize ID" to change.';
}

function toggleCustomId() {
  const idInput = document.getElementById('formProductId');
  isCustomIdEnabled = !isCustomIdEnabled;
  idInput.readOnly = !isCustomIdEnabled;
  if (isCustomIdEnabled) {
    idInput.focus();
    idInput.select();
    document.getElementById('idHelpText').textContent = 'Enter your custom product ID (e.g. prod-bag-05).';
  } else {
    document.getElementById('idHelpText').textContent = 'Auto-generated ID.';
  }
}

// Update ID when category changes on NEW products
document.addEventListener('DOMContentLoaded', () => {
  const catSelect = document.getElementById('formCategory');
  if (catSelect) {
    catSelect.addEventListener('change', () => {
      if (!editingProductId && !isCustomIdEnabled) {
        generateNewProductId();
      }
    });
  }

  // Re-sync discount calculator when Base Regular Price changes
  const priceInput = document.getElementById('formPrice');
  if (priceInput) {
    priceInput.addEventListener('input', () => {
      const hasDiscount = document.getElementById('formHasDiscount')?.checked;
      if (hasDiscount) {
        if (lastDiscountInputSource === 'percent' && document.getElementById('formDiscountPercent')?.value) {
          syncDiscountInputs('percent');
        } else if (document.getElementById('formDiscountPrice')?.value) {
          syncDiscountInputs('price');
        }
      }
    });
  }
});

// ─── PHOTO GALLERY & UPLOAD LOGIC ───────────────────────────────────
async function handlePhotoUpload(event) {
  const files = Array.from(event.target.files);
  if (!files || files.length === 0) return;

  const progressWrap = document.getElementById('uploadProgress');
  const progressText = document.getElementById('uploadProgressText');
  progressWrap.style.display = 'flex';

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    progressText.textContent = `Uploading photo ${i + 1} of ${files.length}…`;

    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const cleanFileName = `prod-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;

      const { data, error } = await supabaseClient.storage
        .from(STORAGE_BUCKET)
        .upload(cleanFileName, file, {
          cacheControl: '31536000',
          upsert: true
        });

      if (error) {
        if (error.message.includes('not found') || error.message.includes('NoSuchBucket') || error.statusCode === '404') {
          showToast(`Storage bucket "${STORAGE_BUCKET}" not found in Supabase. Please create the public bucket in Supabase Storage.`, 'error');
        } else {
          showToast(`Upload failed for ${file.name}: ${error.message}`, 'error');
        }
        continue;
      }

      const { data: { publicUrl } } = supabaseClient.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(cleanFileName);

      const generated = await createResponsiveVariantsFromFile(file, [400, 800, 1200], 0.88);
      if (generated && generated.variants) {
        const baseName = cleanFileName.replace(/\.[^.]+$/, '');
        const entry = { w: generated.origW, h: generated.origH };
        for (const [sizeKey, varInfo] of Object.entries(generated.variants)) {
          const variantPath = `${baseName}-${sizeKey}.${varInfo.ext}`;
          const { error: varErr } = await supabaseClient.storage
            .from(STORAGE_BUCKET)
            .upload(variantPath, varInfo.blob, { cacheControl: '31536000', upsert: true, contentType: varInfo.blob.type });
          if (!varErr) {
            const { data: varPub } = supabaseClient.storage.from(STORAGE_BUCKET).getPublicUrl(variantPath);
            if (varPub && varPub.publicUrl) entry[sizeKey] = varPub.publicUrl;
          }
        }
        if (Object.keys(entry).length > 2) {
          currentProductResponsiveImages[publicUrl] = entry;
        }
      }

      currentPhotos.push(publicUrl);
    } catch (uploadErr) {
      showToast('Upload error: ' + uploadErr.message, 'error');
    }
  }

  event.target.value = '';
  progressWrap.style.display = 'none';

  renderPhotosGrid();
  showToast(`Added ${files.length} photo${files.length > 1 ? 's' : ''}!`, 'success');
}

function addManualImageUrl() {
  const input = document.getElementById('formManualImage');
  const val = input.value.trim();
  if (!val) {
    showToast('Please enter an image path or URL.', 'error');
    return;
  }

  currentPhotos.push(val);
  input.value = '';
  renderPhotosGrid();
  showToast('Photo added!', 'success');
}

function setMainPhoto(index) {
  if (index <= 0 || index >= currentPhotos.length) return;
  const [selected] = currentPhotos.splice(index, 1);
  currentPhotos.unshift(selected); // Put at index 0 as main
  const assignedColor = photoColorAssignments[selected];
  if (assignedColor) colorVariantMains[assignedColor] = selected;
  currentPhotos = buildColorGroupedPhotoOrder();
  if (currentCoverPhotos.length > 1) {
    currentCoverPhotos = [currentPhotos[0]].concat(currentCoverPhotos.filter(u => u !== currentPhotos[0]));
  }
  renderPhotosGrid();
  showToast('Set as main cover photo ⭐', 'success');
}

function removePhoto(index) {
  if (index < 0 || index >= currentPhotos.length) return;
  const [removed] = currentPhotos.splice(index, 1);
  currentPhotos = buildColorGroupedPhotoOrder();
  currentCoverPhotos = currentCoverPhotos.filter(u => u !== removed && currentPhotos.includes(u));
  if (currentCoverPhotos.length === 1) currentCoverPhotos = [];
  if (currentCoverPhotos.length > 1 && currentPhotos[0] && currentCoverPhotos[0] !== currentPhotos[0]) {
    currentCoverPhotos = [currentPhotos[0]].concat(currentCoverPhotos.filter(u => u !== currentPhotos[0]));
  }
  renderPhotosGrid();
}

function formatCoverOrdinal(pos) {
  if (pos === 0) return 'Main';
  if (pos === 1) return '2nd';
  if (pos === 2) return '3rd';
  return (pos + 1) + 'th';
}

function toggleCoverPhoto(index) {
  if (index <= 0 || index >= currentPhotos.length) return;
  const url = currentPhotos[index];
  const mainUrl = currentPhotos[0];
  if (!mainUrl) return;
  if (!currentCoverPhotos.length) {
    currentCoverPhotos = [mainUrl];
  } else if (currentCoverPhotos[0] !== mainUrl) {
    currentCoverPhotos = [mainUrl].concat(currentCoverPhotos.filter(u => u !== mainUrl));
  }
  const existingPos = currentCoverPhotos.indexOf(url);
  if (existingPos > 0) {
    currentCoverPhotos.splice(existingPos, 1);
    if (currentCoverPhotos.length <= 1) currentCoverPhotos = [];
    showToast('Removed from rotating cover photos', 'success');
  } else {
    currentCoverPhotos.push(url);
    showToast(`Added as ${formatCoverOrdinal(currentCoverPhotos.length - 1)} Cover photo`, 'success');
  }
  renderPhotosGrid();
}

function movePhoto(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= currentPhotos.length) return;
  if ((photoColorAssignments[currentPhotos[index]] || '') !== (photoColorAssignments[currentPhotos[target]] || '')) return;
  const color = photoColorAssignments[currentPhotos[index]];
  const main = color && (colorVariantMains[color] || currentPhotos.find(photo => photoColorAssignments[photo] === color));
  if (index === 0 || target === 0 || currentPhotos[index] === main || currentPhotos[target] === main) return;
  const moved = currentPhotos.splice(index, 1)[0];
  currentPhotos.splice(target, 0, moved);
  currentPhotos = buildColorGroupedPhotoOrder();
  currentProductResponsiveImages = (product.responsive_images && typeof product.responsive_images === 'object')
    ? { ...product.responsive_images }
    : {};
  renderPhotosGrid();
}

function renderPhotosGrid() {
  const grid = document.getElementById('photosGrid');
  const countBadge = document.getElementById('photoCountBadge');
  const countLabel = document.getElementById('photoListCount');

  countBadge.textContent = currentPhotos.length;
  countLabel.textContent = currentPhotos.length;

  if (currentPhotos.length === 0) {
    grid.innerHTML = `
      <div class="photos-empty-hint">
        <p>No photos added yet. Tap the button above to upload from your phone!</p>
      </div>
    `;
    return;
  }

  const activeCoverOrder = currentPhotos[0] && currentCoverPhotos.length > 1
    ? [currentPhotos[0]].concat(currentCoverPhotos.filter(u => u !== currentPhotos[0] && currentPhotos.includes(u)))
    : [];
  const bannerHtml = activeCoverOrder.length > 1
    ? `<div class="cover-slideshow-banner">🔄 <strong>Cover Slideshow Active:</strong> ${activeCoverOrder.length} cover photos (${activeCoverOrder.map((_, i) => formatCoverOrdinal(i)).join(' → ')}) — swipes every 3s on product cards</div>`
    : '';

  grid.innerHTML = bannerHtml + currentPhotos.map((url, idx) => {
    const isMain = idx === 0;
    const coverIdx = activeCoverOrder.indexOf(url);
    const isSecondaryCover = coverIdx > 0;
    const nextCoverLabel = formatCoverOrdinal(Math.max(1, activeCoverOrder.length));
    const resolved = resolveImageUrl(url);
    const color = photoColorAssignments[url] || '';
    const effectiveColorMain = color && (colorVariantMains[color] || currentPhotos.find(photo => photoColorAssignments[photo] === color));
    const isColorMain = !!color && effectiveColorMain === url;
    const isCover = idx === 0;
    const canMoveUp = !isCover && !isColorMain && idx > 1 && color === (photoColorAssignments[currentPhotos[idx - 1]] || '') && currentPhotos[idx - 1] !== effectiveColorMain;
    const canMoveDown = !isCover && !isColorMain && idx < currentPhotos.length - 1 && color === (photoColorAssignments[currentPhotos[idx + 1]] || '') && currentPhotos[idx + 1] !== effectiveColorMain;

    return `
      <div class="photo-card ${isMain ? 'is-main' : ''}">
        <div class="photo-card-img-wrap">
          <img
            src="${escapeHtml(resolved)}"
            alt="Product photo ${idx + 1}"
            class="photo-card-img"
            onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22 viewBox=%220 0 100 100%22><rect width=%22100%22 height=%22100%22 fill=%22%23f3ece4%22/><text x=%2250%25%22 y=%2255%25%22 font-size=%2228%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22>📷</text></svg>'"
          />
          ${isMain ? '<span class="badge-main-photo">★ Main Cover</span>' : (isSecondaryCover ? `<span class="badge-secondary-cover">▶ ${formatCoverOrdinal(coverIdx)} Cover</span>` : '')}
          <button type="button" class="btn-remove-photo" onclick="removePhoto(${idx})" title="Remove photo" aria-label="Remove photo">✕</button>
        </div>

        <div class="photo-card-actions">
          <div class="photo-order-actions" aria-label="Change photo order">
            <button type="button" onclick="movePhoto(${idx}, -1)" ${!canMoveUp ? 'disabled' : ''} title="Move photo up within this color" aria-label="Move photo up">↑</button>
            <button type="button" onclick="movePhoto(${idx}, 1)" ${!canMoveDown ? 'disabled' : ''} title="Move photo down within this color" aria-label="Move photo down">↓</button>
          </div>
          ${!isMain ? `<button type="button" class="btn-make-main" onclick="setMainPhoto(${idx})">Set as Main</button><button type="button" class="btn-toggle-cover ${isSecondaryCover ? 'active' : ''}" onclick="toggleCoverPhoto(${idx})">${isSecondaryCover ? `✓ ${formatCoverOrdinal(coverIdx)} Cover` : `+ ${nextCoverLabel} Cover`}</button>` : '<span class="main-label-text">Main Cover (#1)</span>'}
          ${document.getElementById('formHasColorVariants')?.checked && colorVariantNames.length ? `<select class="photo-color-select" onchange="setPhotoColor(${idx}, this.value)" aria-label="Photo color"><option value="">Choose color</option>${colorVariantEntries.map(entry => `<option value="${escapeHtml(entry.name)}" ${photoColorAssignments[url] === entry.name ? 'selected' : ''}>${escapeHtml(entry.name)}</option>`).join('')}</select>${photoColorAssignments[url] ? `<button type="button" class="btn-make-color-main" onclick="setColorMain(${idx})">${colorVariantMains[photoColorAssignments[url]] === url ? 'Main for this color' : 'Set as color main'}</button>` : ''}` : ''}
        </div>
      </div>
    `;
  }).join('');
}

// ─── FORM SUBMIT: SAVE PRODUCT (CREATE OR UPDATE) ───────────────────
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('productForm');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }
});

async function handleFormSubmit(e) {
  e.preventDefault();

  const saveBtn = document.getElementById('saveBtn');
  const saveHeaderBtn = document.getElementById('saveHeaderBtn');
  const saveBtnText = document.getElementById('saveBtnText');

  saveBtn.disabled = true;
  saveHeaderBtn.disabled = true;
  saveBtnText.textContent = 'Saving to Supabase…';

  try {
    // Collect values
    const id = document.getElementById('formProductId').value.trim();
    const name_en = document.getElementById('formNameEn').value.trim();
    const name_ar = document.getElementById('formNameAr').value.trim();
    const category = document.getElementById('formCategory').value;
    const basePrice = parseInt(document.getElementById('formPrice').value) || 0;
    const sort_order = parseInt(document.getElementById('formSortOrder').value) || 10;
    const is_featured = document.getElementById('formIsFeatured').checked;
    const is_customizable = document.getElementById('formIsCustomizable').checked;
    const is_visible = document.getElementById('formIsVisible').checked;
    const is_out_of_stock = document.getElementById('formIsOutOfStock').checked;
    const hasColorVariants = document.getElementById('formHasColorVariants').checked;
    const color_variants = hasColorVariants ? buildColorVariants() : {};

    // Discount price & discount badge toggle
    const hasDiscount = document.getElementById('formHasDiscount').checked;
    const discountPriceVal = parseInt(document.getElementById('formDiscountPrice').value) || null;
    const show_discount_badge = hasDiscount ? document.getElementById('formShowDiscountBadge').checked : false;

    let price = basePrice;
    let old_price = null;

    if (hasDiscount) {
      if (!discountPriceVal || discountPriceVal <= 0) {
        showToast('Please enter a discounted selling price or percentage.', 'error');
        switchTab('tab-basic');
        return;
      }
      if (discountPriceVal >= basePrice) {
        showToast('Discounted price must be less than the regular price.', 'error');
        switchTab('tab-basic');
        return;
      }
      price = discountPriceVal; // The active price customer pays
      old_price = basePrice;     // The original regular price crossed out
    }

    // Additional categories from selected pills
    const additional_categories = getSelectedExtraCategories();

    // Photos
    const orderedPhotos = hasColorVariants ? buildColorGroupedPhotoOrder() : currentPhotos.slice();
    const mainImage = orderedPhotos.length > 0 ? orderedPhotos[0] : '';
    const gallery = orderedPhotos.length > 1 ? orderedPhotos.slice(1) : [];
    const cover_photos = (mainImage && currentCoverPhotos.length > 1)
      ? [mainImage].concat(currentCoverPhotos.filter(u => u !== mainImage && orderedPhotos.includes(u)))
      : [];

    // Descriptions & dimensions & material (tags and custom notes removed!)
    const description_en = document.getElementById('formDescEn').value.trim();
    const description_ar = document.getElementById('formDescAr').value.trim();
    const dimensions_en = document.getElementById('formDimsEn').value.trim();
    const dimensions_ar = document.getElementById('formDimsAr').value.trim();
    const material_en = document.getElementById('formMaterialEn').value.trim() || MATERIAL_PRESETS.tanned_cowhide.en;
    const material_ar = document.getElementById('formMaterialAr').value.trim() || MATERIAL_PRESETS.tanned_cowhide.ar;

    if (!id) {
      showToast('Product ID is required.', 'error');
      switchTab('tab-basic');
      return;
    }

    if (!name_en || !name_ar) {
      showToast('Please provide both English and Arabic product names.', 'error');
      switchTab('tab-basic');
      return;
    }

    const payload = {
      name_en,
      name_ar,
      category,
      additional_categories,
      price,
      old_price,
      show_discount_badge,
      is_visible,
      sort_order,
      is_featured,
      is_customizable,
      is_out_of_stock,
      color_variants,
      image: mainImage,
      gallery,
      cover_photos,
      responsive_images: currentProductResponsiveImages,
      description_en,
      description_ar,
      dimensions_en,
      dimensions_ar,
      material_en,
      material_ar,
    };

    let error;

    if (editingProductId) {
      // UPDATE
      ({ error } = await supabaseClient
        .from('products')
        .update(payload)
        .eq('id', editingProductId));
    } else {
      // INSERT
      payload.id = id;
      ({ error } = await supabaseClient
        .from('products')
        .insert(payload));
    }

    if (error) {
      // Check if error is due to missing columns in DB
      if (error.message.includes('old_price') || error.message.includes('is_visible') || error.message.includes('show_discount_badge') || error.message.includes('is_out_of_stock') || error.message.includes('color_variants') || error.message.includes('responsive_images') || error.message.includes('cover_photos')) {
        // Fallback: remove those columns and save, while notifying user to run SQL
        delete payload.old_price;
        delete payload.is_visible;
        delete payload.show_discount_badge;
        delete payload.is_out_of_stock;
        delete payload.color_variants;
        delete payload.responsive_images;
        delete payload.cover_photos;
        
        let retryError;
        if (editingProductId) {
          ({ error: retryError } = await supabaseClient.from('products').update(payload).eq('id', editingProductId));
        } else {
          ({ error: retryError } = await supabaseClient.from('products').insert(payload));
        }

        if (!retryError) {
          showToast('Product saved without newer fields. Run database_expansion.sql in Supabase to enable all product settings.', 'warning');
          closeModal();
          await loadProducts();
          return;
        }
      }

      showToast('Save failed: ' + error.message, 'error');
      return;
    }

    showToast(editingProductId ? 'Product updated successfully! 🎉' : 'New product created! 🎉', 'success');
    closeModal();
    await loadProducts();
  } catch (err) {
    showToast('An unexpected error occurred: ' + err.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveHeaderBtn.disabled = false;
    saveBtnText.textContent = editingProductId ? 'Save Changes' : 'Add Product';
  }
}

// ─── UTILITIES & HELPERS ────────────────────────────────────────────
function resolveImageUrl(img) {
  if (!img) return '';
  if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('data:')) {
    return img;
  }
  // Local path relative to admin/ folder
  return '../' + img.replace(/^\/+/, '');
}

function showLoading(show) {
  const loading = document.getElementById('loadingState');
  const container = document.getElementById('productsContainer');
  if (loading) loading.style.display = show ? 'flex' : 'none';
  if (container) container.style.display = show ? 'none' : 'grid';
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-item ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✅' : type === 'warning' ? '⚠️' : '❌'}</span>
    <span class="toast-message">${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => toast.classList.add('visible'), 10);

  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 300);
  }, 4200);
}

function escapeHtml(str) {
  if (typeof str !== 'string') return str || '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJs(str) {
  if (typeof str !== 'string') return str || '';
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"');
}

// ==============================================================================
// ─── DASHBOARD SECTION SWITCHER ─────────────────────────────────────────────
// ==============================================================================
let currentDashboardSection = 'section-products';
let allOrders = [];
let currentOrderStatusFilter = 'all';
let currentOrderSearch = '';
let ordersLoaded = false;
let activeOrderId = null;

function switchDashboardSection(sectionId) {
  currentDashboardSection = sectionId;

  document.querySelectorAll('.admin-nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.section === sectionId);
  });

  document.querySelectorAll('.dashboard-section').forEach(sec => {
    sec.style.display = sec.id === sectionId ? 'block' : 'none';
  });

  const fab = document.querySelector('.mobile-fab');
  if (fab) {
    if (sectionId === 'section-products') {
      fab.style.display = 'flex';
      fab.setAttribute('onclick', 'openAddModal()');
      const label = fab.querySelector('.fab-label');
      if (label) label.textContent = 'New Product';
    } else if (sectionId === 'section-reviews') {
      fab.style.display = 'flex';
      fab.setAttribute('onclick', 'openAddReviewModal()');
      const label = fab.querySelector('.fab-label');
      if (label) label.textContent = 'New Review';
    } else if (sectionId === 'section-discounts') {
      fab.style.display = 'flex';
      fab.setAttribute('onclick', 'openAddDiscountModal()');
      const label = fab.querySelector('.fab-label');
      if (label) label.textContent = 'New Code';
    } else if (sectionId === 'section-categories') {
      fab.style.display = 'flex';
      fab.setAttribute('onclick', 'openAddCategoryModal()');
      const label = fab.querySelector('.fab-label');
      if (label) label.textContent = 'New Category';
    } else {
      fab.style.display = 'none';
    }
  }

  // Auto-load section data if first time
  if (sectionId === 'section-reviews' && allReviews.length === 0) {
    loadReviews();
  } else if (sectionId === 'section-discounts' && allDiscounts.length === 0) {
    loadDiscounts();
  } else if (sectionId === 'section-orders' && !ordersLoaded) {
    loadOrders();
  } else if (sectionId === 'section-content' && allWebsiteContent.length === 0) {
    loadWebsiteContent();
  } else if (sectionId === 'section-categories') {
    if (!categoriesLoaded) loadCategories();
    else renderCategoriesAdminList();
  }
}

async function loadOrders() {
  const loading = document.getElementById('ordersLoadingState');
  if (loading) loading.style.display = 'flex';
  try {
    const { data, error } = await supabaseClient.from('orders').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    allOrders = data || [];
    ordersLoaded = true;
    const badge = document.getElementById('navOrdersBadge');
    const pending = allOrders.filter(order => order.status === 'Pending').length;
    if (badge) { badge.textContent = pending; badge.style.display = pending ? 'inline-flex' : 'none'; }
    renderOrders();
  } catch (error) {
    showToast('Could not load orders: ' + error.message, 'error');
  } finally {
    if (loading) loading.style.display = 'none';
  }
}

function filterOrdersByStatus(status) {
  currentOrderStatusFilter = status;
  document.querySelectorAll('#orderStatusChips .chip').forEach(chip => chip.classList.toggle('active', chip.dataset.orderStatus === status));
  renderOrders();
}

function renderOrders() {
  const container = document.getElementById('ordersContainer');
  if (!container) return;
  const expandedOrderIds = new Set(
    Array.from(container.querySelectorAll('.order-admin-card-full'))
      .filter(card => {
        const details = card.querySelector('.order-admin-details');
        return details && !details.hidden;
      })
      .map(card => Number(card.dataset.orderId))
  );
  const search = document.getElementById('ordersSearchInput');
  currentOrderSearch = search ? search.value.trim().toLowerCase() : currentOrderSearch;
  const filtered = allOrders.filter(order => {
    const matchesStatus = currentOrderStatusFilter === 'all' || order.status === currentOrderStatusFilter;
    const matchesSearch = !currentOrderSearch || [order.order_number, order.customer_name, order.customer_phone, order.customer_secondary_phone]
      .some(value => String(value || '').toLowerCase().includes(currentOrderSearch));
    return matchesStatus && matchesSearch;
  });
  const count = document.getElementById('ordersCount');
  const empty = document.getElementById('ordersEmptyState');
  if (count) count.textContent = `Showing ${filtered.length} of ${allOrders.length} order${allOrders.length === 1 ? '' : 's'}`;
  if (empty) empty.style.display = filtered.length ? 'none' : 'block';
  container.innerHTML = filtered.map(order => {
    const isCustom = Boolean(order.is_custom_order);
    const customDetails = (order.custom_order_details && typeof order.custom_order_details === 'object') ? order.custom_order_details : {};
    const items = Array.isArray(order.items) ? order.items : [];
    const customImages = Array.isArray(customDetails.images) && customDetails.images.length
      ? customDetails.images.filter(Boolean)
      : items.map(i => i.image).filter(Boolean);
    const customPriceIsSaved = order.custom_price !== null && order.custom_price !== undefined;
    const baseProductTotal = isCustom ? (customPriceIsSaved ? Number(order.custom_price) : 0) : Number(order.product_total);
    const adminPercent = Number(order.admin_discount_percent) || 0;
    const adminDiscount = (isCustom && !customPriceIsSaved) ? 0 : (Number(order.admin_discount_amount) || Math.round(baseProductTotal * adminPercent / 100));
    const shippingIsSaved = order.shipping_fee !== null && order.shipping_fee !== undefined;
    const canCalculateGrand = shippingIsSaved && (!isCustom || customPriceIsSaved);
    const grand = canCalculateGrand ? Math.max(0, baseProductTotal - adminDiscount) + Number(order.shipping_fee) : null;
    const colorText = customDetails.color || '—';
    const colorHexMatch = colorText.match(/#[0-9A-Fa-f]{6}/);
    const colorDisplayHtml = colorHexMatch
      ? `<span class="order-custom-color-val"><span class="order-custom-color-dot" style="background:${escapeHtml(colorHexMatch[0])}"></span>${escapeHtml(colorText)}</span>`
      : escapeHtml(colorText);
    const itemHtml = isCustom
      ? `<div class="order-custom-request-box">
          ${customImages.length ? `<div class="order-custom-photos-grid">${customImages.map((imgUrl, idx) => `<button type="button" class="order-custom-photo-thumb" onclick="openImagePreview('${escapeJs(resolveImageUrl(imgUrl))}')" title="View photo ${idx + 1}"><img src="${escapeHtml(resolveImageUrl(imgUrl))}" alt="Custom order reference ${idx + 1}" loading="lazy" /></button>`).join('')}</div>` : '<p>No reference photos attached.</p>'}
          <div class="order-custom-specs-list">
            <div><span>Description</span><strong>${escapeHtml(customDetails.description || (items[0] && items[0].custom_note) || '—')}</strong></div>
            <div><span>Color</span><strong>${colorDisplayHtml}</strong></div>
            <div><span>Dimensions</span><strong>${escapeHtml(customDetails.dimensions || '—')}</strong></div>
            ${customDetails.notes ? `<div><span>Additional details</span><strong>${escapeHtml(customDetails.notes)}</strong></div>` : ''}
          </div>
        </div>`
      : items.map(item => {
          const itemCustomNote = String(item.custom_note || item.customNote || '').trim();
          const itemCustomImages = Array.isArray(item.custom_images)
            ? item.custom_images.filter(Boolean)
            : (Array.isArray(item.customImages) ? item.customImages.filter(Boolean) : []);
          const customPhotosHtml = itemCustomImages.length
            ? `<div class="order-admin-item-custom-photos">${itemCustomImages.map((imgUrl, idx) => `<button type="button" class="order-admin-item-custom-thumb" onclick="openImagePreview('${escapeJs(resolveImageUrl(imgUrl))}')" title="View attached photo ${idx + 1}"><img src="${escapeHtml(resolveImageUrl(imgUrl))}" alt="Attached custom photo ${idx + 1}" loading="lazy" /></button>`).join('')}</div>`
            : '';
          const hasCustomBlock = Boolean(itemCustomNote || itemCustomImages.length);
          return `<div class="order-admin-item">
          <img class="order-admin-item-image" src="${escapeHtml(resolveImageUrl(item.image || 'assets/images/placeholder-product-bag-01.jpg'))}" alt="${escapeHtml(item.name_en || item.name_ar || 'Product')}" loading="lazy" />
          <div class="order-admin-item-info"><strong>${escapeHtml(item.name_en || item.name_ar || item.id || 'Product')}</strong>${item.variant ? `<span>${escapeHtml(item.variant)}</span>` : ''}${hasCustomBlock ? `<span class="order-admin-item-custom">${itemCustomNote ? `✨ <b>Custom Request:</b> ${escapeHtml(itemCustomNote)}` : '📷 <b>Attached Photo(s):</b>'}${customPhotosHtml}</span>` : ''}<span>${Number(item.qty) || 0} × ${formatOrderMoney(item.unit_price)} EGP</span></div>
          <strong class="order-admin-item-total">${formatOrderMoney(Number(item.qty) * Number(item.unit_price))} EGP</strong>
        </div>`;
        }).join('');
    const hasCustomerDiscount = !isCustom && Number(order.discount_amount) > 0;
    const customerDiscountRow = hasCustomerDiscount
      ? `<div class="order-pricing-row"><span>Customer discount${order.discount_code ? ` · ${escapeHtml(order.discount_code)}` : ''}${Number(order.discount_percent) > 0 ? ` · ${formatOrderMoney(order.discount_percent)}%` : ''}</span><strong>−${formatOrderMoney(order.discount_amount)} EGP</strong></div>`
      : '';
    const hasSavedAdminCode = Boolean(order.admin_discount_code);
    const savedDiscountFeedback = hasSavedAdminCode
      ? `<span>✓ Code <strong>${escapeHtml(order.admin_discount_code)}</strong> applied (${formatOrderMoney(adminPercent)}% off products).</span><button type="button" class="btn-clear-discount-code" onclick="clearAdminOrderDiscount(${Number(order.id)}, this)">Remove</button>`
      : '';
    const hasSavedAdminDiscount = hasSavedAdminCode || adminPercent > 0;
    const paidIsSaved = order.paid_amount !== null && order.paid_amount !== undefined;
    const secondPaidIsSaved = order.second_paid_amount !== null && order.second_paid_amount !== undefined;
    const paid1Val = paidIsSaved ? Math.max(0, Number(order.paid_amount) || 0) : 0;
    const paid2Val = secondPaidIsSaved ? Math.max(0, Number(order.second_paid_amount) || 0) : 0;
    const paidAmountVal = paid1Val + paid2Val;
    const productsFinalAmount = Math.max(0, baseProductTotal - adminDiscount);
    const remainingProductAmount = Math.max(0, productsFinalAmount - paidAmountVal);
    const hasKnownProductPrice = !isCustom || customPriceIsSaved;
    const isTransactionComplete = hasKnownProductPrice && paidAmountVal >= productsFinalAmount && (productsFinalAmount > 0 || paidAmountVal > 0);
    const canSendWhatsApp = shippingIsSaved && (!isCustom || customPriceIsSaved);
    const grandMissingText = isCustom && !customPriceIsSaved
      ? 'Set product price & shipping fee to calculate'
      : 'Set shipping fee to calculate';
    const pricingSummaryTopHtml = isCustom
      ? `<label class="order-shipping-field order-custom-price-field">Product price (EGP)<input class="form-input" data-field="custom_price" type="number" min="0" step="0.01" placeholder="Enter price; blank means not set" value="${customPriceIsSaved ? escapeHtml(String(order.custom_price)) : ''}" oninput="updateOrderCardTotals(this.closest('.order-admin-card-full'))" /></label>
         <div class="order-pricing-row"><span>Product price</span><strong data-role="custom-product-price">${customPriceIsSaved ? formatOrderMoney(baseProductTotal) + ' EGP' : 'Set product price'}</strong></div>`
      : `<div class="order-pricing-row"><span>Original subtotal</span><strong>${formatOrderMoney(order.subtotal)} EGP</strong></div>
         ${customerDiscountRow}
         ${hasCustomerDiscount ? `<div class="order-pricing-row"><span>Product total after customer discount</span><strong>${formatOrderMoney(order.product_total)} EGP</strong></div>` : ''}`;
    const isExpanded = expandedOrderIds.has(Number(order.id));
    return `<article class="order-admin-card order-admin-card-full ${isCustom ? 'order-admin-card-custom' : ''}" data-order-id="${Number(order.id)}" data-validated-code="${escapeHtml(order.admin_discount_code || '')}" data-validated-percent="${hasSavedAdminCode ? escapeHtml(String(adminPercent)) : ''}">
      <header class="order-admin-card-top"><div>${isCustom ? '<span class="order-type-badge custom">🎨 Customized Order</span>' : ''}<strong>${escapeHtml(order.order_number)}</strong><span>${new Date(order.created_at).toLocaleString()}</span></div>
        <div class="order-top-statuses">
          <select class="order-status-select ${orderStatusClass(order.status)}" data-field="status" aria-label="Order status" onchange="onOrderStatusChange(this)">${['Pending', 'Accepted & In Progress', 'Ready for Shipment', 'Shipment Done', 'Cancelled'].map(status => `<option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select>
          <span class="order-transaction-status-badge ${isTransactionComplete ? 'complete' : 'pending'}" data-role="transaction-status-badge">${isTransactionComplete ? '🟢 Transaction Complete' : '🟡 Pending Transactions'}</span>
        </div>
      </header>
      <div class="order-card-collapsed-summary">
        <div><strong>${escapeHtml(order.customer_name || '')}</strong><span>${escapeHtml(order.customer_phone || '')}</span></div>
        <button type="button" class="order-expand-toggle ${isExpanded ? 'expanded' : ''}" aria-expanded="${isExpanded ? 'true' : 'false'}" aria-label="${isExpanded ? 'Hide order details' : 'Show order details'}" onclick="toggleOrderCardDetails(this)"><span>Details</span><span class="order-expand-arrow" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span></button>
      </div>
      <div class="order-admin-details" ${isExpanded ? '' : 'hidden'}>
      <section class="order-inline-section"><h4>Customer information</h4><div class="order-inline-grid">
        <label>Name<input class="form-input" data-field="customer_name" value="${escapeHtml(order.customer_name || '')}" /></label>
        <label>Phone<input class="form-input" data-field="customer_phone" value="${escapeHtml(order.customer_phone || '')}" /></label>
        <label>Secondary phone<input class="form-input" data-field="customer_secondary_phone" value="${escapeHtml(order.customer_secondary_phone || '')}" /></label>
        <label>City<input class="form-input" data-field="customer_city" value="${escapeHtml(order.customer_city || '')}" /></label>
        <label class="order-inline-full">Delivery address<textarea class="form-input" data-field="customer_address" rows="2">${escapeHtml(order.customer_address || '')}</textarea></label>
        <label class="order-inline-full">Customer notes<textarea class="form-input" data-field="customer_notes" rows="2">${escapeHtml(order.customer_notes || '')}</textarea></label>
        <label class="order-inline-full">Private admin comment<textarea class="form-input order-note-field" data-field="internal_note" rows="3" placeholder="Private reminder for the admin">${escapeHtml(order.internal_note || '')}</textarea></label>
      </div>
      <div class="order-info-save-row">
        <button type="button" class="btn-save-info-icon" onclick="saveOrderCard(${Number(order.id)})" title="Save changes" aria-label="Save changes">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
            <polyline points="17 21 17 13 7 13 7 21"></polyline>
            <polyline points="7 3 7 8 15 8"></polyline>
          </svg>
          <span>Save</span>
        </button>
      </div></section>
      <section class="order-inline-section"><h4>${isCustom ? `Customized product request <small>${customImages.length} photo${customImages.length === 1 ? '' : 's'}</small>` : `Products <small>${items.length} item${items.length === 1 ? '' : 's'}</small>`}</h4>${itemHtml || '<p>No product details saved.</p>'}</section>
      <section class="order-inline-section order-pricing-section"><h4>Pricing</h4>
        ${pricingSummaryTopHtml}
        <div class="order-admin-discount-toggle-wrap" ${hasSavedAdminDiscount ? 'hidden' : ''}>
          <button type="button" class="btn-show-admin-discount" onclick="toggleOrderAdminDiscountPanel(this)">🏷️ ＋ Add admin discount</button>
        </div>
        <div class="order-admin-discount-panel" ${hasSavedAdminDiscount ? '' : 'hidden'}>
          <div class="order-admin-discount-fields">
            <label>Admin discount code
              <div class="order-discount-code-input-group">
                <input class="form-input" data-field="admin_discount_code" value="${escapeHtml(order.admin_discount_code || '')}" placeholder="Enter discount code" style="text-transform:uppercase" oninput="onAdminDiscountCodeInput(this.closest('.order-admin-card-full'))" onkeydown="if(event.key==='Enter'){event.preventDefault();applyAdminOrderDiscountCode(${Number(order.id)}, this);}" />
                <button type="button" class="btn-apply-discount-code" onclick="applyAdminOrderDiscountCode(${Number(order.id)}, this)">Apply</button>
              </div>
            </label>
            <label>Admin discount (%)
              <input class="form-input" data-field="admin_discount_percent" type="number" min="0" max="100" step="0.01" value="${adminPercent || ''}" placeholder="0" oninput="onAdminDiscountPercentInput(this.closest('.order-admin-card-full'))" />
            </label>
          </div>
          <div class="order-discount-feedback ${hasSavedAdminCode ? 'success' : ''}" data-role="discount-feedback" aria-live="polite" ${hasSavedAdminCode ? '' : 'hidden'}>${savedDiscountFeedback}</div>
          <div class="order-pricing-row"><span>Admin discount amount</span><strong data-role="admin-discount-amount">${formatOrderMoney(adminDiscount)} EGP</strong></div>
        </div>
        <div class="order-pricing-row" data-role="discounted-product-total-row" ${adminDiscount > 0 || adminPercent > 0 ? '' : 'hidden'}><span>Products after all discounts</span><strong data-role="discounted-product-total">${isCustom && !customPriceIsSaved ? 'Set product price to calculate' : formatOrderMoney(Math.max(0, baseProductTotal - adminDiscount)) + ' EGP'}</strong></div>
      </section>
      <section class="order-inline-section"><h4>Payments</h4>
        <div class="order-payment-tracker">
          <div class="order-payment-inputs-grid">
            <label class="order-payment-paid-field">1st payment paid (EGP)
              <input class="form-input" data-field="paid_amount" type="number" min="0" step="0.01" placeholder="0" value="${paidIsSaved ? escapeHtml(String(order.paid_amount)) : ''}" oninput="updateOrderCardTotals(this.closest('.order-admin-card-full'))" />
            </label>
            <label class="order-payment-paid-field">2nd payment (Optional, EGP)
              <input class="form-input" data-field="second_paid_amount" type="number" min="0" step="0.01" placeholder="0 (Optional)" value="${secondPaidIsSaved ? escapeHtml(String(order.second_paid_amount)) : ''}" oninput="updateOrderCardTotals(this.closest('.order-admin-card-full'))" />
            </label>
          </div>
          <div class="order-payment-summary">
            <div class="order-pricing-row"><span>Total customer payment</span><strong data-role="total-paid-amount">${formatOrderMoney(paidAmountVal)} EGP</strong></div>
            <div class="order-pricing-row"><span>Products final amount (excl. shipping)</span><strong data-role="payment-products-total">${isCustom && !customPriceIsSaved ? 'Set product price to calculate' : formatOrderMoney(productsFinalAmount) + ' EGP'}</strong></div>
            <div class="order-pricing-row order-payment-remaining-row"><span>Remaining on products</span><strong data-role="remaining-amount">${isCustom && !customPriceIsSaved ? 'Set product price to calculate' : (remainingProductAmount === 0 && paidAmountVal > 0 ? '0 EGP (Paid in full)' : formatOrderMoney(remainingProductAmount) + ' EGP')}</strong></div>
          </div>
        </div>
        <div class="order-info-save-row">
          <button type="button" class="btn-save-info-icon" onclick="saveOrderCard(${Number(order.id)})" title="Save changes" aria-label="Save changes">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              <polyline points="17 21 17 13 7 13 7 21"></polyline>
              <polyline points="7 3 7 8 15 8"></polyline>
            </svg>
            <span>Save</span>
          </button>
        </div>
      </section>
      <section class="order-inline-section"><h4>Shipping fees</h4>
        <label class="order-shipping-field" style="margin-top:0">Shipping fee (EGP)<input class="form-input" data-field="shipping_fee" type="number" min="0" step="0.01" placeholder="Enter fee; blank means not set" value="${shippingIsSaved ? escapeHtml(String(order.shipping_fee)) : ''}" oninput="updateOrderCardTotals(this.closest('.order-admin-card-full'))" /></label>
        <div class="order-pricing-row order-grand-total"><span>Grand total</span><strong data-role="grand-total">${grand === null ? grandMissingText : formatOrderMoney(grand) + ' EGP'}</strong></div>
        <div class="order-pricing-row order-payment-remaining-row"><span>Remaining on total (incl. shipping)</span><strong data-role="remaining-grand-total">${grand === null ? grandMissingText : (Math.max(0, grand - paidAmountVal) === 0 && paidAmountVal > 0 ? '0 EGP (Paid in full)' : formatOrderMoney(Math.max(0, grand - paidAmountVal)) + ' EGP')}</strong></div>
      </section>
      <section class="order-inline-section"><h4>Message note for customer</h4><textarea class="form-input order-note-field" data-field="customer_message_note" rows="3" placeholder="Optional note appended to the WhatsApp message, such as production time">${escapeHtml(order.customer_message_note || '')}</textarea></section>
      <div class="order-status-quick-actions">
        <button type="button" class="btn-status-quick ready ${order.status === 'Ready for Shipment' ? 'is-current' : ''}" onclick="setOrderQuickStatus(${Number(order.id)}, 'Ready for Shipment')" ${order.status === 'Ready for Shipment' || order.status === 'Shipment Done' || order.status === 'Cancelled' ? 'disabled' : ''}>📦 ${order.status === 'Ready for Shipment' ? 'Ready for shipment ✓' : 'Ready for shipment'}</button>
        <button type="button" class="btn-status-quick done ${order.status === 'Shipment Done' ? 'is-current' : ''}" onclick="setOrderQuickStatus(${Number(order.id)}, 'Shipment Done')" ${order.status === 'Shipment Done' || order.status === 'Cancelled' ? 'disabled' : ''}>✅ ${order.status === 'Shipment Done' ? 'Shipment done ✓' : 'Shipment done'}</button>
      </div>
      <footer class="order-card-actions"><button type="button" class="btn-modal-save" onclick="saveOrderCard(${Number(order.id)})">Save changes</button>
        <button type="button" class="btn-delete-order" data-role="delete-order-btn" onclick="deleteCancelledOrder(${Number(order.id)}, this)" ${order.status === 'Cancelled' ? '' : 'hidden'}>🗑️ Delete order</button>
        ${canSendWhatsApp ? `<div class="order-wa-send-group"><select class="order-wa-lang-select" data-field="wa_lang" aria-label="WhatsApp message language"><option value="ar">عربي (مصري)</option><option value="en">English</option></select><button type="button" class="btn-add-primary" onclick="sendOrderConfirmationWhatsApp(${Number(order.id)})">Send Confirmation via WhatsApp</button></div>` : `<span class="order-wa-hint">${isCustom ? 'Save a product price and shipping fee to enable WhatsApp confirmation.' : 'Save a shipping fee to enable WhatsApp confirmation.'}</span>`}</footer>
      </div>
    </article>`;
  }).join('');
}

function toggleOrderAdminDiscountPanel(button) {
  const card = button && button.closest('.order-admin-card-full');
  if (!card) return;
  const toggleWrap = card.querySelector('.order-admin-discount-toggle-wrap');
  const panel = card.querySelector('.order-admin-discount-panel');
  if (toggleWrap) toggleWrap.hidden = true;
  if (panel) {
    panel.hidden = false;
    const codeInput = panel.querySelector('[data-field="admin_discount_code"]');
    if (codeInput) codeInput.focus();
  }
}

function toggleOrderCardDetails(button) {
  const card = button.closest('.order-admin-card-full');
  const details = card && card.querySelector('.order-admin-details');
  if (!details) return;
  details.hidden = !details.hidden;
  const expanded = !details.hidden;
  button.setAttribute('aria-expanded', String(expanded));
  button.setAttribute('aria-label', expanded ? 'Hide order details' : 'Show order details');
  button.classList.toggle('expanded', expanded);
}

function orderStatusClass(status) {
  return 'status-' + String(status || '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
}

function setOrderStatusAppearance(select) {
  select.className = 'order-status-select ' + orderStatusClass(select.value);
}

function onOrderStatusChange(select) {
  setOrderStatusAppearance(select);
  const card = select.closest('.order-admin-card-full');
  const deleteBtn = card && card.querySelector('[data-role="delete-order-btn"]');
  if (deleteBtn) {
    deleteBtn.hidden = select.value !== 'Cancelled';
  }
}

async function deleteCancelledOrder(id, buttonEl) {
  const order = allOrders.find(item => Number(item.id) === Number(id));
  if (!order) return;
  if (!confirm(`Permanently delete order #${order.order_number}? This cannot be undone.`)) return;
  if (buttonEl) {
    buttonEl.disabled = true;
    buttonEl.textContent = 'Deleting…';
  }
  try {
    const { error } = await supabaseClient.from('orders').delete().eq('id', Number(id));
    if (error) throw error;
    allOrders = allOrders.filter(item => Number(item.id) !== Number(id));
    const pendingBadge = document.getElementById('navOrdersBadge');
    const pendingCount = allOrders.filter(item => item.status === 'Pending').length;
    if (pendingBadge) {
      pendingBadge.textContent = pendingCount;
      pendingBadge.style.display = pendingCount ? 'inline-flex' : 'none';
    }
    renderOrders();
    showToast(`Order #${order.order_number} permanently deleted.`, 'success');
  } catch (err) {
    showToast('Could not delete order: ' + err.message, 'error');
    if (buttonEl) {
      buttonEl.disabled = false;
      buttonEl.textContent = '🗑️ Delete order';
    }
  }
}

function getOrderCardBaseProductTotal(card, order) {
  if (order && order.is_custom_order) {
    const customInput = card ? card.querySelector('[data-field="custom_price"]') : null;
    const raw = customInput ? customInput.value : (order.custom_price !== null && order.custom_price !== undefined ? String(order.custom_price) : '');
    if (raw === '' || raw === null || raw === undefined) return { hasPrice: false, amount: 0 };
    return { hasPrice: true, amount: Math.max(0, Number(raw) || 0) };
  }
  return { hasPrice: true, amount: Number(order ? order.product_total : 0) || 0 };
}

function updateOrderCardTotals(card) {
  if (!card) return;
  const order = allOrders.find(item => Number(item.id) === Number(card.dataset.orderId));
  if (!order) return;
  const { hasPrice, amount: baseTotal } = getOrderCardBaseProductTotal(card, order);
  const customPriceEl = card.querySelector('[data-role="custom-product-price"]');
  if (customPriceEl) {
    customPriceEl.textContent = hasPrice ? formatOrderMoney(baseTotal) + ' EGP' : 'Set product price';
  }
  const percent = Math.min(100, Math.max(0, Number(card.querySelector('[data-field="admin_discount_percent"]').value) || 0));
  const discount = hasPrice ? Math.round(baseTotal * percent / 100) : 0;
  const productTotal = Math.max(0, baseTotal - discount);
  const shippingValue = card.querySelector('[data-field="shipping_fee"]').value;
  const grand = (!hasPrice || shippingValue === '') ? null : productTotal + Math.max(0, Number(shippingValue) || 0);
  card.querySelector('[data-role="admin-discount-amount"]').textContent = formatOrderMoney(discount) + ' EGP';
  const discountedRow = card.querySelector('[data-role="discounted-product-total-row"]');
  if (discountedRow) discountedRow.hidden = !(percent > 0 || discount > 0);
  card.querySelector('[data-role="discounted-product-total"]').textContent = hasPrice ? formatOrderMoney(productTotal) + ' EGP' : 'Set product price to calculate';
  const paymentProductsEl = card.querySelector('[data-role="payment-products-total"]');
  const remainingEl = card.querySelector('[data-role="remaining-amount"]');
  const totalPaidEl = card.querySelector('[data-role="total-paid-amount"]');
  const paidInput = card.querySelector('[data-field="paid_amount"]');
  const secondPaidInput = card.querySelector('[data-field="second_paid_amount"]');
  const paid1Val = Math.max(0, Number(paidInput ? paidInput.value : 0) || 0);
  const paid2Val = Math.max(0, Number(secondPaidInput ? secondPaidInput.value : 0) || 0);
  const paidVal = paid1Val + paid2Val;
  const remaining = Math.max(0, productTotal - paidVal);
  if (totalPaidEl) {
    totalPaidEl.textContent = formatOrderMoney(paidVal) + ' EGP';
  }
  if (paymentProductsEl) {
    paymentProductsEl.textContent = hasPrice ? formatOrderMoney(productTotal) + ' EGP' : 'Set product price to calculate';
  }
  if (remainingEl) {
    remainingEl.textContent = !hasPrice
      ? 'Set product price to calculate'
      : (remaining === 0 && paidVal > 0 ? '0 EGP (Paid in full)' : formatOrderMoney(remaining) + ' EGP');
  }
  const txBadge = card.querySelector('[data-role="transaction-status-badge"]');
  if (txBadge) {
    const isComplete = hasPrice && paidVal >= productTotal && (productTotal > 0 || paidVal > 0);
    txBadge.className = 'order-transaction-status-badge ' + (isComplete ? 'complete' : 'pending');
    txBadge.textContent = isComplete ? '🟢 Transaction Complete' : '🟡 Pending Transactions';
  }
  const grandMissingText = !hasPrice ? 'Set product price & shipping fee to calculate' : 'Set shipping fee to calculate';
  card.querySelector('[data-role="grand-total"]').textContent = grand === null ? grandMissingText : formatOrderMoney(grand) + ' EGP';
  const remainingGrandEl = card.querySelector('[data-role="remaining-grand-total"]');
  if (remainingGrandEl) {
    if (grand === null) {
      remainingGrandEl.textContent = grandMissingText;
    } else {
      const remainingTotal = Math.max(0, grand - paidVal);
      remainingGrandEl.textContent = remainingTotal === 0 && paidVal > 0
        ? '0 EGP (Paid in full)'
        : formatOrderMoney(remainingTotal) + ' EGP';
    }
  }
}

function showOrderDiscountFeedback(card, type, messageHtml) {
  const feedbackEl = card && card.querySelector('[data-role="discount-feedback"]');
  if (!feedbackEl) return;
  if (!type || !messageHtml) {
    feedbackEl.hidden = true;
    feedbackEl.className = 'order-discount-feedback';
    feedbackEl.innerHTML = '';
    return;
  }
  feedbackEl.className = 'order-discount-feedback ' + type;
  feedbackEl.innerHTML = messageHtml;
  feedbackEl.hidden = false;
}

async function validateAdminDiscountCode(rawCode, orderProductTotal) {
  const normalizedCode = String(rawCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    return { valid: false, reason: 'empty', message: 'Please enter a discount code first.' };
  }
  try {
    const { data: codeRow, error } = await supabaseClient
      .from('discount_codes')
      .select('*')
      .ilike('code', normalizedCode)
      .maybeSingle();
    if (error) {
      return { valid: false, reason: 'error', message: 'Could not verify discount code: ' + error.message };
    }
    if (!codeRow) {
      return { valid: false, reason: 'not_found', message: `Discount code "${normalizedCode}" does not exist.` };
    }
    if (codeRow.max_uses !== null && codeRow.max_uses !== undefined && Number(codeRow.used_count || 0) >= Number(codeRow.max_uses)) {
      return {
        valid: false,
        reason: 'usage_limit',
        message: `Code "${codeRow.code}" is invalid because it reached its maximum usage limit (${Number(codeRow.used_count || 0)}/${Number(codeRow.max_uses)} uses).`
      };
    }
    if (codeRow.valid_until && new Date(codeRow.valid_until) < new Date()) {
      return {
        valid: false,
        reason: 'expired',
        message: `Code "${codeRow.code}" expired on ${new Date(codeRow.valid_until).toLocaleString()}.`
      };
    }
    if (!codeRow.is_active) {
      return {
        valid: false,
        reason: 'inactive',
        message: `Code "${codeRow.code}" is currently inactive / disabled.`
      };
    }
    const minCartValue = Number(codeRow.min_cart_value || 0);
    const total = Number(orderProductTotal) || 0;
    if (minCartValue > 0 && total < minCartValue) {
      return {
        valid: false,
        reason: 'min_value',
        message: `Code "${codeRow.code}" requires a minimum products total of ${formatOrderMoney(minCartValue)} EGP (this order is ${formatOrderMoney(total)} EGP).`
      };
    }
    const percent = Number(codeRow.discount_percent);
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
      return { valid: false, reason: 'invalid_percent', message: `Code "${codeRow.code}" has an invalid discount percentage.` };
    }
    return {
      valid: true,
      code: codeRow.code,
      discount_percent: percent,
      min_cart_value: minCartValue
    };
  } catch (err) {
    return { valid: false, reason: 'error', message: 'Could not verify discount code: ' + err.message };
  }
}

function onAdminDiscountCodeInput(card) {
  if (!card) return;
  const codeInput = card.querySelector('[data-field="admin_discount_code"]');
  const typed = (codeInput ? codeInput.value : '').trim().toUpperCase();
  const validated = (card.dataset.validatedCode || '').toUpperCase();
  if (!typed || typed !== validated) {
    showOrderDiscountFeedback(card, '', '');
  }
}

function onAdminDiscountPercentInput(card) {
  if (!card) return;
  updateOrderCardTotals(card);
  const codeInput = card.querySelector('[data-field="admin_discount_code"]');
  const percentInput = card.querySelector('[data-field="admin_discount_percent"]');
  const validatedCode = card.dataset.validatedCode || '';
  const validatedPercent = Number(card.dataset.validatedPercent);
  const currentPercent = Number(percentInput ? percentInput.value : 0) || 0;
  if (validatedCode && currentPercent !== validatedPercent) {
    if (codeInput && codeInput.value.trim().toUpperCase() === validatedCode.toUpperCase()) {
      codeInput.value = '';
    }
    delete card.dataset.validatedCode;
    delete card.dataset.validatedPercent;
    showOrderDiscountFeedback(card, '', '');
  }
}

async function applyAdminOrderDiscountCode(id, triggerEl) {
  const card = (triggerEl && triggerEl.closest('.order-admin-card-full')) || document.querySelector(`.order-admin-card-full[data-order-id="${Number(id)}"]`);
  const order = allOrders.find(item => Number(item.id) === Number(id));
  if (!card || !order) return false;
  const codeInput = card.querySelector('[data-field="admin_discount_code"]');
  const percentInput = card.querySelector('[data-field="admin_discount_percent"]');
  const applyBtn = card.querySelector('.btn-apply-discount-code');
  if (!codeInput || !percentInput) return false;

  const { hasPrice, amount: baseProductTotal } = getOrderCardBaseProductTotal(card, order);
  if (order.is_custom_order && !hasPrice) {
    const msg = 'Please enter the product price first before applying a discount code.';
    showOrderDiscountFeedback(card, 'error', `<span>⚠️ ${escapeHtml(msg)}</span>`);
    showToast(msg, 'error');
    return false;
  }

  if (applyBtn) {
    applyBtn.disabled = true;
    applyBtn.textContent = 'Checking…';
  }
  try {
    const result = await validateAdminDiscountCode(codeInput.value, baseProductTotal);
    if (!result.valid) {
      showOrderDiscountFeedback(card, 'error', `<span>⚠️ ${escapeHtml(result.message)}</span>`);
      showToast(result.message, 'error');
      return false;
    }

    codeInput.value = result.code;
    percentInput.value = result.discount_percent;
    card.dataset.validatedCode = result.code;
    card.dataset.validatedPercent = String(result.discount_percent);
    updateOrderCardTotals(card);

    const adminDiscountAmount = Math.round(baseProductTotal * result.discount_percent / 100);
    const discountUpdates = {
      admin_discount_code: result.code,
      admin_discount_percent: result.discount_percent,
      admin_discount_amount: adminDiscountAmount,
      updated_at: new Date().toISOString()
    };
    if (order.is_custom_order) {
      discountUpdates.custom_price = baseProductTotal;
      discountUpdates.subtotal = baseProductTotal;
      discountUpdates.product_total = baseProductTotal;
    }
    const { error } = await supabaseClient.from('orders').update(discountUpdates).eq('id', Number(id));
    if (error) throw error;

    const index = allOrders.findIndex(item => Number(item.id) === Number(id));
    if (index >= 0) allOrders[index] = { ...allOrders[index], ...discountUpdates };

    showOrderDiscountFeedback(
      card,
      'success',
      `<span>✓ Code <strong>${escapeHtml(result.code)}</strong> applied (${formatOrderMoney(result.discount_percent)}% off products).</span><button type="button" class="btn-clear-discount-code" onclick="clearAdminOrderDiscount(${Number(order.id)}, this)">Remove</button>`
    );
    showToast(`Discount code ${result.code} (${result.discount_percent}%) applied.`, 'success');
    return true;
  } catch (err) {
    const msg = 'Could not apply discount code: ' + err.message;
    showOrderDiscountFeedback(card, 'error', `<span>⚠️ ${escapeHtml(msg)}</span>`);
    showToast(msg, 'error');
    return false;
  } finally {
    if (applyBtn) {
      applyBtn.disabled = false;
      applyBtn.textContent = 'Apply';
    }
  }
}

async function clearAdminOrderDiscount(id, triggerEl) {
  const card = (triggerEl && triggerEl.closest('.order-admin-card-full')) || document.querySelector(`.order-admin-card-full[data-order-id="${Number(id)}"]`);
  const order = allOrders.find(item => Number(item.id) === Number(id));
  if (!card || !order) return;
  const codeInput = card.querySelector('[data-field="admin_discount_code"]');
  const percentInput = card.querySelector('[data-field="admin_discount_percent"]');
  if (codeInput) codeInput.value = '';
  if (percentInput) percentInput.value = '';
  delete card.dataset.validatedCode;
  delete card.dataset.validatedPercent;
  updateOrderCardTotals(card);
  showOrderDiscountFeedback(card, '', '');
  try {
    const updates = {
      admin_discount_code: null,
      admin_discount_percent: 0,
      admin_discount_amount: 0,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabaseClient.from('orders').update(updates).eq('id', Number(id));
    if (error) throw error;
    const index = allOrders.findIndex(item => Number(item.id) === Number(id));
    if (index >= 0) allOrders[index] = { ...allOrders[index], ...updates };
    showToast('Admin discount removed.', 'success');
  } catch (err) {
    showToast('Could not remove discount: ' + err.message, 'error');
  }
}

async function saveOrderCard(id, whatsappWindow = null, waLang = 'ar') {
  const card = document.querySelector(`.order-admin-card-full[data-order-id="${Number(id)}"]`);
  const order = allOrders.find(item => Number(item.id) === Number(id));
  if (!card || !order) { if (whatsappWindow) whatsappWindow.close(); return false; }
  const get = field => card.querySelector(`[data-field="${field}"]`);
  const isCustom = Boolean(order.is_custom_order);
  const customPriceRaw = isCustom && get('custom_price') ? get('custom_price').value : '';
  const customPrice = isCustom ? (customPriceRaw === '' ? null : Number(customPriceRaw)) : null;
  if (isCustom && customPrice !== null && (!Number.isFinite(customPrice) || customPrice < 0)) {
    showToast('Product price must be zero or greater.', 'error');
    if (whatsappWindow) whatsappWindow.close();
    return false;
  }
  const effectiveProductTotal = isCustom ? (customPrice === null ? 0 : customPrice) : Number(order.product_total);

  const rawAdminCode = get('admin_discount_code').value.trim().toUpperCase();
  if (rawAdminCode && rawAdminCode !== (card.dataset.validatedCode || '').toUpperCase()) {
    if (isCustom && customPrice === null) {
      const msg = 'Please enter the product price first before applying a discount code.';
      showOrderDiscountFeedback(card, 'error', `<span>⚠️ ${escapeHtml(msg)}</span>`);
      showToast(msg, 'error');
      if (whatsappWindow) whatsappWindow.close();
      return false;
    }
    const validation = await validateAdminDiscountCode(rawAdminCode, effectiveProductTotal);
    if (!validation.valid) {
      showOrderDiscountFeedback(card, 'error', `<span>⚠️ ${escapeHtml(validation.message)}</span>`);
      showToast(validation.message, 'error');
      if (whatsappWindow) whatsappWindow.close();
      return false;
    }
    get('admin_discount_code').value = validation.code;
    get('admin_discount_percent').value = validation.discount_percent;
    card.dataset.validatedCode = validation.code;
    card.dataset.validatedPercent = String(validation.discount_percent);
    updateOrderCardTotals(card);
  }
  const adminPercent = Number(get('admin_discount_percent').value) || 0;
  const shippingValue = get('shipping_fee').value;
  const shippingFee = shippingValue === '' ? null : Number(shippingValue);
  const paidRaw = get('paid_amount') ? get('paid_amount').value : '';
  const paidAmount = paidRaw === '' ? null : Number(paidRaw);
  const secondPaidRaw = get('second_paid_amount') ? get('second_paid_amount').value : '';
  const secondPaidAmount = secondPaidRaw === '' ? null : Number(secondPaidRaw);
  if (paidAmount !== null && (!Number.isFinite(paidAmount) || paidAmount < 0)) {
    showToast('1st payment amount must be zero or greater.', 'error');
    if (whatsappWindow) whatsappWindow.close();
    return false;
  }
  if (secondPaidAmount !== null && (!Number.isFinite(secondPaidAmount) || secondPaidAmount < 0)) {
    showToast('2nd payment amount must be zero or greater.', 'error');
    if (whatsappWindow) whatsappWindow.close();
    return false;
  }
  if (!get('customer_name').value.trim() || !get('customer_phone').value.trim() || !get('customer_address').value.trim()) {
    showToast('Name, phone, and delivery address are required.', 'error');
    if (whatsappWindow) whatsappWindow.close();
    return false;
  }
  if (!Number.isFinite(adminPercent) || adminPercent < 0 || adminPercent > 100) {
    showToast('Admin discount must be between 0 and 100%.', 'error');
    if (whatsappWindow) whatsappWindow.close();
    return false;
  }
  if (shippingFee !== null && (!Number.isFinite(shippingFee) || shippingFee < 0)) {
    showToast('Shipping fee must be zero or greater.', 'error');
    if (whatsappWindow) whatsappWindow.close();
    return false;
  }
  const adminDiscountAmount = isCustom && customPrice === null
    ? 0
    : Math.round(effectiveProductTotal * adminPercent / 100);
  const totalPaidAmount = (paidAmount || 0) + (secondPaidAmount || 0);
  let nextStatus = get('status').value;
  const autoAccepted = order.status === 'Pending' && nextStatus === 'Pending' && totalPaidAmount > 0;
  if (autoAccepted) {
    nextStatus = 'Accepted & In Progress';
  }
  const updates = {
    customer_name: get('customer_name').value.trim(),
    customer_phone: get('customer_phone').value.trim(),
    customer_secondary_phone: get('customer_secondary_phone').value.trim() || null,
    customer_city: get('customer_city').value.trim() || null,
    customer_address: get('customer_address').value.trim(),
    customer_notes: get('customer_notes').value.trim() || null,
    admin_discount_code: get('admin_discount_code').value.trim().toUpperCase() || null,
    admin_discount_percent: adminPercent,
    admin_discount_amount: adminDiscountAmount,
    shipping_fee: shippingFee,
    paid_amount: paidAmount,
    second_paid_amount: secondPaidAmount,
    internal_note: get('internal_note').value,
    customer_message_note: get('customer_message_note').value,
    status: nextStatus,
    updated_at: new Date().toISOString()
  };
  if (isCustom) {
    updates.custom_price = customPrice;
    updates.subtotal = customPrice === null ? 0 : customPrice;
    updates.product_total = customPrice === null ? 0 : customPrice;
  }
  const saveButton = card.querySelector('.order-card-actions .btn-modal-save');
  if (saveButton) { saveButton.disabled = true; saveButton.textContent = 'Saving…'; }
  try {
    const { error } = await supabaseClient.from('orders').update(updates).eq('id', Number(id));
    if (error) throw error;
    const index = allOrders.findIndex(item => Number(item.id) === Number(id));
    if (index >= 0) allOrders[index] = { ...allOrders[index], ...updates };
    const pendingBadge = document.getElementById('navOrdersBadge');
    const pendingCount = allOrders.filter(item => item.status === 'Pending').length;
    if (pendingBadge) { pendingBadge.textContent = pendingCount; pendingBadge.style.display = pendingCount ? 'inline-flex' : 'none'; }
    renderOrders();
    showToast(
      autoAccepted
        ? 'Order saved and status automatically updated to Accepted & In Progress.'
        : 'Order updated successfully.',
      'success'
    );
    if (whatsappWindow) {
      const savedOrder = allOrders.find(item => Number(item.id) === Number(id));
      const phone = normalizeEgyptianWhatsAppPhone(savedOrder.customer_phone);
      if (!phone) { whatsappWindow.close(); showToast('The customer phone number is invalid.', 'error'); return false; }
      whatsappWindow.location.href = `https://wa.me/${phone}?text=${encodeURIComponent(buildOrderConfirmationMessage(savedOrder, waLang))}`;
    }
    return true;
  } catch (error) {
    if (whatsappWindow) whatsappWindow.close();
    showToast('Could not save order: ' + error.message, 'error');
    return false;
  } finally {
    if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'Save changes'; }
  }
}

async function setOrderQuickStatus(id, targetStatus) {
  const card = document.querySelector(`.order-admin-card-full[data-order-id="${Number(id)}"]`);
  if (!card) return;
  const select = card.querySelector('[data-field="status"]');
  if (select) {
    select.value = targetStatus;
    setOrderStatusAppearance(select);
  }
  await saveOrderCard(id);
}

function formatOrderMoney(value) {
  return (Number(value) || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function openOrderModal(id) {
  const order = allOrders.find(item => Number(item.id) === Number(id));
  if (!order) return;
  activeOrderId = Number(order.id);
  document.getElementById('orderModalTitle').textContent = order.order_number;
  document.getElementById('orderModalCreated').textContent = new Date(order.created_at).toLocaleString();
  const items = Array.isArray(order.items) ? order.items : [];
  const itemRows = items.map(item => {
    const itemCustomNote = String(item.custom_note || item.customNote || '').trim();
    const itemCustomImages = Array.isArray(item.custom_images)
      ? item.custom_images.filter(Boolean)
      : (Array.isArray(item.customImages) ? item.customImages.filter(Boolean) : []);
    const customPhotosHtml = itemCustomImages.length
      ? `<div class="order-admin-item-custom-photos">${itemCustomImages.map((imgUrl, idx) => `<button type="button" class="order-admin-item-custom-thumb" onclick="openImagePreview('${escapeJs(resolveImageUrl(imgUrl))}')" title="View attached photo ${idx + 1}"><img src="${escapeHtml(resolveImageUrl(imgUrl))}" alt="Attached custom photo ${idx + 1}" loading="lazy" /></button>`).join('')}</div>`
      : '';
    const hasCustomBlock = Boolean(itemCustomNote || itemCustomImages.length);
    return `<div class="order-detail-item"><div><strong>${escapeHtml(item.name_en || item.name_ar || item.id || 'Product')}</strong>${item.variant ? `<small>Option: ${escapeHtml(item.variant)}</small>` : ''}${hasCustomBlock ? `<small class="order-admin-item-custom">${itemCustomNote ? `✨ <b>Custom Request:</b> ${escapeHtml(itemCustomNote)}` : '📷 <b>Attached Photo(s):</b>'}${customPhotosHtml}</small>` : ''}</div><span>${Number(item.qty) || 0} × ${formatOrderMoney(item.unit_price)} EGP</span></div>`;
  }).join('');
  const shippingIsSaved = order.shipping_fee !== null && order.shipping_fee !== undefined;
  const grand = shippingIsSaved ? Number(order.product_total) + Number(order.shipping_fee) : null;
  const body = document.getElementById('orderModalBody');
  body.innerHTML = `<input type="hidden" id="editOrderId" value="${Number(order.id)}" />
    <section class="order-detail-section"><h4>Customer information</h4><div class="order-edit-grid">
      <label>Name<input class="form-input" id="editCustomerName" required value="${escapeHtml(order.customer_name || '')}" /></label>
      <label>Phone<input class="form-input" id="editCustomerPhone" required value="${escapeHtml(order.customer_phone || '')}" /></label>
      <label>Secondary phone<input class="form-input" id="editCustomerSecondaryPhone" value="${escapeHtml(order.customer_secondary_phone || '')}" /></label>
      <label>City<input class="form-input" id="editCustomerCity" value="${escapeHtml(order.customer_city || '')}" /></label>
      <label class="order-edit-full">Delivery address<textarea class="form-input" id="editCustomerAddress" required rows="3">${escapeHtml(order.customer_address || '')}</textarea></label>
      <label class="order-edit-full">Customer notes<textarea class="form-input" id="editCustomerNotes" rows="3">${escapeHtml(order.customer_notes || '')}</textarea></label>
    </div></section>
    <section class="order-detail-section"><h4>Order items</h4>${itemRows || '<p>No item details.</p>'}</section>
    <section class="order-detail-section"><h4>Pricing</h4><div class="order-pricing-row"><span>Original subtotal</span><strong>${formatOrderMoney(order.subtotal)} EGP</strong></div>
      <div class="order-pricing-row"><span>Discount${order.discount_code ? ` (${escapeHtml(order.discount_code)})` : ''}</span><strong>−${formatOrderMoney(order.discount_amount)} EGP</strong></div>
      <div class="order-pricing-row"><span>Product total</span><strong>${formatOrderMoney(order.product_total)} EGP</strong></div>
      <label class="order-shipping-field">Shipping fee (EGP)<input class="form-input" id="editShippingFee" type="number" min="0" step="0.01" placeholder="Enter fee; leave blank if not set" value="${shippingIsSaved ? escapeHtml(String(order.shipping_fee)) : ''}" /></label>
      <div class="order-pricing-row order-grand-total"><span>Grand total</span><strong id="orderGrandTotal">${grand === null ? 'Set shipping fee to calculate' : formatOrderMoney(grand) + ' EGP'}</strong></div>
    </section>
    <section class="order-detail-section"><h4>Order status</h4><select class="form-input" id="editOrderStatus">${['Pending', 'Accepted & In Progress', 'Being Shipped', 'Done', 'Cancelled'].map(status => `<option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select></section>
    <section class="order-detail-section"><h4>Private internal note</h4><textarea class="form-input" id="editInternalNote" rows="4" placeholder="Private reminder for the admin">${escapeHtml(order.internal_note || '')}</textarea></section>
    <div class="order-wa-action" id="orderWhatsAppAction" style="${shippingIsSaved ? '' : 'display:none'}"><button type="button" class="btn-add-primary" onclick="sendOrderConfirmationWhatsApp(${Number(order.id)})">Send Confirmation to Customer via WhatsApp</button><small>Available after the shipping fee has been saved, including zero.</small></div>`;
  const shippingInput = document.getElementById('editShippingFee');
  shippingInput.addEventListener('input', () => {
    const totalEl = document.getElementById('orderGrandTotal');
    totalEl.textContent = shippingInput.value === '' ? 'Set shipping fee to calculate' : formatOrderMoney(Number(order.product_total) + Number(shippingInput.value)) + ' EGP';
  });
  document.getElementById('orderDetailModal').classList.add('open');
}

function closeOrderModal() {
  const modal = document.getElementById('orderDetailModal');
  if (modal) modal.classList.remove('open');
}

async function saveOrderEdits(event) {
  event.preventDefault();
  const id = Number(document.getElementById('editOrderId').value);
  const shippingValue = document.getElementById('editShippingFee').value;
  const shippingFee = shippingValue === '' ? null : Number(shippingValue);
  if (shippingFee !== null && (!Number.isFinite(shippingFee) || shippingFee < 0)) {
    showToast('Shipping fee must be zero or greater.', 'error');
    return;
  }
  const button = document.getElementById('saveOrderBtn');
  button.disabled = true;
  button.textContent = 'Saving…';
  const updates = {
    customer_name: document.getElementById('editCustomerName').value.trim(),
    customer_phone: document.getElementById('editCustomerPhone').value.trim(),
    customer_secondary_phone: document.getElementById('editCustomerSecondaryPhone').value.trim() || null,
    customer_city: document.getElementById('editCustomerCity').value.trim() || null,
    customer_address: document.getElementById('editCustomerAddress').value.trim(),
    customer_notes: document.getElementById('editCustomerNotes').value.trim() || null,
    shipping_fee: shippingFee,
    internal_note: document.getElementById('editInternalNote').value,
    status: document.getElementById('editOrderStatus').value,
    updated_at: new Date().toISOString()
  };
  try {
    const { error } = await supabaseClient.from('orders').update(updates).eq('id', id);
    if (error) throw error;
    const index = allOrders.findIndex(order => Number(order.id) === id);
    if (index !== -1) allOrders[index] = { ...allOrders[index], ...updates };
    const pendingBadge = document.getElementById('navOrdersBadge');
    const pendingOrders = allOrders.filter(order => order.status === 'Pending').length;
    if (pendingBadge) { pendingBadge.textContent = pendingOrders; pendingBadge.style.display = pendingOrders ? 'inline-flex' : 'none'; }
    renderOrders();
    showToast(
      autoAccepted
        ? 'Order saved and status automatically updated to Accepted & In Progress.'
        : 'Order updated successfully.',
      'success'
    );
    openOrderModal(id);
  } catch (error) {
    showToast('Could not save order: ' + error.message, 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'Save order';
  }
}

function normalizeEgyptianWhatsAppPhone(phone) {
  const raw = String(phone || '').trim();
  let digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) return digits;
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('01')) digits = '20' + digits.slice(1);
  else if (digits.startsWith('0')) digits = '20' + digits.slice(1);
  else if (digits.length === 10 && digits.startsWith('1')) digits = '20' + digits;
  return digits;
}

function buildOrderConfirmationMessage(order, lang = 'ar') {
  const isAr = lang === 'ar';
  const isCustom = Boolean(order.is_custom_order);
  const items = Array.isArray(order.items) ? order.items : [];
  const baseProductPrice = isCustom
    ? (order.custom_price !== null && order.custom_price !== undefined ? Number(order.custom_price) : Number(order.product_total) || 0)
    : Number(order.product_total) || 0;
  const adminPercent = Number(order.admin_discount_percent) || 0;
  const adminAmount = Number(order.admin_discount_amount) || Math.round(baseProductPrice * adminPercent / 100);
  const productAfterDiscounts = Math.max(0, baseProductPrice - adminAmount);
  const grandTotal = productAfterDiscounts + Number(order.shipping_fee || 0);
  const cur = isAr ? 'ج.م' : 'EGP';
  const addressLine = `${order.customer_address || ''}${order.customer_city ? (isAr ? '، ' : ', ') + order.customer_city : ''}`;
  const workshopNote = order.customer_message_note ? order.customer_message_note.trim() : '';

  if (isCustom) {
    const customDetails = (order.custom_order_details && typeof order.custom_order_details === 'object') ? order.custom_order_details : {};
    const desc = customDetails.description || (items[0] && items[0].custom_note) || '—';
    const color = customDetails.color || '—';
    const dims = customDetails.dimensions || '—';
    const extraNotes = customDetails.notes ? customDetails.notes.trim() : '';

    const lines = isAr ? [
      `أهلاً بيك يا ${order.customer_name}! 👋✨`,
      `نوّرتنا في *Zahra Leather Crafts* 🤎`,
      `راجعنا تفاصيل وصور القطعة المخصصة وجهزنا لك التسعير لطلبك رقم *#${order.order_number}*:`,
      '',
      '👤 *بيانات العميل والتوصيل*',
      `• الاسم: ${order.customer_name}`,
      `• رقم الموبايل: ${order.customer_phone}`,
      order.customer_secondary_phone ? `• رقم إضافي: ${order.customer_secondary_phone}` : null,
      `• عنوان التوصيل: ${addressLine}`,
      '',
      '🎨 *تفاصيل القطعة المخصصة*',
      `• الوصف: ${desc}`,
      `• اللون: ${color}`,
      `• المقاسات: ${dims}`,
      extraNotes ? `• تفاصيل إضافية: ${extraNotes}` : null,
      '',
      '💰 *تفاصيل الحساب*',
      `• سعر القطعة المخصصة: ${formatOrderMoney(baseProductPrice)} ${cur}`,
      adminAmount > 0 ? `• خصم${order.admin_discount_code ? ' (' + order.admin_discount_code + ')' : ''}${adminPercent > 0 ? ' · ' + formatOrderMoney(adminPercent) + '%' : ''}: −${formatOrderMoney(adminAmount)} ${cur}` : null,
      adminAmount > 0 ? `• سعر القطعة بعد الخصم: ${formatOrderMoney(productAfterDiscounts)} ${cur}` : null,
      `• مصاريف الشحن: ${formatOrderMoney(order.shipping_fee)} ${cur}`,
      `• *الإجمالي النهائي: ${formatOrderMoney(grandTotal)} ${cur}*`,
      workshopNote ? '' : null,
      workshopNote ? '📝 *ملاحظة من الورشة*' : null,
      workshopNote ? `• ${workshopNote}` : null,
      '',
      'مستنيين ردك بتأكيد الاوردر'
    ] : [
      `Hello ${order.customer_name}! 👋✨`,
      `Thank you so much for your custom request with *Zahra Leather Crafts* 🤎`,
      `We reviewed your design and prepared the details & pricing for your customized order *#${order.order_number}*:`,
      '',
      '👤 *Customer Details*',
      `• Name: ${order.customer_name}`,
      `• Phone: ${order.customer_phone}`,
      order.customer_secondary_phone ? `• Secondary phone: ${order.customer_secondary_phone}` : null,
      `• Delivery address: ${addressLine}`,
      '',
      '🎨 *Customized Piece Details*',
      `• Description: ${desc}`,
      `• Color: ${color}`,
      `• Dimensions: ${dims}`,
      extraNotes ? `• Extra notes: ${extraNotes}` : null,
      '',
      '💰 *Price Summary*',
      `• Piece price: ${formatOrderMoney(baseProductPrice)} ${cur}`,
      adminAmount > 0 ? `• Discount${order.admin_discount_code ? ' (' + order.admin_discount_code + ')' : ''}${adminPercent > 0 ? ' · ' + formatOrderMoney(adminPercent) + '%' : ''}: −${formatOrderMoney(adminAmount)} ${cur}` : null,
      adminAmount > 0 ? `• Piece price after discount: ${formatOrderMoney(productAfterDiscounts)} ${cur}` : null,
      `• Shipping fee: ${formatOrderMoney(order.shipping_fee)} ${cur}`,
      `• *Grand total: ${formatOrderMoney(grandTotal)} ${cur}*`,
      workshopNote ? '' : null,
      workshopNote ? '📝 *Workshop Note*' : null,
      workshopNote ? `• ${workshopNote}` : null,
      '',
      'Please reply to confirm your customized order so our artisans can start crafting it for you! 🤎✨'
    ];
    return lines.filter(line => line !== null && line !== undefined).join('\n');
  }

  const itemLines = items.flatMap(item => {
    const title = isAr ? (item.name_ar || item.name_en || item.id) : (item.name_en || item.name_ar || item.id);
    const line = `• ${title}${item.variant ? ' (' + item.variant + ')' : ''} — ${item.qty} × ${formatOrderMoney(item.unit_price)} ${cur} = ${formatOrderMoney(Number(item.qty) * Number(item.unit_price))} ${cur}`;
    const itemCustomNote = String(item.custom_note || item.customNote || '').trim();
    return itemCustomNote
      ? [line, `  ↳ ${isAr ? 'تخصيص' : 'Customization'}: ${itemCustomNote}`]
      : [line];
  });

  const lines = isAr ? [
    `أهلاً بيك يا ${order.customer_name}! 👋✨`,
    `نوّرتنا في *Zahra Leather Crafts* 🤎`,
    `دي تفاصيل طلبك رقم *#${order.order_number}* علشان نأكدها معاك قبل التجهيز:`,
    '',
    '👤 *بيانات العميل والتوصيل*',
    `• الاسم: ${order.customer_name}`,
    `• رقم الموبايل: ${order.customer_phone}`,
    order.customer_secondary_phone ? `• رقم إضافي: ${order.customer_secondary_phone}` : null,
    `• عنوان التوصيل: ${addressLine}`,
    order.customer_notes ? `• ملاحظاتك: ${order.customer_notes}` : null,
    '',
    '🛍️ *المنتجات المطلوبة*',
    ...itemLines,
    '',
    '💰 *تفاصيل الحساب*',
    `• المجموع قبل الخصم: ${formatOrderMoney(order.subtotal)} ${cur}`,
    Number(order.discount_amount) > 0 ? `• خصم الكود${order.discount_code ? ' (' + order.discount_code + ')' : ''}${Number(order.discount_percent) > 0 ? ' · ' + formatOrderMoney(order.discount_percent) + '%' : ''}: −${formatOrderMoney(order.discount_amount)} ${cur}` : null,
    adminAmount > 0 ? `• خصم إضافي${order.admin_discount_code ? ' (' + order.admin_discount_code + ')' : ''}${adminPercent > 0 ? ' · ' + formatOrderMoney(adminPercent) + '%' : ''}: −${formatOrderMoney(adminAmount)} ${cur}` : null,
    `• إجمالي المنتجات: ${formatOrderMoney(productAfterDiscounts)} ${cur}`,
    `• مصاريف الشحن: ${formatOrderMoney(order.shipping_fee)} ${cur}`,
    `• *الإجمالي النهائي: ${formatOrderMoney(grandTotal)} ${cur}*`,
    workshopNote ? '' : null,
    workshopNote ? '📝 *ملاحظة من الورشة*' : null,
    workshopNote ? `• ${workshopNote}` : null,
    '',
    'مستنيين ردك بتأكيد الاوردر'
  ] : [
    `Hello ${order.customer_name}! 👋✨`,
    `Thank you so much for ordering from *Zahra Leather Crafts* 🤎`,
    `Here are your order details for *#${order.order_number}* to confirm before we start preparing it:`,
    '',
    '👤 *Customer Details*',
    `• Name: ${order.customer_name}`,
    `• Phone: ${order.customer_phone}`,
    order.customer_secondary_phone ? `• Secondary phone: ${order.customer_secondary_phone}` : null,
    `• Delivery address: ${addressLine}`,
    order.customer_notes ? `• Notes: ${order.customer_notes}` : null,
    '',
    '🛍️ *Order Items*',
    ...itemLines,
    '',
    '💰 *Price Summary*',
    `• Original subtotal: ${formatOrderMoney(order.subtotal)} ${cur}`,
    Number(order.discount_amount) > 0 ? `• Your discount${order.discount_code ? ' (' + order.discount_code + ')' : ''}${Number(order.discount_percent) > 0 ? ' · ' + formatOrderMoney(order.discount_percent) + '%' : ''}: −${formatOrderMoney(order.discount_amount)} ${cur}` : null,
    adminAmount > 0 ? `• Extra discount${order.admin_discount_code ? ' (' + order.admin_discount_code + ')' : ''}${adminPercent > 0 ? ' · ' + formatOrderMoney(adminPercent) + '%' : ''}: −${formatOrderMoney(adminAmount)} ${cur}` : null,
    `• Products total: ${formatOrderMoney(productAfterDiscounts)} ${cur}`,
    `• Shipping fee: ${formatOrderMoney(order.shipping_fee)} ${cur}`,
    `• *Grand total: ${formatOrderMoney(grandTotal)} ${cur}*`,
    workshopNote ? '' : null,
    workshopNote ? '📝 *Workshop Note*' : null,
    workshopNote ? `• ${workshopNote}` : null,
    '',
    'Please reply to confirm your order so we can get started for you! 🤎✨'
  ];
  return lines.filter(line => line !== null && line !== undefined).join('\n');
}

function sendOrderConfirmationWhatsApp(id) {
  const order = allOrders.find(item => Number(item.id) === Number(id));
  if (!order || order.shipping_fee === null || order.shipping_fee === undefined) return;
  if (order.is_custom_order && (order.custom_price === null || order.custom_price === undefined)) return;
  const card = document.querySelector(`.order-admin-card-full[data-order-id="${Number(id)}"]`);
  const waLang = (card && card.querySelector('[data-field="wa_lang"]')?.value) || 'ar';
  const whatsappWindow = window.open('about:blank', '_blank');
  if (!whatsappWindow) {
    showToast('Allow pop-ups to open WhatsApp confirmation.', 'error');
    return;
  }
  saveOrderCard(id, whatsappWindow, waLang);
}

// ==============================================================================
// ─── 1. REVIEWS MANAGEMENT LOGIC ─────────────────────────────────────────────
// ==============================================================================
let allReviews = [];
let currentReviewStatusFilter = 'all';
let currentReviewSearch = '';

async function checkPendingReviewsBadge() {
  try {
    const { count, error } = await supabaseClient
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    if (!error && count !== null) {
      const badge = document.getElementById('navPendingReviewsBadge');
      if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-block' : 'none';
      }
    }
  } catch (e) {
    // Silent check
  }
}

async function loadReviews() {
  const loading = document.getElementById('reviewsLoadingState');
  const container = document.getElementById('reviewsContainer');
  const empty = document.getElementById('reviewsEmptyState');
  if (loading) loading.style.display = 'flex';
  if (container) container.style.display = 'none';
  if (empty) empty.style.display = 'none';

  try {
    const { data, error } = await supabaseClient
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      if (error.message.includes('not found') || error.message.includes('relation "public.reviews" does not exist')) {
        showToast('Reviews table not created yet. Please execute database_expansion.sql in Supabase SQL Editor.', 'warning');
      } else {
        showToast('Failed to load reviews: ' + error.message, 'error');
      }
      allReviews = [];
    } else {
      allReviews = data || [];
    }
    updateReviewCounts();
    renderReviews();

    // Sync homepage reviews section visibility toggle
    const { data: secSetting } = await supabaseClient
      .from('website_content')
      .select('image_url')
      .eq('id', 'homepage_reviews_enabled')
      .maybeSingle();
    const isReviewsVisible = !secSetting || secSetting.image_url !== 'false';
    const toggleEl = document.getElementById('toggleHomepageReviews');
    const statusText = document.getElementById('homepageReviewsStatusText');
    if (toggleEl) toggleEl.checked = isReviewsVisible;
    if (statusText) statusText.textContent = isReviewsVisible ? 'Visible on homepage & Reviews page' : 'Hidden from homepage & Reviews page';
  } catch (err) {
    console.error(err);
    showToast('Error loading reviews: ' + err.message, 'error');
  } finally {
    if (loading) loading.style.display = 'none';
  }
}

function updateReviewCounts() {
  const countAll = allReviews.length;
  const countPending = allReviews.filter(r => r.status === 'pending').length;
  const countApproved = allReviews.filter(r => r.status === 'approved').length;
  const countRejected = allReviews.filter(r => r.status === 'rejected').length;

  const elAll = document.getElementById('countReviewsAll');
  const elPending = document.getElementById('countReviewsPending');
  const elApproved = document.getElementById('countReviewsApproved');
  const elRejected = document.getElementById('countReviewsRejected');

  if (elAll) elAll.textContent = countAll;
  if (elPending) elPending.textContent = countPending;
  if (elApproved) elApproved.textContent = countApproved;
  if (elRejected) elRejected.textContent = countRejected;

  const badge = document.getElementById('navPendingReviewsBadge');
  if (badge) {
    badge.textContent = countPending;
    badge.style.display = countPending > 0 ? 'inline-block' : 'none';
  }
}

function filterReviewsByStatus(status) {
  currentReviewStatusFilter = status;
  document.querySelectorAll('#reviewStatusChips .chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.status === status);
  });
  renderReviews();
}

function renderReviews() {
  const container = document.getElementById('reviewsContainer');
  const empty = document.getElementById('reviewsEmptyState');
  const countEl = document.getElementById('reviewsCount');
  if (!container) return;

  let filtered = allReviews.filter(r => {
    if (currentReviewStatusFilter !== 'all' && r.status !== currentReviewStatusFilter) return false;
    if (currentReviewSearch) {
      const q = currentReviewSearch.toLowerCase();
      const n = (r.customer_name || '').toLowerCase();
      const c = (r.comment || '').toLowerCase();
      if (!n.includes(q) && !c.includes(q)) return false;
    }
    return true;
  });

  // Sort: approved items ordered by display_order ascending, then pending/rejected by created_at DESC
  filtered.sort((a, b) => {
    if (a.status === 'approved' && b.status === 'approved') {
      return (a.display_order ?? 10) - (b.display_order ?? 10);
    }
    return new Date(b.created_at) - new Date(a.created_at);
  });

  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${allReviews.length} reviews`;
  }

  if (filtered.length === 0) {
    container.style.display = 'none';
    if (empty) empty.style.display = 'block';
    return;
  }

  if (empty) empty.style.display = 'none';
  container.style.display = 'flex';

  container.innerHTML = filtered.map(r => {
    const starsHtml = Array.from({ length: 5 }, (_, i) => 
      `<span class="${i < r.rating ? 'star-filled' : 'star-empty'}">${i < r.rating ? '★' : '☆'}</span>`
    ).join('');

    const formattedDate = new Date(r.created_at).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const isPending = r.status === 'pending';
    const isApproved = r.status === 'approved';
    const isRejected = r.status === 'rejected';
    const photoVisible = r.show_image !== false;

    return `
      <div class="review-admin-card ${r.status}" id="review-card-${r.id}">
        <div class="review-card-top">
          <div class="review-author-group">
            <span class="review-author-name">${escapeHtml(r.customer_name)}</span>
            <span class="review-date-text">📅 ${formattedDate}</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <div class="review-stars-wrap">${starsHtml}</div>
            <span class="discount-status-pill ${r.status}">
              ${isPending ? '🟡 Pending' : isApproved ? '🟢 Approved' : '🔴 Rejected'}
            </span>
          </div>
        </div>

        <div class="review-content-body">
          ${r.image_url ? `
            <div class="review-product-photo-wrap" onclick="openImagePreview('${escapeJs(r.image_url)}')">
              <img src="${escapeHtml(r.image_url)}" alt="Customer Photo" onerror="this.src='../assets/images/placeholder-product-bag-01.jpg'" />
              ${!photoVisible ? '<span class="photo-hidden-badge">Photo Hidden</span>' : ''}
            </div>
          ` : ''}
          <div class="review-comment-text">"${escapeHtml(r.comment)}"</div>
        </div>

        <div class="review-card-footer">
          <div class="review-order-controls">
            <span>Display Order:</span>
            <input 
              type="number" 
              class="review-order-input" 
              value="${r.display_order ?? 10}" 
              min="1" 
              max="999" 
              onchange="updateReviewOrder('${r.id}', this.value)" 
              title="Lower numbers appear first on homepage"
            />
            <small style="color:var(--text-muted);">(1 = first)</small>
          </div>

          <div class="review-action-btns">
            ${r.image_url ? `
              <button type="button" class="btn-review-action btn-review-photo-toggle" onclick="toggleReviewPhoto('${r.id}', ${!photoVisible})">
                ${photoVisible ? '🚫 Hide Photo' : '👁️ Show Photo'}
              </button>
            ` : ''}

            ${!isApproved ? `
              <button type="button" class="btn-review-action btn-review-approve" onclick="setReviewStatus('${r.id}', 'approved')">
                ✓ Approve
              </button>
            ` : ''}

            ${!isRejected ? `
              <button type="button" class="btn-review-action btn-review-reject" onclick="setReviewStatus('${r.id}', 'rejected')">
                ✕ Reject
              </button>
            ` : ''}

            <button type="button" class="btn-review-action btn-review-photo-toggle" onclick="openEditReviewModal('${r.id}')" title="Edit review">
              ✏️ Edit
            </button>

            <button type="button" class="btn-review-action btn-review-delete" onclick="deleteReview('${r.id}')" title="Delete review">
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function setReviewStatus(id, newStatus) {
  try {
    const { error } = await supabaseClient
      .from('reviews')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      showToast('Failed to update status: ' + error.message, 'error');
      return;
    }

    const item = allReviews.find(r => r.id === id);
    if (item) item.status = newStatus;
    updateReviewCounts();
    renderReviews();
    showToast(newStatus === 'approved' ? 'Review approved! It is now live on the website.' : 'Review marked as rejected.', 'success');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function toggleReviewPhoto(id, show) {
  try {
    const { error } = await supabaseClient
      .from('reviews')
      .update({ show_image: show })
      .eq('id', id);

    if (error) {
      showToast('Failed to toggle photo: ' + error.message, 'error');
      return;
    }

    const item = allReviews.find(r => r.id === id);
    if (item) item.show_image = show;
    renderReviews();
    showToast(show ? 'Customer photo is now VISIBLE on public review' : 'Customer photo is now HIDDEN on public review', 'success');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function updateReviewOrder(id, orderVal) {
  const num = parseInt(orderVal) || 10;
  try {
    const { error } = await supabaseClient
      .from('reviews')
      .update({ display_order: num })
      .eq('id', id);

    if (error) {
      showToast('Failed to update order: ' + error.message, 'error');
      return;
    }

    const item = allReviews.find(r => r.id === id);
    if (item) item.display_order = num;
    showToast('Display order updated to #' + num, 'success');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function deleteReview(id) {
  if (!confirm('Are you sure you want to permanently delete this customer review?')) return;

  try {
    const { error } = await supabaseClient
      .from('reviews')
      .delete()
      .eq('id', id);

    if (error) {
      showToast('Delete failed: ' + error.message, 'error');
      return;
    }

    allReviews = allReviews.filter(r => r.id !== id);
    updateReviewCounts();
    renderReviews();
    showToast('Review deleted permanently.', 'success');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function toggleHomepageReviewsSection(isVisible) {
  const statusText = document.getElementById('homepageReviewsStatusText');
  if (statusText) statusText.textContent = isVisible ? 'Visible on homepage & Reviews page' : 'Hidden from homepage & Reviews page';

  try {
    const { error } = await supabaseClient
      .from('website_content')
      .upsert({
        id: 'homepage_reviews_enabled',
        section_name: 'Setting: Public Reviews Visibility',
        description: 'Internal setting',
        image_url: isVisible ? 'true' : 'false',
        default_url: 'true',
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

    if (error) {
      showToast('Failed to update reviews visibility setting: ' + error.message, 'error');
      return;
    }

    showToast(
      isVisible
        ? 'Reviews are now VISIBLE on the homepage and Reviews page.'
        : 'Reviews are now HIDDEN from the homepage and Reviews page.',
      'success'
    );
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

function openAddReviewModal() {
  document.getElementById('reviewModalTitle').textContent = 'Add Customer Review';
  document.getElementById('reviewFormId').value = '';
  document.getElementById('reviewCustomerName').value = '';
  document.getElementById('reviewLocation').value = '';
  document.getElementById('reviewRating').value = '5';
  document.getElementById('reviewStatus').value = 'approved';
  document.getElementById('reviewDisplayOrder').value = '10';
  document.getElementById('reviewComment').value = '';
  document.getElementById('reviewImageUrl').value = '';
  document.getElementById('reviewShowImage').checked = true;
  const status = document.getElementById('reviewImageUploadStatus');
  if (status) status.textContent = '';
  document.getElementById('reviewModal').classList.add('open');
}

function openEditReviewModal(id) {
  const r = allReviews.find(item => String(item.id) === String(id));
  if (!r) return;
  document.getElementById('reviewModalTitle').textContent = 'Edit Customer Review';
  document.getElementById('reviewFormId').value = r.id;
  document.getElementById('reviewCustomerName').value = r.customer_name || '';
  document.getElementById('reviewLocation').value = r.location || '';
  document.getElementById('reviewRating').value = String(r.rating || 5);
  document.getElementById('reviewStatus').value = r.status || 'approved';
  document.getElementById('reviewDisplayOrder').value = String(r.display_order ?? 10);
  document.getElementById('reviewComment').value = r.comment || '';
  document.getElementById('reviewImageUrl').value = r.image_url || '';
  document.getElementById('reviewShowImage').checked = r.show_image !== false;
  const status = document.getElementById('reviewImageUploadStatus');
  if (status) status.textContent = '';
  document.getElementById('reviewModal').classList.add('open');
}

function closeReviewModal() {
  const modal = document.getElementById('reviewModal');
  if (modal) modal.classList.remove('open');
}

async function handleReviewPhotoUpload(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const status = document.getElementById('reviewImageUploadStatus');
  if (status) status.textContent = 'Uploading…';
  try {
    const ext = file.name.split('.').pop() || 'jpg';
    const filePath = `admin-reviews/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error: uploadErr } = await supabaseClient.storage.from('review-images').upload(filePath, file, { upsert: true });
    if (uploadErr) throw uploadErr;
    const { data: pubData } = supabaseClient.storage.from('review-images').getPublicUrl(filePath);
    if (pubData && pubData.publicUrl) {
      document.getElementById('reviewImageUrl').value = pubData.publicUrl;
      if (status) status.textContent = 'Uploaded ✓';
    }
  } catch (err) {
    if (status) status.textContent = 'Upload failed';
    showToast('Photo upload failed: ' + err.message, 'error');
  } finally {
    input.value = '';
  }
}

async function saveReviewForm(e) {
  e.preventDefault();
  const btn = document.getElementById('saveReviewBtn');
  if (btn) btn.disabled = true;

  try {
    const existingId = document.getElementById('reviewFormId').value.trim();
    const customer_name = document.getElementById('reviewCustomerName').value.trim();
    const location = document.getElementById('reviewLocation').value.trim() || null;
    const rating = Math.max(1, Math.min(5, parseInt(document.getElementById('reviewRating').value, 10) || 5));
    const status = document.getElementById('reviewStatus').value || 'approved';
    const display_order = parseInt(document.getElementById('reviewDisplayOrder').value, 10) || 10;
    const comment = document.getElementById('reviewComment').value.trim();
    const image_url = document.getElementById('reviewImageUrl').value.trim() || null;
    const show_image = document.getElementById('reviewShowImage').checked;

    if (!customer_name || !comment) {
      showToast('Please enter customer name and review comment.', 'error');
      return;
    }

    const payload = { customer_name, location, rating, status, display_order, comment, image_url, show_image };

    if (existingId) {
      const { data, error } = await supabaseClient
        .from('reviews')
        .update(payload)
        .eq('id', existingId)
        .select()
        .single();
      if (error) throw error;
      const idx = allReviews.findIndex(r => String(r.id) === String(existingId));
      if (idx !== -1 && data) allReviews[idx] = data;
      showToast('Customer review updated!', 'success');
    } else {
      const { data, error } = await supabaseClient
        .from('reviews')
        .insert([payload])
        .select()
        .single();
      if (error) throw error;
      if (data) allReviews.unshift(data);
      showToast('Customer review added!', 'success');
    }

    updateReviewCounts();
    renderReviews();
    closeReviewModal();
  } catch (err) {
    showToast('Failed to save review: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

// ==============================================================================
// ─── 2. DISCOUNT CODES MANAGEMENT LOGIC ─────────────────────────────────────
// ==============================================================================
let allDiscounts = [];
let editingDiscountId = null;

async function loadDiscounts() {
  const loading = document.getElementById('discountsLoadingState');
  const tableWrap = document.getElementById('discountsTableWrap');
  const empty = document.getElementById('discountsEmptyState');
  if (loading) loading.style.display = 'flex';
  if (tableWrap) tableWrap.style.display = 'none';
  if (empty) empty.style.display = 'none';

  try {
    const { data, error } = await supabaseClient
      .from('discount_codes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      if (error.message.includes('not found') || error.message.includes('relation "public.discount_codes" does not exist')) {
        showToast('Discount codes table not created yet. Please execute database_expansion.sql in Supabase SQL Editor.', 'warning');
      } else {
        showToast('Failed to load discount codes: ' + error.message, 'error');
      }
      allDiscounts = [];
    } else {
      allDiscounts = data || [];
    }
    renderDiscounts();
  } catch (err) {
    console.error(err);
    showToast('Error loading discount codes: ' + err.message, 'error');
  } finally {
    if (loading) loading.style.display = 'none';
  }
}

function renderDiscounts() {
  const tbody = document.getElementById('discountsTableBody');
  const tableWrap = document.getElementById('discountsTableWrap');
  const empty = document.getElementById('discountsEmptyState');
  const countEl = document.getElementById('discountsCount');
  if (!tbody) return;

  const q = (document.getElementById('discountsSearchInput')?.value || '').trim().toUpperCase();
  const filtered = allDiscounts.filter(d => !q || (d.code && d.code.toUpperCase().includes(q)));

  if (countEl) countEl.textContent = `${filtered.length} of ${allDiscounts.length} Discount Codes`;

  if (filtered.length === 0) {
    if (tableWrap) tableWrap.style.display = 'none';
    if (empty) empty.style.display = 'block';
    return;
  }

  if (tableWrap) tableWrap.style.display = 'block';
  if (empty) empty.style.display = 'none';

  tbody.innerHTML = filtered.map(d => {
    const isActive = d.is_active;
    const isExpired = d.valid_until && new Date(d.valid_until) < new Date();

    let validityText = 'Permanent';
    if (d.valid_until) {
      const expDate = new Date(d.valid_until).toLocaleDateString();
      validityText = isExpired ? `⚠️ Expired (${expDate})` : `Until ${expDate}`;
    } else if (d.valid_days) {
      validityText = `${d.valid_days} Days`;
    }

    const minCartText = d.min_cart_value > 0 ? `${Number(d.min_cart_value).toLocaleString()} EGP` : 'None';
    const usageText = d.max_uses ? `${d.used_count || 0}/${d.max_uses}` : 'Unlimited';

    return `
      <tr>
        <td>
          <div class="discount-code-badge">
            <span>${escapeHtml(d.code)}</span>
          </div>
        </td>
        <td>
          <span class="discount-percent-pill">-${d.discount_percent}%</span>
        </td>
        <td><strong>${minCartText}</strong></td>
        <td><small style="color:${isExpired ? 'var(--danger)' : 'var(--text-muted)'}; font-weight:600;">${validityText}<br>Uses: ${usageText}</small></td>
        <td>
          <label class="toggle-switch toggle-switch-sm">
            <input type="checkbox" ${isActive && !isExpired ? 'checked' : ''} onchange="toggleDiscountActive('${d.id}', this.checked)" />
            <span class="slider"></span>
          </label>
        </td>
        <td style="text-align:right;">
          <div style="display:inline-flex; gap:6px;">
            <button type="button" class="btn-review-action btn-review-photo-toggle" onclick="openEditDiscountModal('${d.id}')" title="Edit">✏️ Edit</button>
            <button type="button" class="btn-review-action btn-review-delete" onclick="deleteDiscount('${d.id}')" title="Delete">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function openAddDiscountModal() {
  editingDiscountId = null;
  document.getElementById('discountModalTitle').textContent = 'New Discount Code';
  document.getElementById('discountForm').reset();
  document.getElementById('discountIsActiveInput').checked = true;
  document.getElementById('discountMaxUsesInput').value = '';
  document.getElementById('discountExpiryHint').textContent = 'Optional: code will expire after these many days';
  document.getElementById('discountModalBackdrop').classList.add('open');
  document.body.classList.add('modal-open');
}

function openEditDiscountModal(id) {
  const d = allDiscounts.find(item => item.id === id);
  if (!d) return;

  editingDiscountId = id;
  document.getElementById('discountModalTitle').textContent = 'Edit Discount Code';
  document.getElementById('discountCodeInput').value = d.code;
  document.getElementById('discountPercentInput').value = d.discount_percent;
  document.getElementById('discountMinValueInput').value = d.min_cart_value || '';
  document.getElementById('discountDaysInput').value = d.valid_days || '';
  document.getElementById('discountMaxUsesInput').value = d.max_uses || '';
  document.getElementById('discountIsActiveInput').checked = d.is_active;

  if (d.valid_until) {
    document.getElementById('discountExpiryHint').textContent = `Current expiration: ${new Date(d.valid_until).toLocaleString()}`;
  } else {
    document.getElementById('discountExpiryHint').textContent = 'Optional: code will expire after these many days';
  }

  document.getElementById('discountModalBackdrop').classList.add('open');
  document.body.classList.add('modal-open');
}

function closeDiscountModal() {
  document.getElementById('discountModalBackdrop').classList.remove('open');
  document.body.classList.remove('modal-open');
  editingDiscountId = null;
}

function handleDiscountBackdropClick(event) {
  if (event.target.id === 'discountModalBackdrop') {
    closeDiscountModal();
  }
}

async function handleDiscountFormSubmit(e) {
  e.preventDefault();
  const code = document.getElementById('discountCodeInput').value.trim().toUpperCase();
  const discount_percent = parseInt(document.getElementById('discountPercentInput').value) || 0;
  const min_cart_value = parseFloat(document.getElementById('discountMinValueInput').value) || 0;
  const valid_days = parseInt(document.getElementById('discountDaysInput').value) || null;
  const max_uses = parseInt(document.getElementById('discountMaxUsesInput').value) || null;
  const is_active = document.getElementById('discountIsActiveInput').checked;

  if (!code) {
    showToast('Code name is required', 'error');
    return;
  }

  if (discount_percent <= 0 || discount_percent > 100) {
    showToast('Discount percentage must be between 1 and 100%', 'error');
    return;
  }

  const payload = {
    code,
    discount_percent,
    min_cart_value,
    is_active,
    valid_days,
    max_uses
  };

  if (valid_days && valid_days > 0) {
    const d = new Date();
    d.setDate(d.getDate() + valid_days);
    payload.valid_until = d.toISOString();
  } else {
    payload.valid_until = null;
  }

  const saveBtn = document.getElementById('saveDiscountBtn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  try {
    let error;
    if (editingDiscountId) {
      ({ error } = await supabaseClient
        .from('discount_codes')
        .update(payload)
        .eq('id', editingDiscountId));
    } else {
      ({ error } = await supabaseClient
        .from('discount_codes')
        .insert(payload));
    }

    if (error) {
      if (error.message.includes('unique') || error.message.includes('duplicate key')) {
        showToast(`Discount code "${code}" already exists! Please choose a different code name.`, 'error');
      } else {
        showToast('Save failed: ' + error.message, 'error');
      }
      return;
    }

    showToast(editingDiscountId ? 'Discount code updated! 🎉' : 'New discount code created! 🎉', 'success');
    closeDiscountModal();
    await loadDiscounts();
  } catch (err) {
    showToast('Error saving code: ' + err.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Code';
  }
}

async function toggleDiscountActive(id, newStatus) {
  try {
    const { error } = await supabaseClient
      .from('discount_codes')
      .update({ is_active: newStatus })
      .eq('id', id);

    if (error) {
      showToast('Failed to update status: ' + error.message, 'error');
      return;
    }

    const item = allDiscounts.find(d => d.id === id);
    if (item) item.is_active = newStatus;
    showToast(`Code is now ${newStatus ? 'Active' : 'Deactivated'}`, 'success');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function deleteDiscount(id) {
  const d = allDiscounts.find(item => item.id === id);
  if (!confirm(`Are you sure you want to delete discount code "${d ? d.code : ''}"?`)) return;

  try {
    const { error } = await supabaseClient
      .from('discount_codes')
      .delete()
      .eq('id', id);

    if (error) {
      showToast('Delete failed: ' + error.message, 'error');
      return;
    }

    allDiscounts = allDiscounts.filter(item => item.id !== id);
    renderDiscounts();
    showToast('Discount code deleted.', 'success');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

// ==============================================================================
// ─── 3. WEBSITE CONTENT & IMAGES MANAGEMENT LOGIC ────────────────────────────
// ==============================================================================
let allWebsiteContent = [];
const pendingImageFiles = {};

async function loadWebsiteContent() {
  const loading = document.getElementById('contentLoadingState');
  const container = document.getElementById('contentContainer');
  if (loading) loading.style.display = 'flex';
  if (container) container.style.display = 'none';

  try {
    const { data, error } = await supabaseClient
      .from('website_content')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      if (error.message.includes('not found') || error.message.includes('relation "public.website_content" does not exist')) {
        showToast('website_content table not created yet. Please execute database_expansion.sql in Supabase SQL Editor.', 'warning');
      } else {
        showToast('Failed to load website content: ' + error.message, 'error');
      }
      allWebsiteContent = [];
    } else {
      allWebsiteContent = data || [];
    }

    // Ensure every category (including Men's and any newly added categories) has a Website Content entry
    const activeCats = allCategories.length ? allCategories : DEFAULT_ADMIN_CATEGORIES;
    const missingCatEntries = activeCats
      .filter(cat => !allWebsiteContent.some(item => item.id === `cat_${cat.id}`))
      .map(cat => ({
        id: `cat_${cat.id}`,
        section_name: `Category: ${cat.name_en}`,
        description: `${cat.name_en} card photo in the categories showcase`,
        image_url: cat.image || 'assets/images/placeholder-category-bags.jpg',
        default_url: cat.image || 'assets/images/placeholder-category-bags.jpg'
      }));

    if (missingCatEntries.length > 0) {
      const { error: syncErr } = await supabaseClient
        .from('website_content')
        .upsert(missingCatEntries, { onConflict: 'id' });
      if (!syncErr) {
        allWebsiteContent = allWebsiteContent.concat(missingCatEntries);
      }
    }

    renderWebsiteContent();
  } catch (err) {
    console.error(err);
    showToast('Error loading website content: ' + err.message, 'error');
  } finally {
    if (loading) loading.style.display = 'none';
  }
}

function renderWebsiteContent() {
  const container = document.getElementById('contentContainer');
  const countEl = document.getElementById('contentCount');

  const visibleItems = allWebsiteContent.filter(item => item.id !== 'homepage_reviews_enabled');
  if (countEl) countEl.textContent = `${visibleItems.length} Editable Website Image Locations`;
  if (!container) return;

  container.style.display = 'grid';

  container.innerHTML = visibleItems.map(item => {
    const currentImg = resolveImageUrl(item.image_url);

    return `
      <div class="content-image-card" id="content-card-${item.id}">
        <div class="content-card-header">
          <span class="content-card-title">${escapeHtml(item.section_name)}</span>
          <span class="content-card-desc">${escapeHtml(item.description || '')}</span>
        </div>

        <div class="content-image-preview-box">
          <img id="content-img-${item.id}" src="${escapeHtml(currentImg)}" alt="${escapeHtml(item.section_name)}" />
        </div>

        <div class="content-card-actions">
          <label class="btn-upload-site-img">
            <span>📷 Choose New Image</span>
            <input type="file" accept="image/*" onchange="handleContentFileSelected('${item.id}', this)" />
          </label>

          <div style="display:flex; gap:6px;">
            <button type="button" class="btn-reset-site-img" onclick="resetContentImage('${item.id}')" title="Reset back to original default image">
              Reset
            </button>
            <button type="button" class="btn-save-site-img" id="btn-save-content-${item.id}" onclick="saveContentImage('${item.id}')" disabled>
              Save Image
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function handleContentFileSelected(id, input) {
  const file = input.files && input.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('Please select a valid image file (JPG, PNG, WebP).', 'error');
    return;
  }

  if (file.size > 8 * 1024 * 1024) {
    showToast('Image file size must be less than 8MB.', 'error');
    return;
  }

  pendingImageFiles[id] = file;

  const imgEl = document.getElementById(`content-img-${id}`);
  if (imgEl) {
    const reader = new FileReader();
    reader.onload = e => { imgEl.src = e.target.result; };
    reader.readAsDataURL(file);
  }

  const saveBtn = document.getElementById(`btn-save-content-${id}`);
  if (saveBtn) {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Image';
    saveBtn.style.background = 'var(--success)';
  }
}

async function saveContentImage(id) {
  const file = pendingImageFiles[id];
  if (!file) return;

  const saveBtn = document.getElementById(`btn-save-content-${id}`);
  saveBtn.disabled = true;
  saveBtn.textContent = 'Uploading…';

  try {
    const ext = file.name.split('.').pop() || 'jpg';
    const cleanFileName = `site-${id}-${Date.now()}.${ext}`;

    let uploadBucket = 'site-images';
    let { data, error } = await supabaseClient.storage
      .from(uploadBucket)
      .upload(cleanFileName, file, { cacheControl: '31536000', upsert: true });

    if (error && (error.message.includes('not found') || error.message.includes('NoSuchBucket') || error.statusCode === '404')) {
      uploadBucket = STORAGE_BUCKET; // fallback to product-images
      ({ data, error } = await supabaseClient.storage
        .from(uploadBucket)
        .upload(cleanFileName, file, { cacheControl: '31536000', upsert: true }));
    }

    if (error) {
      showToast('Image upload failed: ' + error.message, 'error');
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Image';
      return;
    }

    const { data: { publicUrl } } = supabaseClient.storage
      .from(uploadBucket)
      .getPublicUrl(cleanFileName);

    const { error: dbError } = await supabaseClient
      .from('website_content')
      .update({ image_url: publicUrl, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (dbError) {
      showToast('Failed to update image reference: ' + dbError.message, 'error');
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Image';
      return;
    }

    delete pendingImageFiles[id];
    const item = allWebsiteContent.find(c => c.id === id);
    if (item) item.image_url = publicUrl;

    if (id.startsWith('cat_')) {
      const catId = id.replace(/^cat_/, '');
      await supabaseClient.from('categories').update({ image: publicUrl }).eq('id', catId);
      const catObj = allCategories.find(c => c.id === catId);
      if (catObj) catObj.image = publicUrl;
      if (categoriesLoaded) renderCategoriesAdminList();
    }

    saveBtn.textContent = 'Saved ✓';
    setTimeout(() => {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Save Image';
      saveBtn.style.background = 'var(--primary)';
    }, 2000);

    showToast('Website image updated! The change is now live on the website. 🎉', 'success');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Image';
  }
}

async function resetContentImage(id) {
  const item = allWebsiteContent.find(c => c.id === id);
  if (!item) return;

  if (!confirm(`Reset "${item.section_name}" back to its original default image?`)) return;

  try {
    const { error } = await supabaseClient
      .from('website_content')
      .update({ image_url: item.default_url, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      showToast('Reset failed: ' + error.message, 'error');
      return;
    }

    item.image_url = item.default_url;
    delete pendingImageFiles[id];
    if (id.startsWith('cat_')) {
      const catId = id.replace(/^cat_/, '');
      await supabaseClient.from('categories').update({ image: item.default_url }).eq('id', catId);
      const catObj = allCategories.find(c => c.id === catId);
      if (catObj) catObj.image = item.default_url;
      if (categoriesLoaded) renderCategoriesAdminList();
    }
    renderWebsiteContent();
    showToast('Reset to original default image.', 'success');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

function openImagePreview(url) {
  const modal = document.getElementById('imagePreviewModal');
  const img = document.getElementById('imagePreviewModalImg');
  if (modal && img) {
    img.src = url;
    modal.classList.add('open');
  }
}

// ─── CATEGORIES MANAGEMENT (ADD / REMOVE / REORDER) ────────────────
function syncCategorySelectors() {
  const list = allCategories.length ? allCategories : DEFAULT_ADMIN_CATEGORIES;

  // 1. Product filter chips (#categoryChips)
  const chipsContainer = document.getElementById('categoryChips');
  if (chipsContainer) {
    const fixedChips = `
      <button class="chip ${currentCategory === 'all' ? 'active' : ''}" data-category="all" onclick="filterByCategory('all')">
        All <span class="chip-count" id="countAll">0</span>
      </button>
      <button class="chip ${currentCategory === 'featured' ? 'active' : ''}" data-category="featured" onclick="filterByCategory('featured')">
        ⭐ Featured <span class="chip-count" id="countFeatured">0</span>
      </button>
      <button class="chip ${currentCategory === 'hidden' ? 'active' : ''}" data-category="hidden" onclick="filterByCategory('hidden')">
        🚫 Hidden <span class="chip-count" id="countHidden">0</span>
      </button>
    `;
    const dynamicChips = list.map(cat =>
      `<button class="chip ${currentCategory === cat.id ? 'active' : ''}" data-category="${escapeHtml(cat.id)}" onclick="filterByCategory('${escapeJs(cat.id)}')">${escapeHtml(cat.name_en)}</button>`
    ).join('');
    chipsContainer.innerHTML = fixedChips + dynamicChips;
    updateCategoryCounts();
  }

  // 2. Product modal primary category select (#formCategory)
  const formSelect = document.getElementById('formCategory');
  if (formSelect) {
    const prevVal = formSelect.value;
    formSelect.innerHTML = list.map(cat =>
      `<option value="${escapeHtml(cat.id)}">${escapeHtml(cat.name_en)}${cat.name_ar ? ' — ' + escapeHtml(cat.name_ar) : ''}</option>`
    ).join('');
    if (prevVal && list.some(c => c.id === prevVal)) {
      formSelect.value = prevVal;
    }
  }

  // 3. Product modal extra category pills (#extraCategoriesSelector)
  const extraContainer = document.getElementById('extraCategoriesSelector');
  if (extraContainer) {
    const selectedSet = new Set(getSelectedExtraCategories());
    extraContainer.innerHTML = list.map(cat =>
      `<button type="button" class="cat-pill ${selectedSet.has(cat.id) ? 'selected' : ''}" data-cat="${escapeHtml(cat.id)}" onclick="toggleExtraCategoryPill(this)">${escapeHtml(cat.name_en)}</button>`
    ).join('');
  }
}

async function loadCategories() {
  const loading = document.getElementById('categoriesLoadingState');
  if (loading) loading.style.display = 'flex';
  try {
    const { data, error } = await supabaseClient
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      if (error.message && (error.message.includes('not found') || error.message.includes('does not exist'))) {
        allCategories = DEFAULT_ADMIN_CATEGORIES.map(c => ({ ...c }));
      } else {
        throw error;
      }
    } else if (data && data.length > 0) {
      allCategories = data;
    } else {
      allCategories = DEFAULT_ADMIN_CATEGORIES.map(c => ({ ...c }));
    }
    categoriesLoaded = true;
    syncCategorySelectors();
    renderCategoriesAdminList();
  } catch (err) {
    console.warn('loadCategories fallback:', err);
    if (!allCategories.length) allCategories = DEFAULT_ADMIN_CATEGORIES.map(c => ({ ...c }));
    syncCategorySelectors();
    renderCategoriesAdminList();
  } finally {
    if (loading) loading.style.display = 'none';
  }
}

function renderCategoriesAdminList() {
  const container = document.getElementById('categoriesListContainer');
  const countEl = document.getElementById('categoriesCount');
  if (!container) return;

  const list = allCategories.length ? allCategories : DEFAULT_ADMIN_CATEGORIES;
  if (countEl) countEl.textContent = `${list.length} Categor${list.length === 1 ? 'y' : 'ies'} (Ordered)`;

  container.innerHTML = list.map((cat, idx) => {
    const productCount = allProducts.filter(p => p.category === cat.id || (Array.isArray(p.additional_categories) && p.additional_categories.includes(cat.id))).length;
    const imgSrc = resolveImageUrl(cat.image || 'assets/images/placeholder-category-bags.jpg');
    const isVisible = cat.is_visible !== false;
    return `
      <article class="category-admin-card ${isVisible ? '' : 'is-hidden'}" data-category-id="${escapeHtml(cat.id)}">
        <div class="category-admin-order-btns">
          <button type="button" onclick="moveCategoryOrder(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Move up" aria-label="Move ${escapeHtml(cat.name_en)} up">↑</button>
          <span class="category-order-num">#${idx + 1}</span>
          <button type="button" onclick="moveCategoryOrder(${idx}, 1)" ${idx === list.length - 1 ? 'disabled' : ''} title="Move down" aria-label="Move ${escapeHtml(cat.name_en)} down">↓</button>
        </div>
        <img class="category-admin-thumb" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(cat.name_en)}" loading="lazy" />
        <div class="category-admin-info">
          <div class="category-admin-names">
            <strong>${escapeHtml(cat.name_en)}</strong>
            <span class="category-admin-ar">${escapeHtml(cat.name_ar || '')}</span>
            ${!isVisible ? '<span class="category-hidden-badge">🚫 Hidden</span>' : ''}
          </div>
          <div class="category-admin-meta">
            <span class="category-slug-badge">${escapeHtml(cat.id)}</span>
            <span>${productCount} product${productCount === 1 ? '' : 's'}</span>
          </div>
        </div>
        <div class="category-admin-actions">
          <label class="toggle-switch toggle-switch-sm" title="${isVisible ? 'Visible on website (click to hide)' : 'Hidden from website (click to show)'}">
            <input type="checkbox" ${isVisible ? 'checked' : ''} onchange="toggleCategoryVisibility('${escapeJs(cat.id)}', this.checked)" />
            <span class="slider"></span>
          </label>
          <button type="button" class="btn-review-action btn-review-photo-toggle" onclick="openEditCategoryModal('${escapeJs(cat.id)}')" title="Edit category">✏️ Edit</button>
          <button type="button" class="btn-review-action btn-delete-order" onclick="deleteCategory('${escapeJs(cat.id)}')" title="Remove category">🗑️ Remove</button>
        </div>
      </article>
    `;
  }).join('');
}

async function moveCategoryOrder(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= allCategories.length) return;
  const moved = allCategories.splice(index, 1)[0];
  allCategories.splice(target, 0, moved);
  allCategories.forEach((cat, idx) => { cat.sort_order = (idx + 1) * 10; });

  renderCategoriesAdminList();
  syncCategorySelectors();

  try {
    const updates = allCategories.map(cat =>
      supabaseClient.from('categories').upsert({
        id: cat.id,
        slug: cat.slug || cat.id,
        name_en: cat.name_en,
        name_ar: cat.name_ar,
        description_en: cat.description_en || '',
        description_ar: cat.description_ar || '',
        image: cat.image || 'assets/images/placeholder-category-bags.jpg',
        sort_order: cat.sort_order
      }, { onConflict: 'id' })
    );
    const results = await Promise.all(updates);
    const failed = results.find(r => r.error);
    if (failed && failed.error) throw failed.error;
    showToast('Category order updated.', 'success');
  } catch (err) {
    showToast('Could not save category order: ' + err.message, 'error');
  }
}

function openAddCategoryModal() {
  document.getElementById('catModalTitle').textContent = 'Add Category';
  document.getElementById('catFormOriginalId').value = '';
  document.getElementById('catNameEn').value = '';
  document.getElementById('catNameAr').value = '';
  const idInput = document.getElementById('catIdInput');
  idInput.value = '';
  idInput.readOnly = false;
  const maxOrder = allCategories.reduce((m, c) => Math.max(m, Number(c.sort_order) || 0), 0);
  document.getElementById('catSortOrder').value = maxOrder + 10;
  document.getElementById('catDescEn').value = '';
  document.getElementById('catDescAr').value = '';
  document.getElementById('catImageUrl').value = 'assets/images/placeholder-category-bags.jpg';
  currentCategoryResponsiveImages = {};
  const visCheck = document.getElementById('catIsVisible');
  if (visCheck) visCheck.checked = true;
  const status = document.getElementById('catImageUploadStatus');
  if (status) status.textContent = '';
  document.getElementById('categoryModal').classList.add('open');
}

function openEditCategoryModal(id) {
  const cat = allCategories.find(c => c.id === id);
  if (!cat) return;
  document.getElementById('catModalTitle').textContent = 'Edit Category';
  document.getElementById('catFormOriginalId').value = cat.id;
  document.getElementById('catNameEn').value = cat.name_en || '';
  document.getElementById('catNameAr').value = cat.name_ar || '';
  const idInput = document.getElementById('catIdInput');
  idInput.value = cat.id;
  idInput.readOnly = true;
  document.getElementById('catSortOrder').value = Number(cat.sort_order) || 10;
  document.getElementById('catDescEn').value = cat.description_en || '';
  document.getElementById('catDescAr').value = cat.description_ar || '';
  document.getElementById('catImageUrl').value = cat.image || '';
  currentCategoryResponsiveImages = (cat.responsive_images && typeof cat.responsive_images === 'object')
    ? { ...cat.responsive_images }
    : {};
  const visCheck = document.getElementById('catIsVisible');
  if (visCheck) visCheck.checked = cat.is_visible !== false;
  const status = document.getElementById('catImageUploadStatus');
  if (status) status.textContent = '';
  document.getElementById('categoryModal').classList.add('open');
}

function closeCategoryModal() {
  const modal = document.getElementById('categoryModal');
  if (modal) modal.classList.remove('open');
}

function onCategoryNameEnInput() {
  const originalId = document.getElementById('catFormOriginalId').value;
  if (originalId) return; // keep existing ID immutable
  const nameEn = document.getElementById('catNameEn').value.trim();
  const slug = nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  document.getElementById('catIdInput').value = slug;
}

async function handleCategoryPhotoUpload(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const status = document.getElementById('catImageUploadStatus');
  if (status) status.textContent = 'Uploading…';
  try {
    const ext = file.name.split('.').pop() || 'jpg';
    const filePath = `categories/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error: uploadErr } = await supabaseClient.storage.from('site-images').upload(filePath, file, { cacheControl: '31536000', upsert: true });
    if (uploadErr) throw uploadErr;
    const { data: pubData } = supabaseClient.storage.from('site-images').getPublicUrl(filePath);
    if (pubData && pubData.publicUrl) {
      document.getElementById('catImageUrl').value = pubData.publicUrl;
      const generated = await createResponsiveVariantsFromFile(file, [400, 800, 1200], 0.88);
      if (generated && generated.variants) {
        const basePath = filePath.replace(/\.[^.]+$/, '');
        const entry = { w: generated.origW, h: generated.origH };
        for (const [sizeKey, varInfo] of Object.entries(generated.variants)) {
          const variantPath = `${basePath}-${sizeKey}.${varInfo.ext}`;
          const { error: varErr } = await supabaseClient.storage.from('site-images').upload(variantPath, varInfo.blob, {
            cacheControl: '31536000',
            upsert: true,
            contentType: varInfo.blob.type
          });
          if (!varErr) {
            const { data: varPub } = supabaseClient.storage.from('site-images').getPublicUrl(variantPath);
            if (varPub && varPub.publicUrl) entry[sizeKey] = varPub.publicUrl;
          }
        }
        if (Object.keys(entry).length > 2) {
          currentCategoryResponsiveImages[pubData.publicUrl] = entry;
        }
      }
      if (status) status.textContent = 'Uploaded ✓';
    }
  } catch (err) {
    if (status) status.textContent = 'Upload failed';
    showToast('Photo upload failed: ' + err.message, 'error');
  } finally {
    input.value = '';
  }
}

async function saveCategoryForm(e) {
  e.preventDefault();
  const btn = document.getElementById('saveCategoryBtn');
  if (btn) btn.disabled = true;

  try {
    const originalId = document.getElementById('catFormOriginalId').value.trim();
    const id = (originalId || document.getElementById('catIdInput').value.trim().toLowerCase()).replace(/[^a-z0-9\-_]/g, '');
    const name_en = document.getElementById('catNameEn').value.trim();
    const name_ar = document.getElementById('catNameAr').value.trim();
    const sort_order = parseInt(document.getElementById('catSortOrder').value, 10) || 10;
    const description_en = document.getElementById('catDescEn').value.trim();
    const description_ar = document.getElementById('catDescAr').value.trim();
    const image = document.getElementById('catImageUrl').value.trim() || 'assets/images/placeholder-category-bags.jpg';
    const visCheck = document.getElementById('catIsVisible');
    const is_visible = visCheck ? visCheck.checked : true;

    if (!id || !name_en || !name_ar) {
      showToast('Please enter ID, English name, and Arabic name.', 'error');
      return;
    }

    if (!originalId && allCategories.some(c => c.id === id)) {
      showToast(`Category ID "${id}" already exists.`, 'error');
      return;
    }

    const payload = { id, slug: id, name_en, name_ar, description_en, description_ar, image, responsive_images: currentCategoryResponsiveImages, sort_order, is_visible };
    let { error } = await supabaseClient.from('categories').upsert(payload, { onConflict: 'id' });
    if (error && error.message && error.message.includes('responsive_images')) {
      delete payload.responsive_images;
      ({ error } = await supabaseClient.from('categories').upsert(payload, { onConflict: 'id' }));
    }
    if (error) throw error;

    await supabaseClient.from('website_content').upsert({
      id: `cat_${id}`,
      section_name: `Category: ${name_en}`,
      description: `${name_en} card photo in the categories showcase`,
      image_url: image,
      default_url: image,
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' });
    if (allWebsiteContent.length > 0) loadWebsiteContent();

    await loadCategories();
    closeCategoryModal();
    showToast(originalId ? 'Category updated!' : 'Category added!', 'success');
  } catch (err) {
    showToast('Failed to save category: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function toggleCategoryVisibility(id, isVisible) {
  try {
    const { error } = await supabaseClient
      .from('categories')
      .update({ is_visible: isVisible })
      .eq('id', id);

    if (error) {
      showToast('Failed to update visibility: ' + error.message, 'error');
      renderCategoriesAdminList();
      return;
    }

    const cat = allCategories.find(c => c.id === id);
    if (cat) cat.is_visible = isVisible;
    renderCategoriesAdminList();
    showToast(
      isVisible
        ? `Category "${cat ? cat.name_en : id}" is now visible on the website.`
        : `Category "${cat ? cat.name_en : id}" and its products are now hidden from the website.`,
      'success'
    );
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
    renderCategoriesAdminList();
  }
}

async function deleteCategory(id) {
  const cat = allCategories.find(c => c.id === id);
  const name = cat ? cat.name_en : id;
  const usedCount = allProducts.filter(p => p.category === id).length;
  const msg = usedCount > 0
    ? `Remove category "${name}"? (${usedCount} product(s) currently have it as primary category — they won't be deleted, just uncategorized from this tab.)`
    : `Remove category "${name}"?`;
  if (!confirm(msg)) return;

  try {
    const { error } = await supabaseClient.from('categories').delete().eq('id', id);
    if (error) throw error;
    await supabaseClient.from('website_content').delete().eq('id', `cat_${id}`);
    allWebsiteContent = allWebsiteContent.filter(c => c.id !== `cat_${id}`);
    if (allWebsiteContent.length > 0) renderWebsiteContent();
    allCategories = allCategories.filter(c => c.id !== id);
    if (currentCategory === id) currentCategory = 'all';
    syncCategorySelectors();
    renderCategoriesAdminList();
    showToast(`Category "${name}" removed.`, 'success');
  } catch (err) {
    showToast('Failed to remove category: ' + err.message, 'error');
  }
}

