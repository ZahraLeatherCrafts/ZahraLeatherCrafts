/**
 * Zahra Leather Crafts — Product Detail Page Controller
 * Alexandria, Egypt
 */

(function () {
  'use strict';

  let currentProduct = null;
  let currentQty = 1;
  let selectedCustomEntries = [];
  let customPreviewUrls = [];
  let cachedRelatedProductIds = null;

  function initProductPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id') || 'prod-bag-01';

    currentProduct = PRODUCTS.find(function (p) { return p.id === productId; }) || PRODUCTS[0];

    renderProductDetails();
    setupGallery();
    setupQuantitySelector();
    setupLivePersonalizationPreview();
    setupCustomPhotoUploader();
    setupAddToCartAndCheckoutButtons();
    renderRelatedProducts();

    window.addEventListener('zahra:langchange', function () {
      renderProductDetails();
      updateTotalPriceDisplay();
      renderRelatedProducts();
    });

    window.addEventListener('zahra:productsloaded', function () {
      const live = PRODUCTS.find(function (p) { return p.id === productId; });
      if (live) {
        currentProduct = live;
        cachedRelatedProductIds = null;
        renderProductDetails();
        setupGallery();
        renderRelatedProducts();
        updateTotalPriceDisplay();
      }
    });
  }

  function renderProductDetails() {
    if (!currentProduct) return;

    const lang = window.ZahraApp.currentLang;
    const isAr = lang === 'ar';
    const dict = TRANSLATIONS[lang];
    const currency = isAr ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en;

    const name = isAr ? currentProduct.name_ar : currentProduct.name_en;
    const desc = isAr ? currentProduct.description_ar : currentProduct.description_en;
    const material = (isAr ? currentProduct.material_ar : currentProduct.material_en) ||
      (isAr ? 'جلد بقري مدبوغ طبيعي ١٠٠٪' : '100% Genuine Tanned Cowhide Leather');
    const dimensions = isAr ? currentProduct.dimensions_ar : currentProduct.dimensions_en;
    const customNote = isAr ? currentProduct.customizationNote_ar : currentProduct.customizationNote_en;
    const isOutOfStock = currentProduct.is_out_of_stock === true || currentProduct.isOutOfStock === true;

    // Title & Price
    const titleEl = document.getElementById('detailProductTitle');
    const priceEl = document.getElementById('detailProductPrice');
    const descEl = document.getElementById('detailProductDesc');
    const matEl = document.getElementById('detailMaterial');
    const dimEl = document.getElementById('detailDimensions');
    const customNoteEl = document.getElementById('detailCustomNote');
    const breadcrumbCurrent = document.getElementById('detailBreadcrumbCurrent');

    if (titleEl) titleEl.textContent = name;
    const hasDiscount = (currentProduct.old_price && Number(currentProduct.old_price) > Number(currentProduct.price)) ||
                        (currentProduct.oldPrice && Number(currentProduct.oldPrice) > Number(currentProduct.price));
    const oldPriceVal = currentProduct.old_price || currentProduct.oldPrice;
    const showDiscountBadge = hasDiscount && (currentProduct.show_discount_badge !== false && currentProduct.showDiscountBadge !== false);
    const discountPct = hasDiscount ? Math.round((1 - Number(currentProduct.price) / Number(oldPriceVal)) * 100) : 0;

    if (priceEl) {
      priceEl.innerHTML = `${currentProduct.price} <span class="currency" style="font-size: 1.1rem; font-weight: 600;">${currency}</span>` +
        (hasDiscount ? ` <span class="old-price-crossed"><span class="old-price-num">${oldPriceVal}</span> ${currency}</span>` : '') +
        (showDiscountBadge && discountPct > 0 ? ` <span class="discount-pill-detail">-${discountPct}%</span>` : '');
    }
    if (descEl) descEl.textContent = desc;
    if (matEl) matEl.textContent = material;
    if (dimEl) dimEl.textContent = dimensions;
    if (customNoteEl) customNoteEl.textContent = customNote;
    if (breadcrumbCurrent) breadcrumbCurrent.textContent = name;

    const addToCartBtn = document.getElementById('detailAddToCartBtn');
    if (addToCartBtn) {
      addToCartBtn.disabled = isOutOfStock;
      addToCartBtn.classList.toggle('is-out-of-stock', isOutOfStock);
      const addToCartLabel = addToCartBtn.querySelector('[data-i18n="addToCart"]');
      if (addToCartLabel) addToCartLabel.textContent = isOutOfStock ? dict.outOfStock : dict.addToCart;
    }

    updateTotalPriceDisplay();

    // Document Title
    document.title = `${name} — ${isAr ? SITE_CONFIG.brandName_ar : SITE_CONFIG.brandName_en}`;
  }

  function setupGallery() {
    const mainImg = document.getElementById('detailMainImage');
    const thumbsRow = document.getElementById('detailThumbsRow');
    if (!mainImg || !thumbsRow || !currentProduct) return;

    const colorBox = document.getElementById('productColorVariants');
    const variants = currentProduct.color_variants || currentProduct.colorVariants || {};
    const rawImages = [currentProduct.image].concat(Array.isArray(currentProduct.gallery) ? currentProduct.gallery : []).filter(Boolean);
    const variantPhotos = color => {
      const entry = variants[color];
      const photos = Array.isArray(entry) ? entry.slice() : (entry && Array.isArray(entry.photos) ? entry.photos.slice() : []);
      if (entry && !Array.isArray(entry) && entry.main && !photos.includes(entry.main)) photos.unshift(entry.main);
      return photos;
    };
    const colorForImage = {};
    const orderedVariantGroups = Object.keys(variants).map((color, colorIndex) => {
      const entry = variants[color];
      const photos = variantPhotos(color).filter(Boolean);
      const main = photos.includes(currentProduct.image)
        ? currentProduct.image
        : (entry && !Array.isArray(entry) && entry.main && photos.includes(entry.main) ? entry.main : photos[0]);
      const explicitOrder = entry && !Array.isArray(entry) && typeof entry.order === 'number'
        ? entry.order
        : Number.MAX_SAFE_INTEGER;
      photos.forEach(photo => { colorForImage[photo] = color; });
      return { color, colorIndex, explicitOrder, main, photos, rank: rawImages.indexOf(main) };
    });
    orderedVariantGroups.sort((a, b) =>
      (a.explicitOrder - b.explicitOrder) ||
      ((a.rank < 0 ? Number.MAX_SAFE_INTEGER : a.rank) - (b.rank < 0 ? Number.MAX_SAFE_INTEGER : b.rank)) ||
      (a.colorIndex - b.colorIndex)
    );
    const orderedVariantImages = orderedVariantGroups.flatMap(group => group.main
      ? [group.main].concat(group.photos.filter(photo => photo !== group.main))
      : group.photos);
    const coverBelongsToColor = !!(currentProduct.image && colorForImage[currentProduct.image]);
    const groupedImages = (currentProduct.image && !coverBelongsToColor ? [currentProduct.image] : []).concat(orderedVariantImages, rawImages);
    const allImages = groupedImages.filter((img, i, arr) => img && arr.indexOf(img) === i);
    const mainSrc = allImages[0] || currentProduct.image;
    const respMap = currentProduct.responsive_images || currentProduct.responsiveImages || {};
    const applyDetailMainAttrs = function (srcUrl) {
      delete mainImg.dataset.originalSrc;
      delete mainImg.dataset.enhancedFor;
      delete mainImg.dataset.queuedFor;
      delete mainImg.dataset.origNaturalW;
      const entry = respMap && srcUrl ? respMap[srcUrl] : null;
      if (entry && entry.w && (entry.w800 || entry.w1200)) {
        const candidates = [];
        if (entry.w800 && Number(entry.w) > 800) candidates.push(`${entry.w800} 800w`);
        if (entry.w1200 && Number(entry.w) > 1200) candidates.push(`${entry.w1200} 1200w`);
        if (candidates.length) {
          candidates.push(`${srcUrl} ${Number(entry.w)}w`);
          mainImg.srcset = candidates.join(', ');
          mainImg.sizes = '(max-width: 900px) 94vw, 560px';
        } else {
          mainImg.removeAttribute('srcset');
          mainImg.removeAttribute('sizes');
        }
      } else {
        mainImg.removeAttribute('srcset');
        mainImg.removeAttribute('sizes');
      }
      mainImg.src = srcUrl;
      if (window.ZahraApp && typeof window.ZahraApp.enhanceCardImages === 'function') {
        const wrap = mainImg.closest('.product-main-image');
        if (wrap) window.ZahraApp.enhanceCardImages(wrap);
      }
    };
    mainImg.decoding = 'async';
    mainImg.fetchPriority = 'high';
    applyDetailMainAttrs(mainSrc);
    mainImg.alt = currentProduct.name_en;

    const galleryImages = allImages;

    thumbsRow.innerHTML = galleryImages.map(function (imgSrc, idx) {
      const thumbAttrs = (window.ZahraApp && typeof window.ZahraApp.buildResponsiveImageAttrs === 'function')
        ? window.ZahraApp.buildResponsiveImageAttrs(imgSrc, respMap, '80px')
        : '';
      return `
        <div class="thumb-item ${idx === 0 ? 'active' : ''}" data-src="${imgSrc}" data-color="${colorForImage[imgSrc] || ''}">
          <img src="${imgSrc}"${thumbAttrs} alt="Thumbnail ${idx + 1}" width="80" height="80" decoding="async" loading="lazy" />
        </div>
      `;
    }).join('');

    thumbsRow.querySelectorAll('.thumb-item').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        thumbsRow.querySelectorAll('.thumb-item').forEach(function (t) { t.classList.remove('active'); });
        thumb.classList.add('active');
          if (thumb.dataset.color && colorBox) {
            colorBox.querySelectorAll('.product-color-swatch').forEach(function (swatch) {
              swatch.classList.toggle('active', swatch.dataset.color === thumb.dataset.color);
            });
          }
        const newSrc = thumb.getAttribute('data-src');
        mainImg.style.opacity = '0.4';
        setTimeout(function () {
          applyDetailMainAttrs(newSrc);
          mainImg.style.opacity = '1';
        }, 150);
      });
    });

    if (colorBox) {
      const colors = Object.keys(variants).filter(color => variantPhotos(color).length);
      colorBox.hidden = colors.length === 0;
      const firstGalleryColor = orderedVariantGroups.length ? orderedVariantGroups[0].color : colors[0];
      colorBox.innerHTML = colors.map(function (color, idx) {
        const entry = variants[color];
        const hex = entry && !Array.isArray(entry) && entry.hex ? entry.hex : swatchColor(color, idx);
        return `<button type="button" class="product-color-swatch ${color === firstGalleryColor ? 'active' : ''}" data-color="${color}" title="${color}" aria-label="${color}"><span style="background:${hex}"></span><em>${color}</em></button>`;
      }).join('');
      colorBox.querySelectorAll('.product-color-swatch').forEach(function (button) {
        button.addEventListener('click', function () {
          const photos = variantPhotos(button.dataset.color);
          const entry = variants[button.dataset.color];
          const firstPhoto = entry && !Array.isArray(entry) && entry.main && photos.includes(entry.main) ? entry.main : photos[0];
          if (!firstPhoto) return;
          colorBox.querySelectorAll('.product-color-swatch').forEach(b => b.classList.remove('active'));
          button.classList.add('active');
          thumbsRow.querySelectorAll('.thumb-item').forEach(t => t.classList.toggle('active', t.dataset.src === firstPhoto));
          mainImg.style.opacity = '0.35';
          setTimeout(function () { applyDetailMainAttrs(firstPhoto); mainImg.style.opacity = '1'; }, 180);
        });
      });
    }
  }

  function swatchColor(name, index) {
    const n = String(name).toLowerCase();
    const map = [['black','#211b18'],['white','#f2eee7'],['cream','#eadcc7'],['brown','#6b3f27'],['tan','#b88962'],['beige','#d5b99b'],['red','#8d3930'],['blue','#416d87'],['green','#4f6c57'],['pink','#c78391'],['purple','#755978'],['gold','#c49a4d']];
    const found = map.find(([key]) => n.includes(key));
    return found ? found[1] : ['#8b5e3c','#6f7669','#8c6b80','#b2764b'][index % 4];
  }

  function setupQuantitySelector() {
    const minusBtn = document.getElementById('qtyMinusBtn');
    const plusBtn = document.getElementById('qtyPlusBtn');
    const qtyInput = document.getElementById('productQtyInput');

    if (!minusBtn || !plusBtn || !qtyInput) return;

    minusBtn.addEventListener('click', function () {
      if (currentQty > 1) {
        currentQty--;
        qtyInput.value = currentQty;
        updateTotalPriceDisplay();
      }
    });

    plusBtn.addEventListener('click', function () {
      if (currentQty < 20) {
        currentQty++;
        qtyInput.value = currentQty;
        updateTotalPriceDisplay();
      }
    });
  }

  function updateTotalPriceDisplay() {
    const totalPriceEl = document.getElementById('detailTotalPriceDisplay');
    if (!currentProduct || !totalPriceEl) return;
    const lang = window.ZahraApp.currentLang;
    const isAr = lang === 'ar';
    const currency = isAr ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en;
    const totalPrice = currentProduct.price * currentQty;
    totalPriceEl.innerHTML = `${totalPrice} <span class="currency" style="font-size: 0.95rem; font-weight: 600;">${currency}</span>`;
  }

  function setupLivePersonalizationPreview() {
    const input = document.getElementById('customMonogramInput');
    const previewBadge = document.getElementById('liveMonogramDisplay');

    if (!input || !previewBadge) return;

    input.addEventListener('input', function () {
      const val = this.value.trim();
      const lang = window.ZahraApp.currentLang;
      if (val) {
        previewBadge.innerHTML = `<span>✨ ${lang === 'ar' ? 'معاينة الحفر:' : 'Stamp Preview:'}</span> <strong>${val}</strong>`;
        previewBadge.style.display = 'inline-flex';
      } else {
        previewBadge.style.display = 'none';
      }
    });
  }

  function renderCustomPhotoPreviews() {
    customPreviewUrls.forEach(function (url) { URL.revokeObjectURL(url); });
    customPreviewUrls = [];
    const previewBox = document.getElementById('productCustomPhotoPreview');
    if (!previewBox) return;
    previewBox.innerHTML = '';
    if (!selectedCustomEntries.length) {
      previewBox.hidden = true;
      return;
    }
    selectedCustomEntries.forEach(function (entry, index) {
      const url = URL.createObjectURL(entry.file);
      customPreviewUrls.push(url);
      const tile = document.createElement('div');
      tile.className = 'custom-image-thumb';
      const img = document.createElement('img');
      img.src = url;
      img.alt = entry.file.name || ('Custom photo ' + (index + 1));
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'custom-image-remove-btn';
      removeBtn.setAttribute('aria-label', 'Remove photo');
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', function () {
        selectedCustomEntries.splice(index, 1);
        renderCustomPhotoPreviews();
      });
      tile.appendChild(img);
      tile.appendChild(removeBtn);
      previewBox.appendChild(tile);
    });
    previewBox.hidden = false;
  }

  function showCustomPhotoError(msg) {
    const errEl = document.getElementById('productCustomPhotoError');
    if (!errEl) return;
    errEl.textContent = msg || '';
    errEl.hidden = !msg;
  }

  function setupCustomPhotoUploader() {
    const input = document.getElementById('productCustomImageInput');
    if (!input || input.dataset.listenerAttached) return;
    input.dataset.listenerAttached = '1';
    input.addEventListener('change', function () {
      const files = Array.prototype.slice.call(input.files || []);
      if (!files.length) return;
      const isAr = window.ZahraApp && window.ZahraApp.currentLang === 'ar';
      showCustomPhotoError('');
      files.forEach(function (file) {
        if (selectedCustomEntries.length >= 5) return;
        const exists = selectedCustomEntries.some(function (item) {
          return item.file.name === file.name && item.file.size === file.size;
        });
        if (!exists) selectedCustomEntries.push({ file: file, uploadedUrl: '' });
      });
      if (selectedCustomEntries.length >= 5 && files.length > 0) {
        showCustomPhotoError(isAr ? 'الحد الأقصى 5 صور للطلب الواحد.' : 'Maximum 5 photos per item.');
      }
      input.value = '';
      renderCustomPhotoPreviews();
    });
  }

  function setupAddToCartAndCheckoutButtons() {
    const addToCartBtn = document.getElementById('detailAddToCartBtn');
    const viewCartBtn = document.getElementById('detailViewCartBtn');

    if (addToCartBtn && !addToCartBtn.dataset.listenerAttached) {
      addToCartBtn.dataset.listenerAttached = '1';
      addToCartBtn.addEventListener('click', async function () {
        if (!currentProduct || currentProduct.is_out_of_stock === true || currentProduct.isOutOfStock === true || !window.ZahraCart) return;
        const lang = window.ZahraApp.currentLang;
        const isAr = lang === 'ar';
        const selectedColor = document.querySelector('#productColorVariants .product-color-swatch.active');
        const variant = selectedColor ? 'Color: ' + selectedColor.dataset.color : '';
        const customNoteEl = document.getElementById('productCustomNoteInput');
        const customNote = customNoteEl ? customNoteEl.value.trim() : '';
        showCustomPhotoError('');

        let customImages = [];
        if (selectedCustomEntries.length > 0) {
          const pending = selectedCustomEntries.filter(function (item) { return !item.uploadedUrl; });
          if (pending.length > 0) {
            if (!window.ZahraApp || typeof window.ZahraApp.uploadCustomOrderImages !== 'function') {
              showCustomPhotoError(isAr ? 'تعذر رفع الصورة الآن. حاول مرة أخرى.' : 'Could not upload photo right now. Please try again.');
              return;
            }
            const labelEl = addToCartBtn.querySelector('[data-i18n="addToCart"]');
            const prevLabel = labelEl ? labelEl.textContent : '';
            addToCartBtn.disabled = true;
            if (labelEl) labelEl.textContent = isAr ? 'جارٍ رفع الصورة…' : 'Uploading photo…';
            try {
              const urls = await window.ZahraApp.uploadCustomOrderImages(pending.map(function (p) { return p.file; }), 'item');
              pending.forEach(function (entry, i) {
                if (urls[i]) entry.uploadedUrl = urls[i];
              });
            } catch (err) {
              showCustomPhotoError((isAr ? 'تعذر رفع الصورة: ' : 'Could not upload photo: ') + (err.message || 'Please try again.'));
              return;
            } finally {
              addToCartBtn.disabled = false;
              if (labelEl) labelEl.textContent = prevLabel;
            }
          }
          customImages = selectedCustomEntries.map(function (entry) { return entry.uploadedUrl; }).filter(Boolean);
        }

        window.ZahraCart.addItem(currentProduct, currentQty, customNote, null, variant, customImages);
        const productName = isAr ? currentProduct.name_ar : currentProduct.name_en;
        if (window.ZahraApp && typeof window.ZahraApp.showAddedToCartToast === 'function') {
          window.ZahraApp.showAddedToCartToast(productName);
        }
      });
    }

    if (viewCartBtn && !viewCartBtn.dataset.listenerAttached) {
      viewCartBtn.dataset.listenerAttached = '1';
      viewCartBtn.addEventListener('click', function () {
        if (window.ZahraApp && typeof window.ZahraApp.openCartDrawer === 'function') {
          window.ZahraApp.openCartDrawer();
        }
      });
    }
  }

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function getProductCategories(p) {
    const extra = Array.isArray(p.additionalCategories)
      ? p.additionalCategories
      : (Array.isArray(p.additional_categories) ? p.additional_categories : []);
    return [p.category].concat(extra).filter(Boolean);
  }

  function pickRelatedProducts() {
    const visibleCandidates = PRODUCTS.filter(function (p) {
      return p.id !== currentProduct.id && p.is_visible !== false && p.isVisible !== false;
    });
    const currentCats = getProductCategories(currentProduct);
    const primaryMatches = visibleCandidates.filter(function (p) {
      return currentProduct.category && p.category === currentProduct.category;
    });
    const secondaryMatches = visibleCandidates.filter(function (p) {
      if (currentProduct.category && p.category === currentProduct.category) return false;
      const cats = getProductCategories(p);
      return cats.some(function (c) { return currentCats.includes(c); });
    });

    const RELATED_COUNT = 4;
    const chosen = shuffleArray(primaryMatches).concat(shuffleArray(secondaryMatches)).slice(0, RELATED_COUNT);
    if (chosen.length < RELATED_COUNT) {
      const chosenIds = new Set(chosen.map(function (p) { return p.id; }));
      const fallback = shuffleArray(visibleCandidates.filter(function (p) { return !chosenIds.has(p.id); }));
      chosen.push.apply(chosen, fallback.slice(0, RELATED_COUNT - chosen.length));
    }
    return chosen;
  }

  function renderRelatedProducts() {
    const grid = document.getElementById('relatedProductsGrid');
    if (!grid || !currentProduct) return;

    const lang = window.ZahraApp.currentLang;
    let related = null;
    if (Array.isArray(cachedRelatedProductIds) && cachedRelatedProductIds.length) {
      related = cachedRelatedProductIds
        .map(function (id) { return PRODUCTS.find(function (p) { return p.id === id; }); })
        .filter(Boolean);
    }
    if (!related || !related.length) {
      related = pickRelatedProducts();
      cachedRelatedProductIds = related.map(function (p) { return p.id; });
    }

    grid.innerHTML = related.map(function (p, idx) {
      return window.ZahraApp.createProductCardHTML(p, lang, idx);
    }).join('');

    window.ZahraApp.attachQuickOrderListeners();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('detailProductTitle')) {
      initProductPage();
    }
  });
})();
