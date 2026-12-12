/**
 * Zahra Leather Crafts — Cart Engine
 * Alexandria, Egypt
 *
 * Cart items are persisted in localStorage under 'zahra_cart'.
 * Each item: { id, name_en, name_ar, price, image, qty, customNote }
 */

(function () {
  'use strict';

  var CART_KEY = 'zahra_cart';
  var COUPON_KEY = 'zahra_active_coupon';

  // ─── Core helpers ────────────────────────────────────────────────────────────

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function loadCoupon() {
    try {
      return JSON.parse(localStorage.getItem(COUPON_KEY)) || null;
    } catch (e) {
      return null;
    }
  }

  function saveCoupon(coupon) {
    if (coupon) {
      localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
    } else {
      localStorage.removeItem(COUPON_KEY);
    }
    window.dispatchEvent(new CustomEvent('zahra:cartchange'));
  }

  function calcSubtotal(cart) {
    return cart.reduce(function (sum, item) { return sum + (Number(item.price) * Number(item.qty)); }, 0);
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();

    // Re-validate coupon against minimum cart value when cart changes
    var coupon = loadCoupon();
    if (coupon) {
      var subtotal = calcSubtotal(cart);
      if (cart.length === 0) {
        localStorage.removeItem(COUPON_KEY);
      } else if (coupon.min_cart_value && Number(coupon.min_cart_value) > 0 && subtotal < Number(coupon.min_cart_value)) {
        localStorage.removeItem(COUPON_KEY);
        window.dispatchEvent(new CustomEvent('zahra:couponremoved', {
          detail: {
            code: coupon.code,
            min_cart_value: coupon.min_cart_value
          }
        }));
      }
    }

    window.dispatchEvent(new CustomEvent('zahra:cartchange'));
  }

  function updateCartBadge() {
    var cart = loadCart();
    var total = cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
    document.querySelectorAll('.cart-badge').forEach(function (el) {
      el.textContent = total;
      el.style.display = total > 0 ? 'flex' : 'none';
    });
  }

  // ─── Public API ──────────────────────────────────────────────────────────────

  window.ZahraCart = {

    getItems: function () {
      return loadCart();
    },

    getCount: function () {
      return loadCart().reduce(function (sum, item) { return sum + item.qty; }, 0);
    },

    getSubtotal: function () {
      return calcSubtotal(loadCart());
    },

    getAppliedCoupon: function () {
      return loadCoupon();
    },

    setAppliedCoupon: function (coupon) {
      saveCoupon(coupon);
    },

    removeCoupon: function () {
      saveCoupon(null);
    },

    getDiscountAmount: function () {
      var coupon = loadCoupon();
      if (!coupon) return 0;
      var subtotal = this.getSubtotal();
      if (coupon.min_cart_value && Number(coupon.min_cart_value) > 0 && subtotal < Number(coupon.min_cart_value)) {
        return 0;
      }
      return Math.round(subtotal * (Number(coupon.discount_percent) / 100));
    },

    getTotal: function () {
      var subtotal = this.getSubtotal();
      var discount = this.getDiscountAmount();
      return Math.max(0, subtotal - discount);
    },

    addItem: function (product, qty, customNote, customerInfo, variant, customImages) {
      var cart = loadCart();
      variant = String(variant || '').trim();
      customNote = String(customNote || '').trim();
      customImages = Array.isArray(customImages) ? customImages.filter(Boolean).map(String) : [];
      var customImagesKey = JSON.stringify(customImages);
      var existing = cart.find(function (i) {
        return i.id === product.id &&
          (i.variant || '') === variant &&
          (i.customNote || '') === customNote &&
          JSON.stringify(Array.isArray(i.customImages) ? i.customImages : []) === customImagesKey;
      });
      if (existing) {
        existing.qty += (qty || 1);
        if (customerInfo) {
          existing.customerName = customerInfo.customerName;
          existing.customerPhone = customerInfo.customerPhone;
          existing.customerAddress = customerInfo.customerAddress;
        }
      } else {
        cart.push({
          id: product.id,
          name_en: product.name_en,
          name_ar: product.name_ar,
          price: product.price,
          image: product.image,
          qty: qty || 1,
          variant: variant,
          customNote: customNote,
          customImages: customImages,
          customerName: customerInfo ? customerInfo.customerName : '',
          customerPhone: customerInfo ? customerInfo.customerPhone : '',
          customerAddress: customerInfo ? customerInfo.customerAddress : ''
        });
      }
      saveCart(cart);
    },

    removeItem: function (productId, itemIndex) {
      var cart = loadCart();
      if (typeof itemIndex === 'number' && !isNaN(itemIndex) && itemIndex >= 0 && itemIndex < cart.length && cart[itemIndex].id === productId) {
        cart.splice(itemIndex, 1);
      } else {
        cart = cart.filter(function (i) { return i.id !== productId; });
      }
      saveCart(cart);
    },

    updateQty: function (productId, newQty, itemIndex) {
      var cart = loadCart();
      var item = (typeof itemIndex === 'number' && !isNaN(itemIndex) && itemIndex >= 0 && itemIndex < cart.length && cart[itemIndex].id === productId)
        ? cart[itemIndex]
        : cart.find(function (i) { return i.id === productId; });
      if (item) {
        item.qty = Math.max(1, newQty);
        saveCart(cart);
      }
    },

    updateCustomNote: function (itemIndex, newNote) {
      var cart = loadCart();
      if (typeof itemIndex === 'number' && !isNaN(itemIndex) && itemIndex >= 0 && itemIndex < cart.length) {
        cart[itemIndex].customNote = String(newNote || '').trim();
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
      }
    },

    updateCustomImages: function (itemIndex, newImages) {
      var cart = loadCart();
      if (typeof itemIndex === 'number' && !isNaN(itemIndex) && itemIndex >= 0 && itemIndex < cart.length) {
        cart[itemIndex].customImages = Array.isArray(newImages) ? newImages.filter(Boolean).map(String) : [];
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
      }
    },

    clearCart: function () {
      localStorage.removeItem(COUPON_KEY);
      saveCart([]);
    },

    init: function () {
      updateCartBadge();
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.ZahraCart.init();
  });
})();
