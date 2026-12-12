/**
 * Zahra Leather Crafts — Full-Page Checkout & Confirmation Controller
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'zahra_last_order_confirmation';
  var confirmedOrderData = null;
  var activePhotoUploads = 0;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getLang() {
    return (window.ZahraApp && window.ZahraApp.currentLang) || document.documentElement.lang || 'en';
  }

  function formatMoney(val, isAr) {
    var num = Number(val) || 0;
    var cur = isAr ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en;
    return num.toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' ' + cur;
  }

  function getClient() {
    if (window.zahraSupabaseClient) return window.zahraSupabaseClient;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      window.zahraSupabaseClient = window.supabase.createClient(
        'https://qzyszxyzgxruhjwexrnn.supabase.co',
        'sb_publishable_eUdZyIx7UjRg0cBDa3e7Qw_GQUW-cwH'
      );
      return window.zahraSupabaseClient;
    }
    return null;
  }

  function updateStaticCopy() {
    var isAr = getLang() === 'ar';
    var setText = function (id, en, ar) {
      var el = document.getElementById(id);
      if (el) el.textContent = isAr ? ar : en;
    };

    setText('checkoutBackToShopLink', '← Back to Shop', '→ العودة للمتجر');
    setText('checkoutEmptyTitle', 'Your cart is empty', 'سلة التسوق فارغة');
    setText('checkoutEmptyDesc', 'Add handcrafted leather pieces to your cart before proceeding to checkout.', 'أضف منتجات جلدية إلى سلة التسوق أولاً لإتمام الطلب.');
    setText('checkoutBrowseBtn', 'Browse Products', 'تصفح المنتجات');
    setText('checkoutPageHeading', 'Customer & Delivery Information', 'بيانات العميل والتوصيل');
    setText('checkoutPageSubheading', "Fill in your delivery details below to send your order to Zahra's workshop.", 'اكتب بيانات التوصيل التالية لإرسال طلبك مباشرة إلى ورشة زهرة.');
    setText('checkoutSummaryTitle', 'Order Summary', 'ملخص الطلب');
    setText('checkoutSubtotalLabel', 'Subtotal', 'المجموع الفرعي');
    setText('checkoutShippingNote', 'Shipping fees will be calculated after confirmation', 'تُحسب مصاريف الشحن بعد تأكيد الطلب');
    setText('checkoutTotalLabel', 'Total', 'الإجمالي');

    var submitBtn = document.getElementById('checkoutPageSubmitBtn');
    if (submitBtn && !submitBtn.disabled) {
      submitBtn.textContent = isAr ? 'إرسال الطلب' : 'Send Order';
    }

    var promoInput = document.getElementById('checkoutPromoInput');
    if (promoInput) promoInput.placeholder = isAr ? 'كود الخصم' : 'PROMO CODE';
    var promoApplyBtn = document.getElementById('checkoutPromoApplyBtn');
    if (promoApplyBtn && !promoApplyBtn.disabled) {
      promoApplyBtn.textContent = isAr ? 'تطبيق' : 'Apply';
    }
  }

  function renderEditablePhotoGrid(gridEl, itemIdx, images, isAr) {
    if (!gridEl) return;
    if (!images || !images.length) {
      gridEl.innerHTML = '';
      gridEl.hidden = true;
      return;
    }
    gridEl.hidden = false;
    gridEl.innerHTML = images.map(function (url, imgIdx) {
      return '<div class="custom-image-thumb">' +
        '<img src="' + escapeHtml(url) + '" alt="Custom photo ' + (imgIdx + 1) + '" />' +
        '<button type="button" class="custom-image-remove-btn" data-remove-img-idx="' + imgIdx + '" aria-label="' + escapeHtml(isAr ? 'حذف الصورة' : 'Remove photo') + '">×</button>' +
      '</div>';
    }).join('');
    gridEl.querySelectorAll('.custom-image-remove-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var removeIdx = parseInt(btn.getAttribute('data-remove-img-idx'), 10);
        var current = (window.ZahraCart && window.ZahraCart.getItems()[itemIdx]) || null;
        var next = (current && Array.isArray(current.customImages) ? current.customImages.slice() : images.slice());
        if (!isNaN(removeIdx)) next.splice(removeIdx, 1);
        if (window.ZahraCart && typeof window.ZahraCart.updateCustomImages === 'function') {
          window.ZahraCart.updateCustomImages(itemIdx, next);
        }
        renderEditablePhotoGrid(gridEl, itemIdx, next, isAr);
      });
    });
  }

  function renderItemsList(container, items, isAr, options) {
    if (!container) return;
    var editable = Boolean(options && options.editable);
    var cur = isAr ? SITE_CONFIG.currency_ar : SITE_CONFIG.currency_en;
    var customLabel = isAr ? 'طلب تخصيص إضافي (اختياري):' : 'Any Additional Custom Request (Optional):';
    var addPhotoLabel = isAr ? 'إضافة / تغيير صورة' : 'Add / Change Photo';
    container.innerHTML = items.map(function (item, idx) {
      var name = isAr ? (item.name_ar || item.name_en) : (item.name_en || item.name_ar);
      var lineTotal = (Number(item.price || item.unit_price) || 0) * (Number(item.qty) || 1);
      var customNote = String(item.customNote || item.custom_note || '').trim();
      var customImages = Array.isArray(item.customImages)
        ? item.customImages.filter(Boolean)
        : (Array.isArray(item.custom_images) ? item.custom_images.filter(Boolean) : []);
      var variant = String(item.variant || '').trim();
      var customBlock = '';
      if (customNote || customImages.length > 0) {
        if (editable) {
          customBlock = '<div class="checkout-item-custom-edit">' +
            '<label class="checkout-item-custom-label" for="checkoutCustomNote_' + idx + '">' + escapeHtml(customLabel) + '</label>' +
            '<textarea id="checkoutCustomNote_' + idx + '" class="form-textarea checkout-item-custom-textarea" data-checkout-custom-idx="' + idx + '" rows="2" maxlength="400">' + escapeHtml(customNote) + '</textarea>' +
            '<div class="checkout-item-custom-photos-wrap" data-checkout-photos-idx="' + idx + '">' +
              '<div class="checkout-item-custom-photos-grid"' + (customImages.length ? '' : ' hidden') + '></div>' +
              '<label class="checkout-item-custom-photo-btn">' +
                '<input type="file" accept="image/*" multiple hidden data-checkout-photo-input-idx="' + idx + '" />' +
                '<span>📷 ' + escapeHtml(addPhotoLabel) + '</span>' +
              '</label>' +
              '<small class="checkout-item-photo-status" style="display:block; margin-top:4px; color:var(--text-muted);" hidden></small>' +
            '</div>' +
          '</div>';
        } else {
          var thumbsReadonly = customImages.length
            ? '<div class="checkout-item-custom-thumbs">' + customImages.map(function (url) {
                return '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer"><img src="' + escapeHtml(url) + '" class="checkout-item-custom-thumb" alt="Custom photo" /></a>';
              }).join('') + '</div>'
            : '';
          customBlock = (customNote ? '<p class="checkout-item-note checkout-item-custom"><strong>' + escapeHtml(isAr ? 'طلب تخصيص إضافي:' : 'Additional Custom Request:') + '</strong> ' + escapeHtml(customNote) + '</p>' : '') + thumbsReadonly;
        }
      }
      return '<div class="checkout-summary-item">' +
        '<img src="' + escapeHtml(item.image || 'assets/images/placeholder-product-bag-01.jpg') + '" class="checkout-summary-thumb" alt="' + escapeHtml(name) + '" />' +
        '<div class="checkout-summary-info">' +
          '<p class="checkout-item-name">' + escapeHtml(name) + '</p>' +
          (variant ? '<p class="checkout-item-note">' + escapeHtml(variant) + '</p>' : '') +
          customBlock +
        '</div>' +
        '<div class="checkout-item-qty-price">' +
          '<span class="checkout-item-qty">× ' + (Number(item.qty) || 1) + '</span>' +
          '<strong class="checkout-item-line-price">' + lineTotal.toLocaleString() + ' ' + cur + '</strong>' +
        '</div>' +
      '</div>';
    }).join('');

    if (editable && window.ZahraCart) {
      if (typeof window.ZahraCart.updateCustomNote === 'function') {
        container.querySelectorAll('.checkout-item-custom-textarea').forEach(function (textarea) {
          textarea.addEventListener('input', function () {
            var idx = parseInt(textarea.getAttribute('data-checkout-custom-idx'), 10);
            window.ZahraCart.updateCustomNote(idx, textarea.value);
          });
        });
      }
      container.querySelectorAll('.checkout-item-custom-photos-wrap').forEach(function (wrap) {
        var idx = parseInt(wrap.getAttribute('data-checkout-photos-idx'), 10);
        var gridEl = wrap.querySelector('.checkout-item-custom-photos-grid');
        var fileInput = wrap.querySelector('input[type="file"]');
        var statusEl = wrap.querySelector('.checkout-item-photo-status');
        var itemObj = items[idx];
        var imgs = itemObj && Array.isArray(itemObj.customImages) ? itemObj.customImages.filter(Boolean) : [];
        renderEditablePhotoGrid(gridEl, idx, imgs, isAr);

        if (fileInput) {
          fileInput.addEventListener('change', async function () {
            var files = Array.prototype.slice.call(fileInput.files || []);
            fileInput.value = '';
            if (!files.length) return;
            if (!window.ZahraApp || typeof window.ZahraApp.uploadCustomOrderImages !== 'function') return;
            var latestItem = window.ZahraCart.getItems()[idx] || {};
            var currentImgs = Array.isArray(latestItem.customImages) ? latestItem.customImages.slice() : [];
            var slotsLeft = Math.max(0, 5 - currentImgs.length);
            if (slotsLeft === 0) {
              if (statusEl) {
                statusEl.style.color = '#b43425';
                statusEl.textContent = isAr ? 'الحد الأقصى 5 صور لكل منتج.' : 'Maximum 5 photos per item.';
                statusEl.hidden = false;
              }
              return;
            }
            activePhotoUploads++;
            if (statusEl) {
              statusEl.style.color = '';
              statusEl.textContent = isAr ? 'جارٍ رفع الصورة…' : 'Uploading photo…';
              statusEl.hidden = false;
            }
            try {
              var newUrls = await window.ZahraApp.uploadCustomOrderImages(files.slice(0, slotsLeft), 'item');
              var merged = currentImgs.concat(newUrls).slice(0, 5);
              if (typeof window.ZahraCart.updateCustomImages === 'function') {
                window.ZahraCart.updateCustomImages(idx, merged);
              }
              renderEditablePhotoGrid(gridEl, idx, merged, isAr);
              if (statusEl) statusEl.hidden = true;
            } catch (err) {
              if (statusEl) {
                statusEl.style.color = '#b43425';
                statusEl.textContent = (isAr ? 'تعذر رفع الصورة: ' : 'Upload failed: ') + (err.message || 'Retry');
                statusEl.hidden = false;
              }
            } finally {
              activePhotoUploads = Math.max(0, activePhotoUploads - 1);
            }
          });
        }
      });
    }
  }

  function renderCheckoutSummary() {
    if (!window.ZahraCart) return;
    var isAr = getLang() === 'ar';
    var items = window.ZahraCart.getItems();
    var itemsEl = document.getElementById('checkoutPageItems');
    renderItemsList(itemsEl, items, isAr, { editable: true });

    var subtotal = window.ZahraCart.getSubtotal();
    var coupon = window.ZahraCart.getAppliedCoupon();
    var discountAmt = window.ZahraCart.getDiscountAmount();
    var total = window.ZahraCart.getTotal();

    var subRow = document.getElementById('checkoutSubtotalRow');
    var subVal = document.getElementById('checkoutSubtotalVal');
    var discRow = document.getElementById('checkoutDiscountRow');
    var discLabel = document.getElementById('checkoutDiscountLabel');
    var discVal = document.getElementById('checkoutDiscountVal');
    var totalEl = document.getElementById('checkoutPageTotal');

    var promoInputRow = document.getElementById('checkoutPromoInputRow');
    var promoAppliedBox = document.getElementById('checkoutPromoAppliedBox');
    var promoCodeName = document.getElementById('checkoutPromoCodeName');
    var promoPercent = document.getElementById('checkoutPromoPercent');

    if (coupon && discountAmt > 0) {
      if (subRow) subRow.style.display = 'flex';
      if (subVal) subVal.textContent = formatMoney(subtotal, isAr);
      if (discRow) discRow.style.display = 'flex';
      if (discLabel) discLabel.textContent = (isAr ? 'كود الخصم' : 'Discount') + ' (' + coupon.code + ')';
      if (discVal) discVal.textContent = '-' + formatMoney(discountAmt, isAr);
      if (promoInputRow) promoInputRow.style.display = 'none';
      if (promoAppliedBox) promoAppliedBox.style.display = 'flex';
      if (promoCodeName) promoCodeName.textContent = coupon.code;
      if (promoPercent) promoPercent.textContent = '(' + coupon.discount_percent + '% ' + (isAr ? 'خصم' : 'OFF') + ')';
    } else {
      if (subRow) subRow.style.display = 'none';
      if (discRow) discRow.style.display = 'none';
      if (promoInputRow) promoInputRow.style.display = 'flex';
      if (promoAppliedBox) promoAppliedBox.style.display = 'none';
    }

    if (totalEl) totalEl.textContent = formatMoney(total, isAr);
  }

  function showPromoMsg(msg, type) {
    var el = document.getElementById('checkoutPromoMsg');
    if (!el) return;
    if (!msg) {
      el.style.display = 'none';
      el.textContent = '';
      return;
    }
    el.textContent = msg;
    el.className = 'cart-discount-msg ' + type;
    el.style.display = 'block';
  }

  async function applyPromoCode() {
    var input = document.getElementById('checkoutPromoInput');
    var btn = document.getElementById('checkoutPromoApplyBtn');
    if (!input || !window.ZahraCart) return;
    var isAr = getLang() === 'ar';
    var code = input.value.trim().toUpperCase();
    if (!code) {
      input.focus();
      return;
    }
    if (window.ZahraCart.getAppliedCoupon()) {
      showPromoMsg(isAr ? 'يوجد كود خصم مفعل حالياً. يرجى إزالته أولاً.' : 'A discount code is already applied. Remove it first.', 'error');
      return;
    }
    var subtotal = window.ZahraCart.getSubtotal();
    if (btn) {
      btn.disabled = true;
      btn.textContent = isAr ? 'جاري التحقق…' : 'Checking…';
    }
    try {
      var sb = getClient();
      if (!sb) {
        showPromoMsg(isAr ? 'حدث خطأ في الاتصال. حاول مرة أخرى.' : 'Connection error. Please try again.', 'error');
        return;
      }
      var result = null;
      var rpcRes = await sb.rpc('validate_discount_code', { p_code: code, p_subtotal: subtotal });
      if (!rpcRes.error && rpcRes.data) {
        result = rpcRes.data;
      } else {
        var queryRes = await sb.from('discount_codes').select('*').ilike('code', code).maybeSingle();
        if (queryRes.error || !queryRes.data) {
          result = {
            valid: false,
            message: 'Invalid discount code. Please check and try again.',
            message_ar: 'كود الخصم غير صحيح. يرجى التأكد وإعادة المحاولة.'
          };
        } else {
          var c = queryRes.data;
          if (!c.is_active || (c.valid_until && new Date(c.valid_until) < new Date()) || (c.max_uses && Number(c.used_count || 0) >= Number(c.max_uses))) {
            result = { valid: false, message: 'This discount code is no longer available.', message_ar: 'كود الخصم هذا لم يعد متاحاً.' };
          } else if (c.min_cart_value > 0 && subtotal < Number(c.min_cart_value)) {
            result = {
              valid: false,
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
        showPromoMsg(isAr ? (result.message_ar || result.message) : result.message, 'success');
        renderCheckoutSummary();
      } else {
        showPromoMsg(result ? (isAr ? (result.message_ar || result.message) : result.message) : 'Invalid discount code.', 'error');
      }
    } catch (err) {
      showPromoMsg(isAr ? 'تعذر التحقق من الكود.' : 'Could not validate code. Please try again.', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = isAr ? 'تطبيق' : 'Apply';
      }
    }
  }

  function renderConfirmationView(data) {
    confirmedOrderData = data;
    var isAr = getLang() === 'ar';
    var emptyView = document.getElementById('checkoutEmptyView');
    var formView = document.getElementById('checkoutFormView');
    var confirmView = document.getElementById('checkoutConfirmationView');
    if (emptyView) emptyView.hidden = true;
    if (formView) formView.hidden = true;
    if (confirmView) confirmView.hidden = false;

    var firstName = String(data.customer_name || '').trim().split(/\s+/)[0] || (isAr ? 'عميلنا العزيز' : 'there');
    var setText = function (id, text) {
      var el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText('confirmSummaryToggleText', isAr ? 'ملخص الطلب' : 'Order summary');
    setText('confirmSummaryTotal', formatMoney(data.product_total, isAr));
    setText('confirmOrderNumber', (isAr ? 'تأكيد رقم #' : 'Confirmation #') + data.order_number);
    setText('confirmThanksHeading', isAr ? ('شكراً لك يا ' + firstName + '!') : ('Thank you, ' + firstName + '!'));

    setText('confirmCard1Title', isAr ? 'تم تأكيد استلام طلبك' : 'Your order is confirmed');
    setText('confirmCard1Text', isAr ? 'ستصلك رسالة تأكيد الطلب عبر واتساب خلال 24 ساعة.' : "You'll receive a confirmation message on WhatsApp within 24 hours.");
    setText('confirmWhatsAppBtnText', isAr ? 'تأكيد الطلب عبر واتساب الآن' : 'Confirm via WhatsApp Now');

    var waBtn = document.getElementById('confirmWhatsAppBtn');
    if (waBtn) {
      var waMsg = isAr
        ? 'مرحباً، أود تأكيد طلبي رقم ' + data.order_number + '.'
        : 'Hello, I would like to confirm my order #' + data.order_number + '.';
      waBtn.href = 'https://wa.me/' + SITE_CONFIG.whatsappDigits + '?text=' + encodeURIComponent(waMsg);
    }

    var setDetailRow = function (id, label, value) {
      var el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = '<span class="order-confirm-detail-label">' + escapeHtml(label) + ':</span> <span class="order-confirm-detail-val">' + escapeHtml(value || '') + '</span>';
    };

    setText('confirmCard3Title', isAr ? 'تفاصيل الطلب' : 'Order details');
    setText('confirmCard3Subtitle', isAr ? 'ستصلك تحديثات تجهيز وشحن الطلب مباشرة عبر واتساب.' : "You'll receive shipping and delivery updates directly on WhatsApp.");
    setText('confirmContactTitle', isAr ? 'بيانات التواصل' : 'Contact information');
    setDetailRow('confirmCustomerName', isAr ? 'الاسم' : 'Name', data.customer_name || '');
    setDetailRow('confirmPhonePrimary', isAr ? 'رقم الهاتف الأساسي' : 'Primary phone number', data.customer_phone || '');

    var secPhoneEl = document.getElementById('confirmPhoneSecondary');
    if (secPhoneEl) {
      if (data.customer_secondary_phone) {
        setDetailRow('confirmPhoneSecondary', isAr ? 'رقم الهاتف الإضافي' : 'Secondary phone number', data.customer_secondary_phone);
        secPhoneEl.hidden = false;
      } else {
        secPhoneEl.hidden = true;
      }
    }

    setText('confirmAddressTitle', isAr ? 'عنوان التوصيل' : 'Shipping address');
    setDetailRow('confirmAddressLine', isAr ? 'العنوان' : 'Address', data.customer_address || '');
    setDetailRow('confirmCityLine', isAr ? 'المدينة' : 'City', data.customer_city || '');

    var notesGroup = document.getElementById('confirmNotesGroup');
    if (notesGroup) {
      if (data.customer_notes) {
        setText('confirmNotesTitle', isAr ? 'ملاحظات إضافية' : 'Additional notes');
        setText('confirmNotesText', data.customer_notes);
        notesGroup.hidden = false;
      } else {
        notesGroup.hidden = true;
      }
    }

    setText('confirmContinueBtn', isAr ? 'متابعة التسوق' : 'Continue Shopping');

    // Populate collapsible summary items & totals
    renderItemsList(document.getElementById('confirmSummaryItems'), data.items || [], isAr);
    var totalsEl = document.getElementById('confirmSummaryTotals');
    if (totalsEl) {
      var html = '';
      if (Number(data.discount_amount) > 0) {
        html += '<div class="checkout-breakdown-row"><span>' + (isAr ? 'المجموع الفرعي' : 'Subtotal') + '</span><span>' + formatMoney(data.subtotal, isAr) + '</span></div>';
        html += '<div class="checkout-breakdown-row checkout-discount-val"><span>' + (isAr ? 'الخصم' : 'Discount') + (data.discount_code ? ' (' + escapeHtml(data.discount_code) + ')' : '') + '</span><span>-' + formatMoney(data.discount_amount, isAr) + '</span></div>';
      }
      html += '<div class="checkout-breakdown-row checkout-breakdown-total"><span>' + (isAr ? 'الإجمالي' : 'Total') + '</span><strong>' + formatMoney(data.product_total, isAr) + '</strong></div>';
      html += '<p class="checkout-shipping-subnote">' + (isAr ? 'تُحسب مصاريف الشحن بعد تأكيد الطلب' : 'Shipping fees will be calculated after confirmation') + '</p>';
      totalsEl.innerHTML = html;
    }
  }

  function updateViewVisibility() {
    updateStaticCopy();
    if (confirmedOrderData) {
      renderConfirmationView(confirmedOrderData);
      return;
    }
    var emptyView = document.getElementById('checkoutEmptyView');
    var formView = document.getElementById('checkoutFormView');
    var confirmView = document.getElementById('checkoutConfirmationView');
    var hasItems = window.ZahraCart && window.ZahraCart.getCount() > 0;

    if (hasItems) {
      if (emptyView) emptyView.hidden = true;
      if (formView) formView.hidden = false;
      if (confirmView) confirmView.hidden = true;
      renderCheckoutSummary();
      return;
    }

    try {
      var cached = sessionStorage.getItem(STORAGE_KEY);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && parsed.order_number) {
          renderConfirmationView(parsed);
          return;
        }
      }
    } catch (e) { /* ignore storage parse issues */ }

    if (emptyView) emptyView.hidden = false;
    if (formView) formView.hidden = true;
    if (confirmView) confirmView.hidden = true;
  }

  async function handleCheckoutSubmit(event) {
    event.preventDefault();
    var form = document.getElementById('fullCheckoutForm');
    if (form && !form.reportValidity()) return;

    var isAr = getLang() === 'ar';
    var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var customerName = g('checkoutPageName');
    var customerPhone = g('checkoutPagePhone');
    var customerSecondaryPhone = g('checkoutPageSecondaryPhone');
    var customerCity = g('checkoutPageCity');
    var customerAddress = g('checkoutPageAddress');
    var customerNotes = g('checkoutPageNotes');

    if (!customerName || !customerPhone || !customerSecondaryPhone || !customerCity || !customerAddress) {
      alert(TRANSLATIONS[getLang()].validationAlert);
      return;
    }

    if (activePhotoUploads > 0) {
      var fbEl = document.getElementById('checkoutPageFeedback');
      if (fbEl) {
        fbEl.style.color = '#b43425';
        fbEl.textContent = isAr ? 'يرجى الانتظار حتى يكتمل رفع الصورة…' : 'Please wait for your photo(s) to finish uploading…';
        fbEl.hidden = false;
      }
      return;
    }

    if (window.ZahraCart && typeof window.ZahraCart.updateCustomNote === 'function') {
      document.querySelectorAll('#checkoutPageItems .checkout-item-custom-textarea').forEach(function (textarea) {
        var idx = parseInt(textarea.getAttribute('data-checkout-custom-idx'), 10);
        window.ZahraCart.updateCustomNote(idx, textarea.value);
      });
    }

    var cartItems = window.ZahraCart ? window.ZahraCart.getItems() : [];
    if (!cartItems.length) {
      updateViewVisibility();
      return;
    }

    var appliedCoupon = window.ZahraCart.getAppliedCoupon();
    var subtotal = window.ZahraCart.getSubtotal();
    var discountAmount = window.ZahraCart.getDiscountAmount();
    var productTotal = window.ZahraCart.getTotal();

    var submitBtn = document.getElementById('checkoutPageSubmitBtn');
    var feedbackEl = document.getElementById('checkoutPageFeedback');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = isAr ? 'جارٍ إرسال الطلب…' : 'Sending your order…';
    }
    if (feedbackEl) {
      feedbackEl.style.color = '';
      feedbackEl.textContent = isAr ? 'جارٍ حفظ طلبك بأمان…' : 'Saving your order securely…';
      feedbackEl.hidden = false;
    }

    try {
      var client = getClient();
      if (!client) throw new Error('The order service is unavailable. Please try again shortly.');

      var payload = {
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_secondary_phone: customerSecondaryPhone,
        customer_city: customerCity,
        customer_address: customerAddress,
        customer_notes: customerNotes,
        discount_code: appliedCoupon && appliedCoupon.code ? appliedCoupon.code : null,
        items: cartItems.map(function (item) {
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
      if (!order || !order.order_number) {
        throw new Error('The order number was not returned. Please contact the workshop before resubmitting.');
      }

      var confirmationSnapshot = {
        order_number: order.order_number,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_secondary_phone: customerSecondaryPhone,
        customer_city: customerCity,
        customer_address: customerAddress,
        customer_notes: customerNotes,
        subtotal: order.subtotal !== undefined ? order.subtotal : subtotal,
        discount_amount: order.discount_amount !== undefined ? order.discount_amount : discountAmount,
        discount_code: appliedCoupon && appliedCoupon.code ? appliedCoupon.code : null,
        product_total: order.product_total !== undefined ? order.product_total : productTotal,
        items: cartItems
      };

      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(confirmationSnapshot));
      } catch (e) { /* ignore */ }

      window.ZahraCart.clearCart();
      renderConfirmationView(confirmationSnapshot);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('[Zahra Checkout] Failed:', error);
      if (appliedCoupon && /discount code/i.test(error.message || '')) {
        window.ZahraCart.removeCoupon();
        renderCheckoutSummary();
      }
      if (feedbackEl) {
        feedbackEl.style.color = '#b43425';
        feedbackEl.textContent = (isAr ? 'تعذر حفظ الطلب: ' : 'We could not save your order: ') + (error.message || 'Please try again.');
        feedbackEl.hidden = false;
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = isAr ? 'إرسال الطلب' : 'Send Order';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Clear any stale confirmation when user comes here with active items in cart
    if (window.ZahraCart && window.ZahraCart.getCount() > 0) {
      try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    }

    var form = document.getElementById('fullCheckoutForm');
    if (form) form.addEventListener('submit', handleCheckoutSubmit);

    var promoApplyBtn = document.getElementById('checkoutPromoApplyBtn');
    if (promoApplyBtn) promoApplyBtn.addEventListener('click', applyPromoCode);

    var promoInput = document.getElementById('checkoutPromoInput');
    if (promoInput) {
      promoInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyPromoCode();
        }
      });
    }

    var promoRemoveBtn = document.getElementById('checkoutPromoRemoveBtn');
    if (promoRemoveBtn) {
      promoRemoveBtn.addEventListener('click', function () {
        if (window.ZahraCart) window.ZahraCart.removeCoupon();
        showPromoMsg('', '');
        renderCheckoutSummary();
      });
    }

    var summaryToggle = document.getElementById('confirmSummaryToggle');
    var summaryPanel = document.getElementById('confirmSummaryPanel');
    if (summaryToggle && summaryPanel) {
      summaryToggle.addEventListener('click', function () {
        var expanded = summaryToggle.getAttribute('aria-expanded') === 'true';
        summaryToggle.setAttribute('aria-expanded', String(!expanded));
        summaryToggle.classList.toggle('expanded', !expanded);
        summaryPanel.hidden = expanded;
      });
    }

    window.addEventListener('zahra:langchange', updateViewVisibility);
    window.addEventListener('zahra:cartchange', function () {
      if (!confirmedOrderData) updateViewVisibility();
    });

    updateViewVisibility();
  });
})();
