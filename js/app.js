/**
 * Zahra Leather Crafts — Application Core & Bilingual Controller
 * Alexandria, Egypt
 */

(function () {
  'use strict';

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
        if (dict[key]) el.setAttribute('placeholder', dict[key]);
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

    setupCustomOrderModal: function () {
      var openBtn = document.getElementById('customOrderOpenBtn');
      var backdrop = document.getElementById('customOrderModalBackdrop');
      var closeBtn = document.querySelector('.custom-order-modal-close');
      var form = document.getElementById('customOrderForm');
      var imageInput = document.getElementById('customOrderImage');
      var preview = document.getElementById('customImagePreview');
      var previewImg = document.getElementById('customImagePreviewImg');
      var fileName = document.getElementById('customImageFileName');
      if (!openBtn || !backdrop || !form || !imageInput) return;

      var self = this;
      var previewUrl = '';

      function openModal() {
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
        var file = imageInput.files && imageInput.files[0];
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        if (!file) {
          preview.hidden = true;
          return;
        }
        previewUrl = URL.createObjectURL(file);
        previewImg.src = previewUrl;
        fileName.textContent = file.name;
        preview.hidden = false;
      });

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;

        var customerName = document.getElementById('customOrderName').value.trim();
        var phone = document.getElementById('customOrderPhone').value.trim();
        var secondaryPhone = document.getElementById('customOrderSecondaryPhone').value.trim();
        var location = document.getElementById('customOrderLocation').value.trim();
        var description = document.getElementById('customOrderDescription').value.trim();
        var color = document.getElementById('customOrderColor').value.trim();
        var dimensions = document.getElementById('customOrderDimensions').value.trim();
        var notes = document.getElementById('customOrderNotes').value.trim();
        var selectedFile = imageInput.files[0];
        var isArabic = self.currentLang === 'ar';
        var message;

        if (isArabic) {
          message = 'مرحباً زهرة، أود طلب تصميم قطعة مخصصة.\n\n' +
            'وصف القطعة: ' + description + '\n' +
            'اللون: ' + color + '\n' +
            'المقاسات: ' + dimensions + '\n' +
            'تفاصيل إضافية: ' + (notes || 'لا يوجد') + '\n' +
            'اسم الصورة المرجعية: ' + selectedFile.name + '\n\n' +
            'سأرفق الصورة المرجعية في هذه المحادثة الآن.';
        } else {
          message = 'Hello Zahra, I would like to order a custom-designed piece.\n\n' +
            'Product description: ' + description + '\n' +
            'Color: ' + color + '\n' +
            'Dimensions: ' + dimensions + '\n' +
            'Additional details: ' + (notes || 'None') + '\n' +
            'Reference image filename: ' + selectedFile.name + '\n\n' +
            'I will attach the selected reference image in this chat now.';
        }

        message += '\n\nCustomer details:\n' +
          'Name: ' + customerName + '\n' +
          'Primary phone: ' + phone + '\n' +
          'Secondary phone: ' + secondaryPhone + '\n' +
          'Delivery location: ' + location;

        window.open('https://wa.me/' + SITE_CONFIG.whatsappDigits + '?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
        closeModal();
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
        self.closeCartDrawer(); self.openCheckoutModal();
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
      itemsEl.innerHTML = items.map(function (item) {
        var n = isAr ? item.name_ar : item.name_en;
        return '<div class="cart-item" data-id="' + item.id + '">' +
          '<img src="' + item.image + '" class="cart-item-img" alt="' + n + '" />' +
          '<div class="cart-item-info">' +
          '<p class="cart-item-name">' + n + '</p>' +
          (item.customNote ? '<p class="cart-item-note">✨ ' + item.customNote + '</p>' : '') +
          '<p class="cart-item-price">' + (item.price * item.qty) + ' <span>' + cur + '</span></p>' +
          '<div class="cart-item-qty-row">' +
          '<button class="cart-qty-btn js-cart-qty-dec" data-id="' + item.id + '" aria-label="-">−</button>' +
          '<span class="cart-qty-value">' + item.qty + '</span>' +
          '<button class="cart-qty-btn js-cart-qty-inc" data-id="' + item.id + '" aria-label="+">+</button>' +
          '</div></div>' +
          '<button class="cart-remove-btn js-cart-remove" data-id="' + item.id + '" aria-label="' + dict.cartRemoveItem + '">' +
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
          var item = window.ZahraCart.getItems().find(function (i) { return i.id === id; });
          if (item) { item.qty <= 1 ? window.ZahraCart.removeItem(id) : window.ZahraCart.updateQty(id, item.qty - 1); }
        });
      });
      itemsEl.querySelectorAll('.js-cart-qty-inc').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-id');
          var item = window.ZahraCart.getItems().find(function (i) { return i.id === id; });
          if (item) window.ZahraCart.updateQty(id, item.qty + 1);
        });
      });
      itemsEl.querySelectorAll('.js-cart-remove').forEach(function (btn) {
        btn.addEventListener('click', function () { window.ZahraCart.removeItem(btn.getAttribute('data-id')); });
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
        return '<div class="checkout-summary-item">' +
          '<img src="' + item.image + '" class="checkout-summary-thumb" alt="' + n + '" />' +
          '<div class="checkout-summary-info"><p class="checkout-item-name">' + n + '</p>' +
          (item.customNote ? '<p class="checkout-item-note">✨ ' + item.customNote + '</p>' : '') + '</div>' +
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
      var customerAddress = g('checkoutAddress');
      var customerNotes = g('checkoutNotes');
      if (!customerName || !customerPhone || !customerSecondaryPhone || !customerAddress) {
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
            return { id: item.id, qty: item.qty, custom_note: item.customNote || '', variant: item.variant || '' };
          })
        };
        var result = await client.rpc('create_customer_order', { p_order: payload });
        if (result.error) throw result.error;
        var order = result.data;
        if (!order || !order.order_number) throw new Error('The order number was not returned. Please contact the workshop before resubmitting.');

        if (feedback) feedback.textContent = isAr
          ? 'طلبك (' + order.order_number + ') قيد المعالجة! جارٍ تحويلك إلى واتساب للتأكيد، وسنتواصل معك قريباً.'
          : 'Your order (#' + order.order_number + ') is being processed! Redirecting you to WhatsApp to confirm—we will contact you shortly.';
        var message = isAr
          ? 'مرحباً، أود تأكيد طلبي رقم ' + order.order_number + '.'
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

    // ── Product Card HTML ───────────────────────────────────────────────────
    createProductCardHTML: function (p, lang) {
      var isAr = lang === 'ar';
      var name = isAr ? p.name_ar : p.name_en;
      var cur = isAr ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en;
      var hasOldPrice = (p.old_price && Number(p.old_price) > Number(p.price)) || (p.oldPrice && Number(p.oldPrice) > Number(p.price));
      var oldPriceVal = p.old_price || p.oldPrice;
      var showDiscountBadge = hasOldPrice && (p.show_discount_badge !== false && p.showDiscountBadge !== false);
      var discountPct = hasOldPrice ? Math.round((1 - Number(p.price) / Number(oldPriceVal)) * 100) : 0;
      var isOutOfStock = p.is_out_of_stock === true || p.isOutOfStock === true;

      var priceHtml = (hasOldPrice ? '<span class="old-price-crossed"><span class="old-price-num">' + oldPriceVal + '</span> ' + cur + '</span>' : '') +
        '<span class="product-price-current">' + p.price + ' <span class="currency">' + cur + '</span></span>';

      var badgeFloatHtml = (showDiscountBadge && discountPct > 0)
        ? '<span class="product-badge-float discount-badge-float">-' + discountPct + '%</span>'
        : '';
      if (isOutOfStock) {
        badgeFloatHtml += '<span class="product-badge-float out-of-stock-badge">' + (isAr ? 'غير متوفر حالياً' : 'Out of Stock') + '</span>';
      }

      return '<article class="product-card" data-category="' + p.category + '" data-customizable="' + p.isCustomizable + '" data-price="' + p.price + '">' +
        '<a href="product.html?id=' + p.id + '" class="product-image-wrap" aria-label="' + name + '">' +
        badgeFloatHtml +
        '<img src="' + p.image + '" alt="' + name + '" loading="lazy" />' +
        '</a>' +
        '<div class="product-info">' +
        '<span class="product-category-tag">' + p.category + '</span>' +
        '<h3 class="product-title"><a href="product.html?id=' + p.id + '">' + name + '</a></h3>' +
        '<div class="product-card-footer"><div class="product-price">' + priceHtml + '</div></div>' +
        '</div></article>';
    },

    attachQuickOrderListeners: function () {
      var self = this;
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
