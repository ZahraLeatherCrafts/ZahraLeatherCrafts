/**
 * Zahra Leather Crafts — Application Core & Bilingual Controller
 * Alexandria, Egypt
 */

(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var initialLang = localStorage.getItem('zahra_lang');
  if (!initialLang) { initialLang = 'en'; localStorage.setItem('zahra_lang', 'en'); }

  window.ZahraApp = {
    currentLang: initialLang,

    init: function () {
      this.applyLanguage(this.currentLang);
      this.setupHeaderScroll();
      this.setupMobileDrawer();
      this.setupSearchDrawer();
      this.setupCartDrawer();
      this.setupCartCheckoutModal();
      this.setupFloatingWhatsApp();
      this.setupCustomOrderModal();
      this.bindLangSwitchers();
      this.enhanceCardImages(document);
      document.addEventListener('zahra:categories-updated', function () {
        if (window.ZahraApp) window.ZahraApp.enhanceCardImages(document);
      });
    },

    applyLanguage: function (lang) {
      this.currentLang = lang;
      localStorage.setItem('zahra_lang', lang);
      var html = document.documentElement;
      html.setAttribute('lang', lang);
      html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      this.updateDOMTexts(lang);
      window.dispatchEvent(new CustomEvent('zahra:langchange', { detail: { lang: lang } }));
    },

    toggleLanguage: function () {
      this.applyLanguage(this.currentLang === 'ar' ? 'en' : 'ar');
    },

    updateDOMTexts: function (lang) {
      var dict = TRANSLATIONS[lang];
      if (!dict) return;
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var key = el.getAttribute('data-i18n');
        if (!dict[key]) return;

        if (key === 'heroTitle' && lang === 'en' && el.classList.contains('hero-title')) {
          var words = dict[key].split(' ');
          el.textContent = '';
          for (var i = 0; i < words.length; i += 2) {
            var line = document.createElement('span');
            line.className = 'hero-title-line';
            line.textContent = words.slice(i, i + 2).join(' ');
            el.appendChild(line);
            if (i + 2 < words.length) el.appendChild(document.createTextNode(' '));
          }
          return;
        }

        el.textContent = dict[key];
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
        var key = el.getAttribute('data-i18n-placeholder');
        if (typeof dict[key] === 'string') el.setAttribute('placeholder', dict[key]);
      });
      document.querySelectorAll('.lang-switcher-text').forEach(function (el) {
        el.textContent = dict.languageName;
      });
      document.title = (lang === 'ar' ? SITE_CONFIG.brandName_ar : SITE_CONFIG.brandName_en) +
        ' — ' + (lang === 'ar' ? 'مصنوعات جلدية يدوية فاخرة | الإسكندرية' : 'Handmade Leather Goods | Alexandria');
    },

    bindLangSwitchers: function () {
      var self = this;
      document.querySelectorAll('.lang-switcher-btn').forEach(function (btn) {
        btn.addEventListener('click', function (e) { e.preventDefault(); self.toggleLanguage(); });
      });
    },

    setupHeaderScroll: function () {
      var header = document.querySelector('.site-header');
      if (!header) return;
      window.addEventListener('scroll', function () {
        header.classList.toggle('scrolled', window.scrollY > 30);
      }, { passive: true });
    },

    setupMobileDrawer: function () {
      var toggleBtn = document.querySelector('.menu-toggle-btn');
      var drawer = document.querySelector('.mobile-drawer');
      var backdrop = document.querySelector('.drawer-backdrop');
      var closeBtn = document.querySelector('.drawer-close-btn');
      if (!drawer || !backdrop) return;
      function openDrawer() { drawer.classList.add('active'); backdrop.classList.add('active'); document.body.style.overflow = 'hidden'; }
      function closeDrawer() { drawer.classList.remove('active'); backdrop.classList.remove('active'); document.body.style.overflow = ''; }
      if (toggleBtn) toggleBtn.addEventListener('click', openDrawer);
      if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
      backdrop.addEventListener('click', closeDrawer);
    },

    setupSearchDrawer: function () {
      var searchTriggers = document.querySelectorAll('.search-trigger-btn');
      var backdrop = document.querySelector('.search-modal-backdrop');
      var closeBtn = document.querySelector('.search-modal-close');
      var input = document.querySelector('.search-drawer-input');
      var resultsContainer = document.querySelector('.search-results-list');
      if (!backdrop || !input || !resultsContainer) return;
      var self = this;
      function openSearch() {
        backdrop.classList.add('active'); document.body.style.overflow = 'hidden';
        setTimeout(function () { input.focus(); }, 150);
        renderSearchResults(input.value.trim());
      }
      function closeSearch() { backdrop.classList.remove('active'); document.body.style.overflow = ''; }
      searchTriggers.forEach(function (btn) { btn.addEventListener('click', openSearch); });
      if (closeBtn) closeBtn.addEventListener('click', closeSearch);
      backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeSearch(); });
      input.addEventListener('input', function () { renderSearchResults(this.value.trim()); });
      function renderSearchResults(query) {
        var lang = self.currentLang, dict = TRANSLATIONS[lang];
        resultsContainer.innerHTML = '';
        var filtered = PRODUCTS.filter(function (p) {
          if (p.is_visible === false || p.isVisible === false) return false;
          if (!query) return true;
          var q = query.toLowerCase();
          return (lang === 'ar' ? p.name_ar : p.name_en).toLowerCase().includes(q) ||
            (lang === 'ar' ? p.description_ar : p.description_en).toLowerCase().includes(q);
        });
        if (filtered.length === 0) {
          resultsContainer.innerHTML = '<div style="text-align:center;padding:30px;color:var(--text-muted);">' + dict.searchNoResults + '</div>';
          return;
        }
        filtered.slice(0, 5).forEach(function (p) {
          var item = document.createElement('a');
          item.className = 'search-result-item';
          item.href = 'product.html?id=' + p.id;
          item.innerHTML = '<img src="' + p.image + '" class="search-result-thumb" alt="' + (lang === 'ar' ? p.name_ar : p.name_en) + '" />' +
            '<div class="search-result-details"><h6>' + (lang === 'ar' ? p.name_ar : p.name_en) + '</h6>' +
            '<span>' + p.price + ' ' + (lang === 'ar' ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en) + '</span></div>';
          resultsContainer.appendChild(item);
        });
      }
    },

    setupFloatingWhatsApp: function () {
      var widget = document.querySelector('.floating-whatsapp-widget');
      if (!widget) return;
      var self = this;
      function updateLink() {
        var msg = encodeURIComponent(TRANSLATIONS[self.currentLang].waGeneralInquiryMsg);
        widget.href = 'https://wa.me/' + SITE_CONFIG.whatsappDigits + '?text=' + msg;
        widget.target = '_blank'; widget.rel = 'noopener noreferrer';
      }
      updateLink();
      window.addEventListener('zahra:langchange', updateLink);
    },

    uploadCustomOrderImages: async function (files, prefix) {
      var list = Array.prototype.slice.call(files || []).filter(Boolean);
      if (!list.length) return [];
      var client = window.zahraSupabaseClient;
      if (!client && window.supabase && typeof window.supabase.createClient === 'function') {
        client = window.supabase.createClient('https://qzyszxyzgxruhjwexrnn.supabase.co', 'sb_publishable_eUdZyIx7UjRg0cBDa3e7Qw_GQUW-cwH');
        window.zahraSupabaseClient = client;
      }
      if (!client) throw new Error('The upload service is unavailable. Please try again shortly.');

      var uploadedUrls = [];
      for (var i = 0; i < list.length; i++) {
        var file = list[i];
        if (file.size && file.size > 10 * 1024 * 1024) {
          throw new Error(this.currentLang === 'ar' ? 'حجم الصورة يجب ألا يتجاوز 10 ميجابايت.' : 'Each photo must be 10 MB or smaller.');
        }
        var ext = (file.name && file.name.indexOf('.') !== -1) ? file.name.split('.').pop().replace(/[^a-zA-Z0-9]/g, '') : 'jpg';
        var fileName = (prefix || 'custom') + '-' + Date.now() + '-' + i + '-' + Math.random().toString(36).slice(2, 8) + '.' + (ext || 'jpg');
        var bucket = 'custom-order-images';
        var upRes = await client.storage.from(bucket).upload(fileName, file, { cacheControl: '3600', upsert: false });
        if (upRes.error && (String(upRes.error.message || '').indexOf('not found') !== -1 || String(upRes.error.message || '').indexOf('NoSuchBucket') !== -1 || upRes.error.statusCode === '404')) {
          bucket = 'review-images';
          upRes = await client.storage.from(bucket).upload(fileName, file, { cacheControl: '3600', upsert: false });
        }
        if (upRes.error) throw upRes.error;
        var pubRes = client.storage.from(bucket).getPublicUrl(fileName);
        if (pubRes && pubRes.data && pubRes.data.publicUrl) {
          uploadedUrls.push(pubRes.data.publicUrl);
        }
      }
      return uploadedUrls;
    },

    setupCustomOrderModal: function () {
      var openBtn = document.getElementById('customOrderOpenBtn');
      var backdrop = document.getElementById('customOrderModalBackdrop');
      var closeBtn = document.querySelector('.custom-order-modal-close');
      var form = document.getElementById('customOrderForm');
      var imageInput = document.getElementById('customOrderImage');
      var preview = document.getElementById('customImagePreview');
      var previewGrid = document.getElementById('customImagePreviewGrid');
      var countEl = document.getElementById('customImageCount');
      var feedbackEl = document.getElementById('customOrderFeedback');
      var submitBtn = document.getElementById('customOrderSubmitBtn');
      var colorHiddenInput = document.getElementById('customOrderColor');
      var colorPaletteEl = document.getElementById('customColorPalette');
      var colorDotEl = document.getElementById('customColorSelectedDot');
      var colorTextEl = document.getElementById('customColorSelectedText');
      if (!openBtn || !backdrop || !form || !imageInput) return;

      var self = this;
      var selectedFiles = [];
      var previewUrls = [];
      var selectedColorState = null;

      var LEATHER_PALETTE = [
        { hex: '#B66E36', en: 'Tan / Honey', ar: 'عسلي / تان' },
        { hex: '#7C3A16', en: 'Cognac', ar: 'كونياك' },
        { hex: '#3E2214', en: 'Espresso', ar: 'بني داكن إسبريسو' },
        { hex: '#1A1715', en: 'Black', ar: 'أسود' },
        { hex: '#6E1E2A', en: 'Burgundy', ar: 'نبيتي برغندي' },
        { hex: '#A3321E', en: 'Red', ar: 'أحمر' },
        { hex: '#C85A3B', en: 'Coral Rust', ar: 'مرجاني / صدئ' },
        { hex: '#C68038', en: 'Camel Amber', ar: 'جملي عنبري' },
        { hex: '#D6C2A8', en: 'Champagne Beige', ar: 'بيج شامبين' },
        { hex: '#E4D2B8', en: 'Natural Cream', ar: 'كريمي طبيعي' },
        { hex: '#1E5646', en: 'Green', ar: 'أخضر' },
        { hex: '#556B2F', en: 'Olive', ar: 'زيتي' },
        { hex: '#147B7F', en: 'Turquoise', ar: 'فيروزي' },
        { hex: '#1E3A5F', en: 'Navy', ar: 'أزرق كحلي' },
        { hex: '#4A667E', en: 'Slate Blue', ar: 'أزرق رمادي' },
        { hex: '#6B4C7A', en: 'Purple', ar: 'بنفسجي ملكي' },
        { hex: '#C4A4D4', en: 'Lilac', ar: 'ليلكي فاتح' },
        { hex: '#4A4E54', en: 'Charcoal', ar: 'رمادي فحمي' }
      ];

      function updateSelectedColorUI() {
        var isAr = self.currentLang === 'ar';
        if (!selectedColorState) {
          if (colorHiddenInput) colorHiddenInput.value = '';
          if (colorDotEl) colorDotEl.hidden = true;
          if (colorTextEl) {
            colorTextEl.classList.remove('is-selected');
            colorTextEl.textContent = (TRANSLATIONS[self.currentLang] && TRANSLATIONS[self.currentLang].customOrderColorPrompt) ||
              (isAr ? 'اختر اللون المطلوب من لوحة الألوان أو حدد درجة مخصصة' : 'Choose a color from the palette or pick any custom shade');
          }
          return;
        }
        var label = selectedColorState.isCustom
          ? (isAr ? 'درجة مخصصة' : 'Custom shade')
          : (isAr ? selectedColorState.ar : selectedColorState.en);
        var formattedValue = label + ' (' + selectedColorState.hex.toUpperCase() + ')';
        if (colorHiddenInput) colorHiddenInput.value = formattedValue;
        if (colorDotEl) {
          colorDotEl.style.backgroundColor = selectedColorState.hex;
          colorDotEl.hidden = false;
        }
        if (colorTextEl) {
          colorTextEl.classList.add('is-selected');
          colorTextEl.textContent = (isAr ? 'اللون المختار: ' : 'Selected: ') + formattedValue;
        }
      }

      function renderColorPalette() {
        if (!colorPaletteEl) return;
        var isAr = self.currentLang === 'ar';
        colorPaletteEl.innerHTML = '';
        LEATHER_PALETTE.forEach(function (swatch) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'custom-color-swatch';
          btn.style.backgroundColor = swatch.hex;
          btn.title = isAr ? swatch.ar : swatch.en;
          btn.setAttribute('aria-label', isAr ? swatch.ar : swatch.en);
          btn.setAttribute('role', 'radio');
          var isActive = selectedColorState && !selectedColorState.isCustom && selectedColorState.hex === swatch.hex;
          btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
          if (isActive) btn.classList.add('active');
          btn.addEventListener('click', function () {
            selectedColorState = { hex: swatch.hex, en: swatch.en, ar: swatch.ar, isCustom: false };
            renderColorPalette();
            updateSelectedColorUI();
          });
          colorPaletteEl.appendChild(btn);
        });

        var pickerLabel = document.createElement('label');
        pickerLabel.className = 'custom-color-picker-btn' + (selectedColorState && selectedColorState.isCustom ? ' active' : '');
        pickerLabel.title = isAr ? 'اختر أي درجة لون من اللوحة' : 'Pick any custom shade';

        var wheel = document.createElement('span');
        wheel.className = 'custom-color-picker-wheel';
        if (selectedColorState && selectedColorState.isCustom) {
          wheel.style.background = selectedColorState.hex;
        }
        var labelSpan = document.createElement('span');
        labelSpan.textContent = isAr ? 'لون مخصص' : 'Custom';

        var pickerInput = document.createElement('input');
        pickerInput.type = 'color';
        pickerInput.id = 'customOrderColorPicker';
        pickerInput.value = (selectedColorState && selectedColorState.hex) || '#7C3A16';
        pickerInput.setAttribute('aria-label', isAr ? 'اختيار درجة لون مخصصة' : 'Pick a custom color');
        pickerInput.addEventListener('input', function () {
          selectedColorState = { hex: pickerInput.value.toUpperCase(), isCustom: true };
          wheel.style.background = selectedColorState.hex;
          colorPaletteEl.querySelectorAll('.custom-color-swatch').forEach(function (el) {
            el.classList.remove('active');
            el.setAttribute('aria-checked', 'false');
          });
          pickerLabel.classList.add('active');
          updateSelectedColorUI();
        });

        pickerLabel.appendChild(wheel);
        pickerLabel.appendChild(labelSpan);
        pickerLabel.appendChild(pickerInput);
        colorPaletteEl.appendChild(pickerLabel);
      }

      renderColorPalette();
      updateSelectedColorUI();
      window.addEventListener('zahra:langchange', function () {
        renderColorPalette();
        updateSelectedColorUI();
      });

      function showFeedback(text, isError) {
        if (!feedbackEl) return;
        feedbackEl.textContent = text || '';
        feedbackEl.style.color = isError ? '#b43425' : '';
        feedbackEl.hidden = !text;
      }

      function renderPreviews() {
        previewUrls.forEach(function (url) { URL.revokeObjectURL(url); });
        previewUrls = [];
        if (!preview || !previewGrid) return;
        previewGrid.innerHTML = '';
        if (selectedFiles.length === 0) {
          preview.hidden = true;
          if (countEl) countEl.textContent = '';
          return;
        }
        var isAr = self.currentLang === 'ar';
        if (countEl) {
          countEl.textContent = isAr
            ? 'تم اختيار ' + selectedFiles.length + ' ' + (selectedFiles.length === 1 ? 'صورة' : 'صور')
            : selectedFiles.length + ' photo' + (selectedFiles.length === 1 ? '' : 's') + ' selected';
        }
        selectedFiles.forEach(function (file, index) {
          var url = URL.createObjectURL(file);
          previewUrls.push(url);
          var tile = document.createElement('div');
          tile.className = 'custom-image-thumb';
          var img = document.createElement('img');
          img.src = url;
          img.alt = file.name || ('Photo ' + (index + 1));
          var removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'custom-image-remove-btn';
          removeBtn.setAttribute('aria-label', 'Remove photo');
          removeBtn.textContent = '×';
          removeBtn.addEventListener('click', function () {
            selectedFiles.splice(index, 1);
            renderPreviews();
          });
          tile.appendChild(img);
          tile.appendChild(removeBtn);
          previewGrid.appendChild(tile);
        });
        preview.hidden = false;
      }

      function openModal() {
        showFeedback('', false);
        backdrop.classList.add('active');
        backdrop.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        setTimeout(function () { imageInput.focus(); }, 150);
      }

      function closeModal() {
        backdrop.classList.remove('active');
        backdrop.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        openBtn.focus();
      }

      openBtn.addEventListener('click', openModal);
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      backdrop.addEventListener('click', function (event) {
        if (event.target === backdrop) closeModal();
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && backdrop.classList.contains('active')) closeModal();
      });

      imageInput.addEventListener('change', function () {
        var files = Array.prototype.slice.call(imageInput.files || []);
        if (files.length === 0) return;
        var isAr = self.currentLang === 'ar';
        files.forEach(function (file) {
          if (selectedFiles.length >= 10) return;
          var exists = selectedFiles.some(function (f) { return f.name === file.name && f.size === file.size; });
          if (!exists) selectedFiles.push(file);
        });
        if (selectedFiles.length >= 10 && files.length > 0) {
          showFeedback(isAr ? 'الحد الأقصى هو 10 صور للطلب الواحد.' : 'Maximum 10 reference photos per custom order.', false);
        } else {
          showFeedback('', false);
        }
        imageInput.value = '';
        renderPreviews();
      });

      form.addEventListener('submit', async function (event) {
        event.preventDefault();
        var isAr = self.currentLang === 'ar';
        showFeedback('', false);

        if (selectedFiles.length === 0) {
          showFeedback(isAr ? 'يرجى اختيار صورة واحدة على الأقل للمنتج المطلوب.' : 'Please upload at least one reference photo of the product you want.', true);
          imageInput.focus();
          return;
        }
        if (!selectedColorState || !(colorHiddenInput && colorHiddenInput.value.trim())) {
          showFeedback(isAr ? 'يرجى اختيار اللون المطلوب من لوحة الألوان.' : 'Please select a color from the palette.', true);
          if (colorPaletteEl) colorPaletteEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        if (!form.reportValidity()) return;

        var customerName = document.getElementById('customOrderName').value.trim();
        var phone = document.getElementById('customOrderPhone').value.trim();
        var secondaryPhone = document.getElementById('customOrderSecondaryPhone').value.trim();
        var cityEl = document.getElementById('customOrderCity');
        var city = cityEl ? cityEl.value.trim() : '';
        var location = document.getElementById('customOrderLocation').value.trim();
        var description = document.getElementById('customOrderDescription').value.trim();
        var color = document.getElementById('customOrderColor').value.trim();
        var dimensions = document.getElementById('customOrderDimensions').value.trim();
        var notes = document.getElementById('customOrderNotes').value.trim();

        var originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = isAr ? 'جارٍ رفع الصور…' : 'Uploading photos…';
        }
        showFeedback(isAr ? 'جارٍ رفع الصور وحفظ طلبك المخصص…' : 'Uploading photos and saving your custom order…', false);

        try {
          var uploadedUrls = await self.uploadCustomOrderImages(selectedFiles, 'custom');

          if (uploadedUrls.length === 0) {
            throw new Error(isAr ? 'تعذر رفع الصور، يرجى المحاولة مرة أخرى.' : 'Could not upload photos. Please try again.');
          }

          var client = window.zahraSupabaseClient;
          if (!client) throw new Error('The order service is unavailable. Please try again shortly.');

          if (submitBtn) submitBtn.textContent = isAr ? 'جارٍ حفظ الطلب…' : 'Saving custom order…';
          var payload = {
            customer_name: customerName,
            customer_phone: phone,
            customer_secondary_phone: secondaryPhone,
            customer_city: city,
            customer_address: location,
            description: description,
            color: color,
            dimensions: dimensions,
            notes: notes,
            images: uploadedUrls
          };
          var result = await client.rpc('create_custom_order', { p_order: payload });
          if (result.error) throw result.error;
          var order = result.data;
          if (!order || !order.order_number) {
            throw new Error('Order number was not returned. Please contact the workshop before resubmitting.');
          }

          showFeedback(
            isAr
              ? 'تم حفظ طلبك المخصص رقم ' + order.order_number + ' بنجاح! جارٍ تحويلك إلى واتساب للتأكيد.'
              : 'Your custom order #' + order.order_number + ' has been saved! Redirecting to WhatsApp…',
            false
          );
          if (submitBtn) submitBtn.textContent = isAr ? 'تم حفظ الطلب — جارٍ التحويل…' : 'Order saved — redirecting…';

          var message = isAr
            ? 'مرحباً، أود تأكيد طلبي المخصص رقم ' + order.order_number + '.'
            : 'Hello, I would like to confirm my customized order #' + order.order_number + '.';

          form.reset();
          selectedFiles = [];
          selectedColorState = null;
          renderPreviews();
          renderColorPalette();
          updateSelectedColorUI();

          setTimeout(function () {
            window.location.href = 'https://wa.me/' + SITE_CONFIG.whatsappDigits + '?text=' + encodeURIComponent(message);
          }, 900);
        } catch (err) {
          console.error('[Zahra Custom Order] Failed:', err);
          showFeedback((isAr ? 'تعذر إرسال الطلب: ' : 'Could not submit custom order: ') + (err.message || 'Please try again.'), true);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
          }
        }
      });
    },

    // Stubs for backward compat with product.js
    setupOrderModal: function () { },
    openOrderModal: function () { },

    // ── Cart Drawer ─────────────────────────────────────────────────────────
    setupCartDrawer: function () {
      var self = this;
      var backdrop = document.getElementById('cartDrawerBackdrop');
      if (!backdrop) return;
      this.injectCartDiscountUI();
      document.querySelectorAll('.cart-icon-btn').forEach(function (btn) {
        btn.addEventListener('click', function (e) { e.preventDefault(); self.openCartDrawer(); });
      });
      backdrop.addEventListener('click', function (e) { if (e.target === backdrop) self.closeCartDrawer(); });
      var cb = document.getElementById('cartDrawerClose');
      if (cb) cb.addEventListener('click', function () { self.closeCartDrawer(); });
      var chk = document.getElementById('cartCheckoutBtn');
      if (chk) chk.addEventListener('click', function () {
        if (!window.ZahraCart || window.ZahraCart.getCount() === 0) return;
        self.closeCartDrawer();
        window.location.href = 'checkout.html';
      });
      window.addEventListener('zahra:cartchange', function () { self.renderCartDrawer(); });
      window.addEventListener('zahra:langchange', function () { self.renderCartDrawer(); });
      window.addEventListener('zahra:couponremoved', function (e) {
        var isAr = self.currentLang === 'ar';
        var minVal = e.detail && e.detail.min_cart_value ? e.detail.min_cart_value : 0;
        var msg = isAr
          ? 'تم إزالة كود الخصم: المجموع أصبح أقل من الحد الأدنى المطلوب (' + minVal + ' ج.م).'
          : 'Discount code removed: Cart subtotal dropped below the minimum required (' + minVal + ' EGP).';
        self.showDiscountFeedback(msg, 'error');
      });
      this.renderCartDrawer();
    },

    injectCartDiscountUI: function () {
      var self = this;
      var footer = document.getElementById('cartDrawerFooter');
      if (!footer) return;

      // If not already injected on the page, inject above .cart-total-row
      if (!document.getElementById('cartDiscountSection')) {
        var totalRow = footer.querySelector('.cart-total-row');
        var discountWrapper = document.createElement('div');
        discountWrapper.innerHTML =
          '<div class="cart-discount-section" id="cartDiscountSection">' +
          '<div class="cart-discount-input-row" id="cartDiscountInputRow">' +
          '<input type="text" id="cartCouponInput" class="cart-discount-input" placeholder="PROMO CODE" maxlength="20" />' +
          '<button type="button" id="cartApplyCouponBtn" class="cart-discount-btn">Apply</button>' +
          '</div>' +
          '<div id="cartDiscountMsg" class="cart-discount-msg"></div>' +
          '<div id="cartAppliedCouponBox" class="cart-discount-applied-box" style="display: none;">' +
          '<div>' +
          '<span class="cart-discount-applied-code" id="cartAppliedCodeName"></span> ' +
          '<span style="font-size: 0.78rem; color: #2d9d61;" id="cartAppliedPercent"></span>' +
          '</div>' +
          '<button type="button" class="btn-remove-coupon" id="cartRemoveCouponBtn" title="Remove discount">✕</button>' +
          '</div>' +
          '</div>' +
          '<div class="cart-subtotal-row" id="cartDrawerSubtotalRow" style="display: none; justify-content: space-between; font-size: 0.92rem; color: var(--text-muted); margin-top: 8px;">' +
          '<span id="cartSubtotalLabel">Subtotal:</span>' +
          '<span id="cartDrawerSubtotal">0 EGP</span>' +
          '</div>' +
          '<div class="cart-discount-row" id="cartDrawerDiscountRow" style="display: none; justify-content: space-between; font-size: 0.92rem; color: #cb4437; font-weight: 700; margin-top: 4px;">' +
          '<span id="cartDiscountLabel">Discount:</span>' +
          '<span id="cartDrawerDiscountVal">-0 EGP</span>' +
          '</div>';

        if (totalRow) {
          footer.insertBefore(discountWrapper, totalRow);
        } else {
          footer.prepend(discountWrapper);
        }
      }

      // Bind Apply & Remove events
      var applyBtn = document.getElementById('cartApplyCouponBtn');
      var couponInput = document.getElementById('cartCouponInput');
      var removeBtn = document.getElementById('cartRemoveCouponBtn');

      if (applyBtn && !applyBtn.dataset.bound) {
        applyBtn.dataset.bound = '1';
        applyBtn.addEventListener('click', function () { self.applyDiscountCode(); });
      }
      if (couponInput && !couponInput.dataset.bound) {
        couponInput.dataset.bound = '1';
        couponInput.addEventListener('keypress', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); self.applyDiscountCode(); }
        });
      }
      if (removeBtn && !removeBtn.dataset.bound) {
        removeBtn.dataset.bound = '1';
        removeBtn.addEventListener('click', function () {
          window.ZahraCart.removeCoupon();
          self.showDiscountFeedback('', '');
        });
      }
    },

    showDiscountFeedback: function (msg, type) {
      var msgEl = document.getElementById('cartDiscountMsg');
      if (!msgEl) return;
      if (!msg) {
        msgEl.style.display = 'none';
        msgEl.className = 'cart-discount-msg';
        msgEl.textContent = '';
        return;
      }
      msgEl.textContent = msg;
      msgEl.className = 'cart-discount-msg ' + type;
      msgEl.style.display = 'block';
    },

    applyDiscountCode: async function () {
      var self = this;
      var input = document.getElementById('cartCouponInput');
      var applyBtn = document.getElementById('cartApplyCouponBtn');
      if (!input || !window.ZahraCart) return;

      var isAr = this.currentLang === 'ar';
      var code = input.value.trim().toUpperCase();
      if (!code) {
        input.focus();
        return;
      }

      // Prevent applying multiple discount codes simultaneously
      if (window.ZahraCart.getAppliedCoupon()) {
        this.showDiscountFeedback(
          isAr ? 'يوجد كود خصم مفعل حالياً. يرجى إزالته أولاً.' : 'A discount code is already applied. Remove it first to apply a new one.',
          'error'
        );
        return;
      }

      var subtotal = window.ZahraCart.getSubtotal();
      if (applyBtn) {
        applyBtn.disabled = true;
        applyBtn.textContent = isAr ? 'جاري التحقق…' : 'Checking…';
      }

      try {
        var sb = window.zahraSupabaseClient;
        if (!sb && window.supabase && typeof window.supabase.createClient === 'function') {
          sb = window.supabase.createClient('https://qzyszxyzgxruhjwexrnn.supabase.co', 'sb_publishable_eUdZyIx7UjRg0cBDa3e7Qw_GQUW-cwH');
        }

        if (!sb) {
          this.showDiscountFeedback('Connection error. Please try again.', 'error');
          return;
        }

        var result = null;
        // 1. Validate securely via backend RPC
        var rpcRes = await sb.rpc('validate_discount_code', { p_code: code, p_subtotal: subtotal });
        if (!rpcRes.error && rpcRes.data) {
          result = rpcRes.data;
        } else {
          // Fallback to RLS direct query if RPC hasn't been executed yet
          var queryRes = await sb.from('discount_codes').select('*').ilike('code', code).maybeSingle();
          if (queryRes.error || !queryRes.data) {
            result = {
              valid: false,
              reason: 'invalid',
              message: 'Invalid discount code. Please check and try again.',
              message_ar: 'كود الخصم غير صحيح. يرجى التأكد وإعادة المحاولة.'
            };
          } else {
            var c = queryRes.data;
            if (!c.is_active || (c.valid_until && new Date(c.valid_until) < new Date()) || (c.max_uses && Number(c.used_count || 0) >= Number(c.max_uses))) {
              result = {
                valid: false,
                reason: 'inactive',
                message: 'This discount code is no longer available.',
                message_ar: 'كود الخصم هذا لم يعد متاحاً.'
              };
            } else if (c.min_cart_value > 0 && subtotal < Number(c.min_cart_value)) {
              result = {
                valid: false,
                reason: 'min_value',
                min_cart_value: c.min_cart_value,
                message: 'This discount code requires a minimum cart value of ' + c.min_cart_value + ' EGP.',
                message_ar: 'يتطلب كود الخصم حداً أدنى للطلب بقيمة ' + c.min_cart_value + ' ج.م.'
              };
            } else {
              result = {
                valid: true,
                code: c.code,
                discount_percent: c.discount_percent,
                min_cart_value: c.min_cart_value,
                message: 'Discount applied successfully! (' + c.discount_percent + '% OFF)',
                message_ar: 'تم تطبيق الخصم بنجاح! (خصم ' + c.discount_percent + '%)'
              };
            }
          }
        }

        if (result && result.valid) {
          window.ZahraCart.setAppliedCoupon({
            code: result.code,
            discount_percent: result.discount_percent,
            min_cart_value: result.min_cart_value || 0
          });
          input.value = '';
          this.showDiscountFeedback(isAr ? (result.message_ar || result.message) : result.message, 'success');
        } else {
          var errMsg = result ? (isAr ? (result.message_ar || result.message) : result.message) : 'Invalid discount code. Please check and try again.';
          this.showDiscountFeedback(errMsg, 'error');
        }
      } catch (err) {
        console.error('[Zahra Coupon] Validation error:', err);
        this.showDiscountFeedback('Could not validate code. Please try again.', 'error');
      } finally {
        if (applyBtn) {
          applyBtn.disabled = false;
          applyBtn.textContent = isAr ? 'تطبيق' : 'Apply';
        }
      }
    },

    openCartDrawer: function () {
      var bd = document.getElementById('cartDrawerBackdrop');
      if (bd) { bd.classList.add('active'); document.body.style.overflow = 'hidden'; }
      this.renderCartDrawer();
    },

    closeCartDrawer: function () {
      var bd = document.getElementById('cartDrawerBackdrop');
      if (bd) { bd.classList.remove('active'); document.body.style.overflow = ''; }
    },

    renderCartDrawer: function () {
      var itemsEl = document.getElementById('cartDrawerItems');
      var totalEl = document.getElementById('cartDrawerTotal');
      var emptyEl = document.getElementById('cartDrawerEmpty');
      var footerEl = document.getElementById('cartDrawerFooter');
      if (!itemsEl || !window.ZahraCart) return;
      var lang = this.currentLang, dict = TRANSLATIONS[lang];
      var isAr = lang === 'ar';
      var cur = isAr ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en;
      var items = window.ZahraCart.getItems();
      if (items.length === 0) {
        itemsEl.innerHTML = '';
        if (emptyEl) emptyEl.style.display = 'flex';
        if (footerEl) footerEl.style.display = 'none';
        return;
      }
      if (emptyEl) emptyEl.style.display = 'none';
      if (footerEl) footerEl.style.display = 'block';
      itemsEl.innerHTML = items.map(function (item, idx) {
        var n = isAr ? item.name_ar : item.name_en;
        var customNote = String(item.customNote || '').trim();
        var customImages = Array.isArray(item.customImages) ? item.customImages.filter(Boolean) : [];
        var variant = String(item.variant || '').trim();
        var thumbsHtml = customImages.length
          ? '<div class="cart-item-custom-thumbs">' + customImages.map(function (url) {
              return '<img src="' + escapeHtml(url) + '" class="cart-item-custom-thumb" alt="Custom photo" />';
            }).join('') + '</div>'
          : '';
        return '<div class="cart-item" data-id="' + escapeHtml(item.id) + '" data-idx="' + idx + '">' +
          '<img src="' + escapeHtml(item.image) + '" class="cart-item-img" alt="' + escapeHtml(n) + '" />' +
          '<div class="cart-item-info">' +
          '<p class="cart-item-name">' + escapeHtml(n) + '</p>' +
          (variant ? '<p class="cart-item-note">' + escapeHtml(variant) + '</p>' : '') +
          (customNote ? '<p class="cart-item-note">✨ ' + escapeHtml(customNote) + '</p>' : '') +
          thumbsHtml +
          '<p class="cart-item-price">' + (item.price * item.qty) + ' <span>' + cur + '</span></p>' +
          '<div class="cart-item-qty-row">' +
          '<button class="cart-qty-btn js-cart-qty-dec" data-id="' + escapeHtml(item.id) + '" data-idx="' + idx + '" aria-label="-">−</button>' +
          '<span class="cart-qty-value">' + item.qty + '</span>' +
          '<button class="cart-qty-btn js-cart-qty-inc" data-id="' + escapeHtml(item.id) + '" data-idx="' + idx + '" aria-label="+">+</button>' +
          '</div></div>' +
          '<button class="cart-remove-btn js-cart-remove" data-id="' + escapeHtml(item.id) + '" data-idx="' + idx + '" aria-label="' + escapeHtml(dict.cartRemoveItem) + '">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
          '</button></div>';
      }).join('');

      // Update discount / subtotal / final total display
      var subtotal = window.ZahraCart.getSubtotal();
      var coupon = window.ZahraCart.getAppliedCoupon();
      var discountAmt = window.ZahraCart.getDiscountAmount();
      var total = window.ZahraCart.getTotal();

      var inputRow = document.getElementById('cartDiscountInputRow');
      var appliedBox = document.getElementById('cartAppliedCouponBox');
      var appliedNameEl = document.getElementById('cartAppliedCodeName');
      var appliedPctEl = document.getElementById('cartAppliedPercent');
      var subtotalRow = document.getElementById('cartDrawerSubtotalRow');
      var subtotalEl = document.getElementById('cartDrawerSubtotal');
      var subtotalLabel = document.getElementById('cartSubtotalLabel');
      var discountRow = document.getElementById('cartDrawerDiscountRow');
      var discountValEl = document.getElementById('cartDrawerDiscountVal');
      var discountLabel = document.getElementById('cartDiscountLabel');
      var applyBtn = document.getElementById('cartApplyCouponBtn');
      var couponInput = document.getElementById('cartCouponInput');

      if (applyBtn) applyBtn.textContent = isAr ? 'تطبيق' : 'Apply';
      if (couponInput) couponInput.placeholder = isAr ? 'كود الخصم' : 'PROMO CODE';
      if (subtotalLabel) subtotalLabel.textContent = isAr ? 'المجموع الفرعي:' : 'Subtotal:';
      if (discountLabel) discountLabel.textContent = isAr ? 'الخصم:' : 'Discount:';

      if (coupon && discountAmt > 0) {
        if (inputRow) inputRow.style.display = 'none';
        if (appliedBox) appliedBox.style.display = 'flex';
        if (appliedNameEl) appliedNameEl.textContent = coupon.code;
        if (appliedPctEl) appliedPctEl.textContent = '(-' + coupon.discount_percent + '%)';
        if (subtotalRow) subtotalRow.style.display = 'flex';
        if (subtotalEl) subtotalEl.textContent = subtotal + ' ' + cur;
        if (discountRow) discountRow.style.display = 'flex';
        if (discountValEl) discountValEl.textContent = '-' + discountAmt + ' ' + cur;
      } else {
        if (inputRow) inputRow.style.display = 'flex';
        if (appliedBox) appliedBox.style.display = 'none';
        if (subtotalRow) subtotalRow.style.display = 'none';
        if (discountRow) discountRow.style.display = 'none';
      }

      if (totalEl) totalEl.textContent = total + ' ' + cur;

      itemsEl.querySelectorAll('.js-cart-qty-dec').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-id');
          var idx = parseInt(btn.getAttribute('data-idx'), 10);
          var itemsList = window.ZahraCart.getItems();
          var item = (!isNaN(idx) && itemsList[idx] && itemsList[idx].id === id) ? itemsList[idx] : itemsList.find(function (i) { return i.id === id; });
          if (item) { item.qty <= 1 ? window.ZahraCart.removeItem(id, idx) : window.ZahraCart.updateQty(id, item.qty - 1, idx); }
        });
      });
      itemsEl.querySelectorAll('.js-cart-qty-inc').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-id');
          var idx = parseInt(btn.getAttribute('data-idx'), 10);
          var itemsList = window.ZahraCart.getItems();
          var item = (!isNaN(idx) && itemsList[idx] && itemsList[idx].id === id) ? itemsList[idx] : itemsList.find(function (i) { return i.id === id; });
          if (item) window.ZahraCart.updateQty(id, item.qty + 1, idx);
        });
      });
      itemsEl.querySelectorAll('.js-cart-remove').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-id');
          var idx = parseInt(btn.getAttribute('data-idx'), 10);
          window.ZahraCart.removeItem(id, idx);
        });
      });
    },

    // ── Checkout Modal ──────────────────────────────────────────────────────
    setupCartCheckoutModal: function () {
      var self = this;
      var bd = document.getElementById('cartCheckoutBackdrop');
      if (!bd) return;
      bd.addEventListener('click', function (e) { if (e.target === bd) self.closeCheckoutModal(); });
      var cl = document.getElementById('cartCheckoutClose');
      if (cl) cl.addEventListener('click', function () { self.closeCheckoutModal(); });
      var bk = document.getElementById('cartCheckoutBackBtn');
      if (bk) bk.addEventListener('click', function () { self.closeCheckoutModal(); self.openCartDrawer(); });
      var fm = document.getElementById('cartCheckoutForm');
      if (fm) fm.addEventListener('submit', function (e) { e.preventDefault(); self.submitCartOrder(); });
    },

    openCheckoutModal: function () {
      this.renderCheckoutSummary();
      var bd = document.getElementById('cartCheckoutBackdrop');
      if (bd) { bd.classList.add('active'); document.body.style.overflow = 'hidden'; }
    },

    closeCheckoutModal: function () {
      var bd = document.getElementById('cartCheckoutBackdrop');
      if (bd) { bd.classList.remove('active'); document.body.style.overflow = ''; }
    },

    renderCheckoutSummary: function () {
      var sumEl = document.getElementById('checkoutCartSummary');
      var totEl = document.getElementById('checkoutTotalPrice');
      if (!sumEl || !window.ZahraCart) return;
      var lang = this.currentLang, isAr = lang === 'ar';
      var cur = isAr ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en;
      var itemsHtml = window.ZahraCart.getItems().map(function (item) {
        var n = isAr ? item.name_ar : item.name_en;
        var customNote = String(item.customNote || '').trim();
        var customImages = Array.isArray(item.customImages) ? item.customImages.filter(Boolean) : [];
        var variant = String(item.variant || '').trim();
        var thumbsHtml = customImages.length
          ? '<div class="checkout-item-custom-thumbs">' + customImages.map(function (url) {
              return '<img src="' + escapeHtml(url) + '" class="checkout-item-custom-thumb" alt="Custom photo" />';
            }).join('') + '</div>'
          : '';
        return '<div class="checkout-summary-item">' +
          '<img src="' + escapeHtml(item.image) + '" class="checkout-summary-thumb" alt="' + escapeHtml(n) + '" />' +
          '<div class="checkout-summary-info"><p class="checkout-item-name">' + escapeHtml(n) + '</p>' +
          (variant ? '<p class="checkout-item-note">' + escapeHtml(variant) + '</p>' : '') +
          (customNote ? '<p class="checkout-item-note checkout-item-custom"><strong>' + escapeHtml(isAr ? 'طلب تخصيص إضافي:' : 'Additional Custom Request:') + '</strong> ' + escapeHtml(customNote) + '</p>' : '') +
          thumbsHtml + '</div>' +
          '<div class="checkout-item-qty-price">' +
          '<span class="checkout-item-qty">x ' + item.qty + '</span>' +
          '</div></div>';
      }).join('');

      var coupon = window.ZahraCart.getAppliedCoupon();
      var subtotal = window.ZahraCart.getSubtotal();
      var discountAmt = window.ZahraCart.getDiscountAmount();

      if (coupon && discountAmt > 0) {
        itemsHtml +=
          '<div style="border-top:1px dashed var(--border-subtle); padding-top:8px; margin-top:8px; font-size:0.85rem;">' +
          '<div style="display:flex; justify-content:space-between; color:var(--text-muted);">' +
          '<span>' + (isAr ? 'المجموع الفرعي:' : 'Subtotal:') + '</span><span>' + subtotal + ' ' + cur + '</span>' +
          '</div>' +
          '<div style="display:flex; justify-content:space-between; color:#2d9d61; font-weight:700; margin-top:4px;">' +
          '<span>' + (isAr ? 'كود الخصم (' + coupon.code + '):' : 'Discount (' + coupon.code + '):') + '</span>' +
          '<span>-' + discountAmt + ' ' + cur + '</span>' +
          '</div>' +
          '</div>';
      }

      sumEl.innerHTML = itemsHtml;
      if (totEl) totEl.textContent = window.ZahraCart.getTotal() + ' ' + cur;
    },

    submitCartOrder: async function () {
      var lang = this.currentLang, isAr = lang === 'ar';
      var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var customerName = g('checkoutFullName');
      var customerPhone = g('checkoutPhone');
      var customerSecondaryPhone = g('checkoutSecondaryPhone');
      var customerCity = g('checkoutCity');
      var customerAddress = g('checkoutAddress');
      var customerNotes = g('checkoutNotes');
      if (!customerName || !customerPhone || !customerSecondaryPhone || !customerCity || !customerAddress) {
        alert(TRANSLATIONS[lang].validationAlert);
        return;
      }

      var appliedCoupon = window.ZahraCart.getAppliedCoupon();
      var button = document.querySelector('#cartCheckoutForm button[type="submit"], #cartCheckoutForm .btn-modal-submit');
      var feedback = document.querySelector('#cartCheckoutBackdrop .checkout-order-feedback, #cartCheckoutBackdrop .modal-disclaimer');
      if (!feedback && button) {
        feedback = document.createElement('p');
        feedback.className = 'checkout-order-feedback';
        button.parentElement.parentElement.insertBefore(feedback, button.parentElement);
      }
      var originalButtonText = button ? button.innerHTML : '';
      if (button) { button.disabled = true; button.textContent = isAr ? 'جارٍ حفظ الطلب…' : 'Saving your order…'; }
      if (feedback) feedback.textContent = isAr ? 'جارٍ حفظ طلبك بأمان قبل فتح واتساب…' : 'Saving your order securely before opening WhatsApp…';

      try {
        var client = window.zahraSupabaseClient;
        if (!client) throw new Error('The order service is unavailable. Please try again shortly.');
        var payload = {
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_secondary_phone: customerSecondaryPhone,
          customer_address: customerAddress,
          customer_city: g('checkoutCity'),
          customer_notes: customerNotes,
          discount_code: appliedCoupon && appliedCoupon.code ? appliedCoupon.code : null,
          items: window.ZahraCart.getItems().map(function (item) {
            return {
              id: item.id,
              qty: item.qty,
              custom_note: item.customNote || '',
              custom_images: Array.isArray(item.customImages) ? item.customImages : [],
              variant: item.variant || ''
            };
          })
        };
        var result = await client.rpc('create_customer_order', { p_order: payload });
        if (result.error) throw result.error;
        var order = result.data;
        if (!order || !order.order_number) throw new Error('The order number was not returned. Please contact the workshop before resubmitting.');

        if (feedback) feedback.textContent = isAr
          ? 'اوردرك (' + order.order_number + ') قيد التفعيل! جارٍ تحويلك إلى واتساب لتأكيد الاوردر، وسنتواصل معك قريباً.'
          : 'Your order (#' + order.order_number + ') is being processed! Redirecting you to WhatsApp to confirm—we will contact you shortly.';
        var message = isAr
          ? 'مرحباً، أود تأكيد اوردر رقم ' + order.order_number + '.'
          : 'Hello, I would like to confirm my order #' + order.order_number + '.';
        if (button) button.textContent = isAr ? 'تم حفظ الطلب — جارٍ التحويل…' : 'Order saved — redirecting…';
        window.ZahraCart.clearCart();
        setTimeout(function () {
          window.location.href = 'https://wa.me/' + SITE_CONFIG.whatsappDigits + '?text=' + encodeURIComponent(message);
        }, 900);
      } catch (error) {
        console.error('[Zahra checkout] Order save failed:', error);
        if (appliedCoupon && /discount code/i.test(error.message || '')) {
          window.ZahraCart.removeCoupon();
          this.renderCheckoutSummary();
        }
        if (feedback) feedback.textContent = (isAr ? 'تعذر حفظ الطلب: ' : 'We could not save your order: ') + (error.message || 'Please try again.');
        if (button) { button.disabled = false; button.innerHTML = originalButtonText; }
      }
    },
    showAddedToCartToast: function (productName) {
      var toast = document.getElementById('cartToastNotif');
      if (!toast) return;
      var msgEl = toast.querySelector('.cart-toast-msg');
      if (msgEl) msgEl.textContent = productName + ' — ' + TRANSLATIONS[this.currentLang].cartAddedToast;
      toast.classList.add('active');
      clearTimeout(toast._toastTimer);
      toast._toastTimer = setTimeout(function () { toast.classList.remove('active'); }, 2800);
    },

    // ── Responsive Image Attributes & Progressive High-Quality Downscaling ────
    isSameOriginImageUrl: function (url) {
      if (!url || typeof url !== 'string' || typeof window === 'undefined' || !window.location) return false;
      if (window.location.protocol === 'file:') return false;
      try {
        return new URL(url, window.location.href).origin === window.location.origin;
      } catch (e) {
        return false;
      }
    },

    isSupabaseStorageUrl: function (url) {
      return typeof url === 'string' && url.indexOf('https://qzyszxyzgxruhjwexrnn.supabase.co/storage/v1/object/public/') === 0;
    },

    buildResponsiveImageAttrs: function (url, responsiveMap, sizesAttr) {
      var safeUrl = escapeHtml(url || '');
      var entry = responsiveMap && url ? responsiveMap[url] : null;
      var srcsetAttr = '';
      if (entry && entry.w) {
        var candidates = [];
        [
          { key: 'w400', w: 400 },
          { key: 'w800', w: 800 },
          { key: 'w960', w: 960 },
          { key: 'w1200', w: 1200 }
        ].forEach(function (spec) {
          if (entry[spec.key] && Number(entry.w) > spec.w) {
            candidates.push(escapeHtml(entry[spec.key]) + ' ' + spec.w + 'w');
          }
        });
        if (candidates.length > 0) {
          candidates.push(safeUrl + ' ' + Number(entry.w) + 'w');
          srcsetAttr = ' srcset="' + candidates.join(', ') + '"';
        }
      }
      var sizes = sizesAttr ? ' sizes="' + escapeHtml(sizesAttr) + '"' : '';
      return srcsetAttr + sizes;
    },

    _downscaleCache: {},
    _downscaleQueue: [],
    _downscaleActive: 0,

    _processDownscaleQueue: function () {
      var self = this;
      while (self._downscaleActive < 2 && self._downscaleQueue.length > 0) {
        var task = self._downscaleQueue.shift();
        if (!task || !task.img || !task.img.isConnected) continue;
        self._downscaleActive++;
        self._runSteppedDownscale(task.img, task.origSrc, task.targetW, function () {
          self._downscaleActive = Math.max(0, self._downscaleActive - 1);
          self._processDownscaleQueue();
        });
      }
    },

    _applyEnhancedBlobUrl: function (img, origSrc, cacheKey, blobUrl) {
      if (!img || !img.isConnected) return;
      var currentOrig = img.dataset.originalSrc || img.currentSrc || img.getAttribute('src') || '';
      if (currentOrig !== origSrc && img.getAttribute('src') !== origSrc) return;
      img.dataset.originalSrc = origSrc;
      img.dataset.enhancedFor = cacheKey;
      if (!img.dataset.blobFallbackBound) {
        img.dataset.blobFallbackBound = '1';
        img.addEventListener('error', function () {
          if (img.dataset.originalSrc && img.getAttribute('src') !== img.dataset.originalSrc) {
            img.src = img.dataset.originalSrc;
          }
        });
      }
      img.removeAttribute('srcset');
      img.src = blobUrl;
    },

    _steppedCanvasFromSource: function (source, natW, natH, targetW, cb) {
      try {
        if (!natW || !natH || natW <= targetW * 1.2) {
          cb(null);
          return;
        }
        var aspect = natH / natW;
        var dw = targetW;
        var dh = Math.max(1, Math.round(dw * aspect));

        // Exact footprint area-averaging avoids Lanczos ringing/white-dot speckles on leather texture
        var srcCanvas = document.createElement('canvas');
        srcCanvas.width = natW;
        srcCanvas.height = natH;
        var sctx = srcCanvas.getContext('2d');
        if (!sctx) { cb(null); return; }
        sctx.drawImage(source, 0, 0, natW, natH);
        var src = sctx.getImageData(0, 0, natW, natH).data;

        var dstCanvas = document.createElement('canvas');
        dstCanvas.width = dw;
        dstCanvas.height = dh;
        var dctx = dstCanvas.getContext('2d');
        if (!dctx) { cb(null); return; }
        var out = dctx.createImageData(dw, dh);
        var dst = out.data;

        var scaleX = natW / dw;
        var scaleY = natH / dh;
        for (var dy = 0; dy < dh; dy++) {
          var sy0 = dy * scaleY;
          var sy1 = (dy + 1) * scaleY;
          var iy0 = Math.floor(sy0);
          var iy1 = Math.min(natH - 1, Math.floor(sy1));
          for (var dx = 0; dx < dw; dx++) {
            var sx0 = dx * scaleX;
            var sx1 = (dx + 1) * scaleX;
            var ix0 = Math.floor(sx0);
            var ix1 = Math.min(natW - 1, Math.floor(sx1));
            var r = 0, g = 0, b = 0, a = 0, wSum = 0;
            for (var sy = iy0; sy <= iy1; sy++) {
              var wy = (sy + 1 < sy1 ? sy + 1 : sy1) - (sy > sy0 ? sy : sy0);
              if (wy <= 0) continue;
              var rowOff = sy * natW;
              for (var sx = ix0; sx <= ix1; sx++) {
                var wx = (sx + 1 < sx1 ? sx + 1 : sx1) - (sx > sx0 ? sx : sx0);
                if (wx <= 0) continue;
                var wt = wx * wy;
                var idx = (rowOff + sx) * 4;
                r += src[idx] * wt;
                g += src[idx + 1] * wt;
                b += src[idx + 2] * wt;
                a += src[idx + 3] * wt;
                wSum += wt;
              }
            }
            var oidx = (dy * dw + dx) * 4;
            dst[oidx] = r / wSum;
            dst[oidx + 1] = g / wSum;
            dst[oidx + 2] = b / wSum;
            dst[oidx + 3] = a / wSum;
          }
        }
        dctx.putImageData(out, 0, 0);
        dstCanvas.toBlob(function (blob) {
          cb(blob || null);
        }, 'image/png');
      } catch (e) {
        cb(null);
      }
    },

    _runSteppedDownscale: function (img, origSrc, targetW, done) {
      var self = this;
      var cacheKey = origSrc + '|' + targetW;
      if (self._downscaleCache[cacheKey]) {
        self._applyEnhancedBlobUrl(img, origSrc, cacheKey, self._downscaleCache[cacheKey]);
        done();
        return;
      }

      var onBlobReady = function (blob) {
        if (blob) {
          var blobUrl = URL.createObjectURL(blob);
          self._downscaleCache[cacheKey] = blobUrl;
          self._applyEnhancedBlobUrl(img, origSrc, cacheKey, blobUrl);
        }
        done();
      };

      if (self.isSameOriginImageUrl(origSrc)) {
        self._steppedCanvasFromSource(img, img.naturalWidth, img.naturalHeight, targetW, onBlobReady);
        return;
      }

      if (self.isSupabaseStorageUrl(origSrc) && typeof fetch === 'function') {
        fetch(origSrc, { mode: 'cors', credentials: 'omit' })
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.blob();
          })
          .then(function (srcBlob) {
            var tempUrl = URL.createObjectURL(srcBlob);
            var offscreen = new Image();
            offscreen.onload = function () {
              self._steppedCanvasFromSource(offscreen, offscreen.naturalWidth, offscreen.naturalHeight, targetW, function (outBlob) {
                URL.revokeObjectURL(tempUrl);
                onBlobReady(outBlob);
              });
            };
            offscreen.onerror = function () {
              URL.revokeObjectURL(tempUrl);
              done();
            };
            offscreen.src = tempUrl;
          })
          .catch(function () {
            done();
          });
        return;
      }

      done();
    },

    _cardObserver: null,

    enhanceCardImages: function (rootEl) {
      var self = this;
      if (typeof document === 'undefined' || !document.createElement) return;
      var root = rootEl && rootEl.querySelectorAll ? rootEl : document;
      var imgs = root.querySelectorAll('.product-image-wrap img, .category-card-image, .product-main-image img');
      if (!imgs.length) return;

      var scheduleEnhance = function (img) {
        if (!img || !img.isConnected) return;
        var origSrc = img.dataset.originalSrc || img.currentSrc || img.getAttribute('src') || '';
        if (!origSrc || origSrc.indexOf('blob:') === 0 || origSrc.indexOf('data:') === 0) return;
        if (!img.complete || !img.naturalWidth) return;

        var curDpr = window.devicePixelRatio || 1;
        if (!self._baseDpr) self._baseDpr = curDpr;
        var pinchScale = (window.visualViewport && Number(window.visualViewport.scale)) || 1;
        var isZoomedIn = pinchScale > 1.05 || curDpr > self._baseDpr * 1.05;
        if (isZoomedIn) {
          if (img.dataset.originalSrc && img.getAttribute('src') !== img.dataset.originalSrc) {
            delete img.dataset.enhancedFor;
            delete img.dataset.queuedFor;
            img.src = img.dataset.originalSrc;
          }
          return;
        }

        var rect = img.getBoundingClientRect();
        if (!rect || rect.width < 20) return;
        var dpr = Math.min(Math.max(curDpr, 1), 3);
        var natOrigW = Number(img.dataset.origNaturalW || 0) || img.naturalWidth;
        if (!img.dataset.originalSrc) img.dataset.origNaturalW = String(img.naturalWidth);
        var targetScale = Math.min(Math.max(dpr * 1.5, 2.25), 3);
        var targetW = Math.min(
          natOrigW,
          1400,
          Math.max(Math.ceil(rect.width * targetScale), 640)
        );
        if (natOrigW <= targetW * 1.2) {
          if (img.dataset.originalSrc && img.getAttribute('src') !== img.dataset.originalSrc) {
            delete img.dataset.enhancedFor;
            delete img.dataset.queuedFor;
            img.src = img.dataset.originalSrc;
          }
          return;
        }

        var cacheKey = origSrc + '|' + targetW;
        if (img.dataset.enhancedFor === cacheKey) return;
        if (self._downscaleCache[cacheKey]) {
          self._applyEnhancedBlobUrl(img, origSrc, cacheKey, self._downscaleCache[cacheKey]);
          return;
        }
        if (img.dataset.queuedFor === cacheKey) return;
        img.dataset.queuedFor = cacheKey;
        self._downscaleQueue.push({ img: img, origSrc: origSrc, targetW: targetW });
        self._processDownscaleQueue();
      };

      if (!self._resizeEnhanceBound && typeof window !== 'undefined') {
        self._resizeEnhanceBound = true;
        var resizeTimer = null;
        var onViewportOrZoom = function () {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(function () {
            self.enhanceCardImages(document);
          }, 90);
        };
        window.addEventListener('resize', onViewportOrZoom);
        if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
          window.visualViewport.addEventListener('resize', onViewportOrZoom);
        }
      }

      if (!self._cardObserver && typeof IntersectionObserver === 'function') {
        self._cardObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var imgEl = entry.target;
              if (imgEl.complete && imgEl.naturalWidth > 0) {
                scheduleEnhance(imgEl);
              }
            }
          });
        }, { rootMargin: '250px' });
      }

      imgs.forEach(function (img) {
        if (self._cardObserver && !img.dataset.observedForEnhance) {
          img.dataset.observedForEnhance = '1';
          self._cardObserver.observe(img);
        }
        if (img.complete && img.naturalWidth > 0) {
          scheduleEnhance(img);
        } else if (!img.dataset.enhanceBound) {
          img.dataset.enhanceBound = '1';
          img.addEventListener('load', function () {
            scheduleEnhance(img);
          });
        }
      });
    },

    // ── Product Card HTML ───────────────────────────────────────────────────
    createProductCardHTML: function (p, lang, index) {
      var self = this;
      var isAr = lang === 'ar';
      var name = isAr ? p.name_ar : p.name_en;
      var cur = isAr ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en;
      var hasOldPrice = (p.old_price && Number(p.old_price) > Number(p.price)) || (p.oldPrice && Number(p.oldPrice) > Number(p.price));
      var oldPriceVal = p.old_price || p.oldPrice;
      var showDiscountBadge = hasOldPrice && (p.show_discount_badge !== false && p.showDiscountBadge !== false);
      var discountPct = hasOldPrice ? Math.round((1 - Number(p.price) / Number(oldPriceVal)) * 100) : 0;
      var isOutOfStock = p.is_out_of_stock === true || p.isOutOfStock === true;
      var isPriority = typeof index === 'number' && index < 4;
      var imgLoadingAttr = isPriority ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
        var rawCovers = Array.isArray(p.cover_photos) ? p.cover_photos : (Array.isArray(p.coverPhotos) ? p.coverPhotos : []);
        var coverList = [p.image].concat(rawCovers).filter(function (u, idx, arr) {
          return u && arr.indexOf(u) === idx;
        });
      var respMap = p.responsive_images || p.responsiveImages;
      var sizesAttr = '(max-width: 380px) 92vw, (max-width: 640px) 46vw, (max-width: 1024px) 32vw, 280px';
      var mediaHtml = '';
        if (coverList.length > 1) {
          mediaHtml = '<div class="product-cover-track" data-cover-count="' + coverList.length + '">' +
            coverList.map(function (coverUrl, slideIdx) {
            // Slides begin outside the visible card frame, so native lazy loading can
            // leave a blank panel during the first rotation. Preload the small cover set.
            var slideLoad = (slideIdx === 0 && isPriority) ? 'loading="eager" fetchpriority="high"' : 'loading="eager"';
            var slideResp = self.buildResponsiveImageAttrs(coverUrl, respMap, sizesAttr);
            return '<div class="product-cover-slide' + (slideIdx === 0 ? ' is-active' : '') + '"><img src="' + escapeHtml(coverUrl) + '"' + slideResp + ' data-fallback-src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(name) + '" width="1024" height="1024" decoding="async" ' + slideLoad + ' /></div>';
          }).join('') +
        '</div>';
      } else {
        var respAttrs = self.buildResponsiveImageAttrs(p.image, respMap, sizesAttr);
        mediaHtml = '<img src="' + escapeHtml(p.image) + '"' + respAttrs + ' alt="' + escapeHtml(name) + '" width="1024" height="1024" decoding="async" ' + imgLoadingAttr + ' />';
      }

      var priceHtml = (hasOldPrice ? '<span class="old-price-crossed"><span class="old-price-num">' + oldPriceVal + '</span> ' + cur + '</span>' : '') +
        '<span class="product-price-current">' + p.price + ' <span class="currency">' + cur + '</span></span>';

      var badgeFloatHtml = (showDiscountBadge && discountPct > 0)
        ? '<span class="product-badge-float discount-badge-float">-' + discountPct + '%</span>'
        : '';
      if (isOutOfStock) {
        badgeFloatHtml += '<span class="product-badge-float out-of-stock-badge">' + (isAr ? 'غير متوفر حالياً' : 'Out of Stock') + '</span>';
      }

      return '<article class="product-card" data-category="' + escapeHtml(p.category) + '" data-customizable="' + p.isCustomizable + '" data-price="' + p.price + '">' +
        '<a href="product.html?id=' + escapeHtml(p.id) + '" class="product-image-wrap" aria-label="' + escapeHtml(name) + '">' +
        badgeFloatHtml +
        mediaHtml +
        '</a>' +
        '<div class="product-info">' +
        '<span class="product-category-tag">' + escapeHtml(p.category) + '</span>' +
        '<h3 class="product-title"><a href="product.html?id=' + escapeHtml(p.id) + '">' + escapeHtml(name) + '</a></h3>' +
        '<div class="product-card-footer"><div class="product-price">' + priceHtml + '</div></div>' +
        '</div></article>';
    },

    initCoverSlideshows: function () {
      if (typeof document === 'undefined') return;
      var tracks = document.querySelectorAll('.product-cover-track[data-cover-count]');
      tracks.forEach(function (track) {
        track.querySelectorAll('.product-cover-slide img[data-fallback-src]').forEach(function (img) {
          if (img.dataset.coverFallbackBound) return;
          img.dataset.coverFallbackBound = '1';
          img.addEventListener('error', function () {
            var fallbackSrc = img.dataset.fallbackSrc;
            if (!fallbackSrc || img.dataset.coverFallbackApplied) return;
            img.dataset.coverFallbackApplied = '1';
            img.removeAttribute('srcset');
            img.removeAttribute('sizes');
            img.src = fallbackSrc;
          });
        });
        if (track.dataset.slideshowBound) return;
        var count = parseInt(track.getAttribute('data-cover-count'), 10) || 0;
        if (count < 2) return;
        var slides = track.querySelectorAll('.product-cover-slide');
        track.dataset.slideshowBound = '1';
        var current = 0;
        var paused = false;
        var card = track.closest('.product-card');
        if (card) {
          card.addEventListener('mouseenter', function () { paused = true; });
          card.addEventListener('mouseleave', function () { paused = false; });
        }
        var timer = setInterval(function () {
          if (!track.isConnected) {
            clearInterval(timer);
            return;
          }
          if (paused || (typeof document.hidden === 'boolean' && document.hidden)) return;
          current = (current + 1) % count;
          slides.forEach(function (slide, index) {
            slide.classList.toggle('is-active', index === current);
          });
        }, 3000);
      });
    },

    attachQuickOrderListeners: function () {
      var self = this;
      this.enhanceCardImages(document);
      this.initCoverSlideshows();
      document.querySelectorAll('.js-add-to-cart-btn').forEach(function (btn) {
        if (btn.dataset.cartListenerAttached) return;
        btn.dataset.cartListenerAttached = '1';
        btn.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          var product = PRODUCTS.find(function (p) { return p.id === btn.getAttribute('data-product-id'); });
          if (product) {
            window.ZahraCart.addItem(product, 1, '');
            self.showAddedToCartToast(self.currentLang === 'ar' ? product.name_ar : product.name_en);
          }
        });
      });
    }
  };

  document.addEventListener('DOMContentLoaded', function () { window.ZahraApp.init(); });
})();
