/**
 * Zahra Leather Crafts — Shop Catalog Controller
 * Alexandria, Egypt
 */

(function () {
  'use strict';

  let currentCategory = 'all';
  let currentSort = 'featured';

  function initShop() {
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = urlParams.get('cat');
    if (catParam) {
      currentCategory = catParam === 'crossbody' ? 'bags' : catParam;
    }

    setupCategoryTabs();
    setupFilters();
    renderShopProducts();

    // Scroll down to products / filter bar so first products appear on screen directly
    setTimeout(function () {
      const filterBar = document.querySelector('.shop-filter-bar');
      if (filterBar) {
        const header = document.getElementById('siteHeader');
        const headerHeight = header ? header.offsetHeight : 80;
        const rect = filterBar.getBoundingClientRect();
        const scrollTop = window.pageYOffset + rect.top - headerHeight - 15;
        window.scrollTo({
          top: Math.max(0, scrollTop),
          behavior: 'smooth'
        });
      }
    }, 50);

    window.addEventListener('zahra:langchange', function () {
      renderShopProducts();
    });

    window.addEventListener('zahra:productsloaded', function () {
      renderShopProducts();
    });
  }

  function setupCategoryTabs() {
    const tabsContainer = document.getElementById('shopCategoryTabs');
    if (!tabsContainer) return;

    const lang = window.ZahraApp.currentLang;
    const dict = TRANSLATIONS[lang];
    tabsContainer.setAttribute('aria-label', lang === 'ar' ? 'فئات المنتجات' : 'Product categories');

    let html = `
      <button type="button" class="filter-tab-btn ${currentCategory === 'all' ? 'active' : ''}" data-cat="all" aria-pressed="${currentCategory === 'all'}">
        ${dict.filterAll}
      </button>
    `;

    CATEGORIES.forEach(function (cat) {
      const name = lang === 'ar' ? cat.name_ar : cat.name_en;
      html += `
        <button type="button" class="filter-tab-btn ${currentCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}" aria-pressed="${currentCategory === cat.id}">
          ${name}
        </button>
      `;
    });

    tabsContainer.innerHTML = html;

    tabsContainer.querySelectorAll('.filter-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabsContainer.querySelectorAll('.filter-tab-btn').forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        currentCategory = btn.getAttribute('data-cat');
        renderShopProducts();
      });
    });
  }

  function setupFilters() {
    const sortSelect = document.getElementById('shopSortSelect');

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        currentSort = this.value;
        renderShopProducts();
      });
    }
  }

  function renderShopProducts() {
    const grid = document.getElementById('shopProductsGrid');
    const countEl = document.getElementById('shopProductsCount');
    if (!grid) return;

    const lang = window.ZahraApp.currentLang;
    const dict = TRANSLATIONS[lang];

    let items = PRODUCTS.filter(function (p) {
      if (p.is_visible === false || p.isVisible === false) return false;
      const additionalCategories = Array.isArray(p.additionalCategories) ? p.additionalCategories : [];
      if (currentCategory !== 'all' && p.category !== currentCategory && !additionalCategories.includes(currentCategory)) {
        return false;
      }
      return true;
    });

    // Sorting
    if (currentSort === 'price-low') {
      items.sort(function (a, b) { return a.price - b.price; });
    } else if (currentSort === 'price-high') {
      items.sort(function (a, b) { return b.price - a.price; });
    } else {
      // Featured
      items.sort(function (a, b) { return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0); });
    }

    if (countEl) {
      countEl.textContent = `${dict.showingProducts} ${items.length} ${dict.ofProducts} ${PRODUCTS.length}`;
    }

    if (items.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--text-muted);">
        <h3>${dict.searchNoResults}</h3>
      </div>`;
      return;
    }

    grid.innerHTML = items.map(function (p, idx) {
      return window.ZahraApp.createProductCardHTML(p, lang, idx);
    }).join('');

    window.ZahraApp.attachQuickOrderListeners();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('shopProductsGrid')) {
      initShop();
      document.addEventListener('zahra:categories-updated', function () {
        if (window.HIDDEN_CATEGORY_IDS && window.HIDDEN_CATEGORY_IDS.has(currentCategory)) {
          currentCategory = 'all';
        }
        setupCategoryTabs();
        renderShopProducts();
      });
    }
  });
})();
