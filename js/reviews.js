/**
 * Zahra Leather Crafts — Reviews Engine
 * Handles customer review submissions (with Supabase Storage upload)
 * and rendering of approved reviews on reviews.html and homepage.
 */

(function () {
  'use strict';

  const SUPABASE_URL = 'https://qzyszxyzgxruhjwexrnn.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_eUdZyIx7UjRg0cBDa3e7Qw_GQUW-cwH';

  let client = null;
  function getClient() {
    if (!client && window.supabase && typeof window.supabase.createClient === 'function') {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return client;
  }

  // ─── RENDER STAR RATING HELPER ──────────────────────────────────────────
  function renderStars(rating) {
    const r = Math.max(1, Math.min(5, Math.round(rating || 5)));
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      stars += `<span class="${i <= r ? 'star-filled' : 'star-empty'}">${i <= r ? '★' : '☆'}</span>`;
    }
    return stars;
  }

  function formatDate(isoStr, isAr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return '';
    }
  }

  function escapeHtml(str) {
    if (typeof str !== 'string') return str || '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ─── 1. LOAD HOMEPAGE REVIEWS ───────────────────────────────────────────
  async function loadHomepageReviews() {
    const container = document.getElementById('homepageReviewsContainer');
    if (!container) return;

    const sb = getClient();
    if (!sb) return;

    const lang = (window.ZahraApp && window.ZahraApp.currentLang) || document.documentElement.lang || 'ar';
    const isAr = lang === 'ar';

    try {
      const { data, error } = await sb
        .from('reviews')
        .select('*')
        .eq('status', 'approved')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) {
        console.warn('[Zahra Reviews] Could not load homepage reviews:', error.message);
        return;
      }

      if (data && data.length > 0) {
        container.innerHTML = data.map(r => {
          const stars = renderStars(r.rating);
          const date = formatDate(r.created_at, isAr);
          const hasImage = r.image_url && r.show_image !== false;
          const initial = (r.customer_name || 'Z').trim().charAt(0).toUpperCase();

          return `
            <article class="public-review-card">
              <div class="public-review-header">
                <div class="public-review-stars">${stars}</div>
                <span class="public-review-date">${date}</span>
              </div>

              ${hasImage ? `
                <a class="public-review-photo-link" href="${escapeHtml(r.image_url)}" target="_blank" rel="noopener noreferrer" aria-label="Open customer review photo">
                  <div class="public-review-photo-wrap">
                    <img src="${escapeHtml(r.image_url)}" alt="Customer leather piece" loading="lazy" onerror="this.parentElement.parentElement.style.display='none'" />
                  </div>
                </a>
              ` : ''}

              <p class="public-review-comment">“${escapeHtml(r.comment)}”</p>

              <div class="public-review-author">
                <div class="public-review-avatar">${initial}</div>
                <div>
                  <div class="public-review-name">${escapeHtml(r.customer_name)}${r.location ? ' — ' + escapeHtml(r.location) : ''}</div>
                  <div class="public-review-verified">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                    <span>${isAr ? 'مشتري موثق' : 'Verified Buyer'}</span>
                  </div>
                </div>
              </div>
            </article>
          `;
        }).join('');
      } else {
        const sec = document.getElementById('homepage-reviews');
        if (sec) sec.style.display = 'none'; // Hide section if no approved reviews yet
      }
    } catch (err) {
      console.warn('[Zahra Reviews] Error:', err);
    }
  }

  // ─── 2. LOAD ALL APPROVED REVIEWS (REVIEWS.HTML) ─────────────────────────
  async function loadAllReviewsPage() {
    const grid = document.getElementById('allReviewsGrid');
    const loading = document.getElementById('reviewsPageLoading');
    const empty = document.getElementById('reviewsPageEmpty');
    const countEl = document.getElementById('reviewsTotalCount');
    if (!grid) return;

    if (loading) loading.style.display = 'flex';
    if (empty) empty.style.display = 'none';

    const sb = getClient();
    if (!sb) {
      if (loading) loading.style.display = 'none';
      return;
    }

    const lang = (window.ZahraApp && window.ZahraApp.currentLang) || document.documentElement.lang || 'ar';
    const isAr = lang === 'ar';

    try {
      const { data, error } = await sb
        .from('reviews')
        .select('*')
        .eq('status', 'approved')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (loading) loading.style.display = 'none';

      if (error) {
        console.warn('[Zahra Reviews] Failed to fetch approved reviews:', error.message);
        if (empty) empty.style.display = 'block';
        return;
      }

      if (!data || data.length === 0) {
        if (empty) empty.style.display = 'block';
        if (countEl) countEl.textContent = '0';
        return;
      }

      if (countEl) countEl.textContent = data.length.toString();

      grid.innerHTML = data.map(r => {
        const stars = renderStars(r.rating);
        const date = formatDate(r.created_at, isAr);
        const hasImage = r.image_url && r.show_image !== false;
        const initial = (r.customer_name || 'Z').trim().charAt(0).toUpperCase();

        return `
          <article class="public-review-card">
            <div class="public-review-header">
              <div class="public-review-stars">${stars}</div>
              <span class="public-review-date">${date}</span>
            </div>

            ${hasImage ? `
              <a class="public-review-photo-link" href="${escapeHtml(r.image_url)}" target="_blank" rel="noopener noreferrer" aria-label="Open customer review photo">
                <div class="public-review-photo-wrap">
                  <img src="${escapeHtml(r.image_url)}" alt="Customer review photo" loading="lazy" onerror="this.parentElement.parentElement.style.display='none'" />
                </div>
              </a>
            ` : ''}

            <p class="public-review-comment">“${escapeHtml(r.comment)}”</p>

            <div class="public-review-author">
              <div class="public-review-avatar">${initial}</div>
              <div>
                <div class="public-review-name">${escapeHtml(r.customer_name)}${r.location ? ' — ' + escapeHtml(r.location) : ''}</div>
                <div class="public-review-verified">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                  <span>${isAr ? 'مشتري موثق' : 'Verified Buyer'}</span>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('');
    } catch (err) {
      if (loading) loading.style.display = 'none';
      if (empty) empty.style.display = 'block';
    }
  }

  // ─── 3. CUSTOMER REVIEW SUBMISSION FORM ──────────────────────────────────
  let selectedRating = 5;
  let selectedPhotoFile = null;

  function initReviewSubmission() {
    const form = document.getElementById('customerReviewForm');
    if (!form) return;

    // Interactive Star Rating Picker
    const starsContainer = document.getElementById('starRatingPicker');
    const ratingLabel = document.getElementById('ratingLabelText');
    const ratingInput = document.getElementById('reviewRatingInput');

    const labelsAr = {
      1: 'ضعيف ⭐',
      2: 'مقبول ⭐⭐',
      3: 'جيد ⭐⭐⭐',
      4: 'جيد جداً ⭐⭐⭐⭐',
      5: 'ممتاز وفوق التوقعات! ⭐⭐⭐⭐⭐'
    };
    const labelsEn = {
      1: 'Poor ⭐',
      2: 'Fair ⭐⭐',
      3: 'Good ⭐⭐⭐',
      4: 'Very Good ⭐⭐⭐⭐',
      5: 'Excellent! ⭐⭐⭐⭐⭐'
    };

    function updateStarsUI(val) {
      const lang = (window.ZahraApp && window.ZahraApp.currentLang) || 'ar';
      const labels = lang === 'ar' ? labelsAr : labelsEn;
      selectedRating = val;
      if (ratingInput) ratingInput.value = val;
      if (ratingLabel) ratingLabel.textContent = labels[val] || '';

      if (starsContainer) {
        starsContainer.querySelectorAll('.star-item').forEach(st => {
          const itemVal = parseInt(st.dataset.value);
          st.classList.toggle('active', itemVal <= val);
        });
      }
    }

    if (starsContainer) {
      starsContainer.querySelectorAll('.star-item').forEach(st => {
        st.addEventListener('mouseenter', () => {
          const hoverVal = parseInt(st.dataset.value);
          starsContainer.querySelectorAll('.star-item').forEach(s => {
            s.classList.toggle('hovered', parseInt(s.dataset.value) <= hoverVal);
          });
        });

        st.addEventListener('mouseleave', () => {
          starsContainer.querySelectorAll('.star-item').forEach(s => {
            s.classList.remove('hovered');
          });
        });

        st.addEventListener('click', () => {
          const val = parseInt(st.dataset.value);
          updateStarsUI(val);
        });
      });
      updateStarsUI(5);
    }

    // Photo input preview
    const fileInput = document.getElementById('reviewPhotoInput');
    const previewWrap = document.getElementById('reviewPhotoPreview');
    const previewImg = document.getElementById('reviewPhotoPreviewImg');

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) {
          selectedPhotoFile = null;
          if (previewWrap) previewWrap.style.display = 'none';
          return;
        }

        if (!file.type.startsWith('image/')) {
          alert('يرجى اختيار صورة صحيحة (JPG / PNG / WebP).');
          fileInput.value = '';
          selectedPhotoFile = null;
          return;
        }

        if (file.size > 5 * 1024 * 1024) {
          alert('حجم الصورة يجب ألا يتجاوز 5 ميجابايت.');
          fileInput.value = '';
          selectedPhotoFile = null;
          return;
        }

        selectedPhotoFile = file;

        if (previewImg && previewWrap) {
          const r = new FileReader();
          r.onload = e => {
            previewImg.src = e.target.result;
            previewWrap.style.display = 'block';
          };
          r.readAsDataURL(file);
        }
      });
    }

    // Form submit
    form.addEventListener('submit', async e => {
      e.preventDefault();

      const name = (document.getElementById('reviewCustomerName')?.value || '').trim();
      const location = (document.getElementById('reviewCustomerLocation')?.value || '').trim();
      const comment = (document.getElementById('reviewComment')?.value || '').trim();
      const rating = selectedRating;

      if (!name || !location || !comment) {
        alert('يرجى كتابة الاسم والمدينة والتعليق.');
        return;
      }

      const submitBtn = document.getElementById('submitReviewBtn');
      const submitBtnText = document.getElementById('submitReviewBtnText');
      const lang = (window.ZahraApp && window.ZahraApp.currentLang) || 'ar';
      const isAr = lang === 'ar';

      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnText) submitBtnText.textContent = isAr ? 'جاري إرسال التقييم…' : 'Submitting review…';

      const sb = getClient();
      if (!sb) {
        alert('Supabase client error.');
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      let uploadedImageUrl = null;

      try {
        // Upload photo if selected
        if (selectedPhotoFile) {
          const ext = selectedPhotoFile.name.split('.').pop() || 'jpg';
          const cleanName = `rev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;

          let bucket = 'review-images';
          let { error: upErr } = await sb.storage
            .from(bucket)
            .upload(cleanName, selectedPhotoFile, { cacheControl: '3600', upsert: true });

          if (upErr && (upErr.message.includes('not found') || upErr.message.includes('NoSuchBucket') || upErr.statusCode === '404')) {
            bucket = 'product-images'; // fallback
            ({ error: upErr } = await sb.storage
              .from(bucket)
              .upload(cleanName, selectedPhotoFile, { cacheControl: '3600', upsert: true }));
          }

          if (!upErr) {
            const { data: { publicUrl } } = sb.storage.from(bucket).getPublicUrl(cleanName);
            uploadedImageUrl = publicUrl;
          } else {
            console.warn('[Review Upload] Photo upload failed, continuing with text review:', upErr.message);
          }
        }

        // Insert into reviews table with status 'pending'
        const { error: insErr } = await sb
          .from('reviews')
          .insert({
            customer_name: name,
            location: location,
            rating: rating,
            comment: comment,
            image_url: uploadedImageUrl,
            show_image: true,
            status: 'pending' // Pending approval
          });

        if (insErr) {
          alert((isAr ? 'عذراً، حدث خطأ أثناء إرسال التقييم: ' : 'Error submitting review: ') + insErr.message);
          return;
        }

        // Success!
        form.reset();
        selectedPhotoFile = null;
        if (previewWrap) previewWrap.style.display = 'none';
        updateStarsUI(5);

        const successModal = document.getElementById('reviewSuccessModal');
        if (successModal) {
          successModal.classList.add('active');
        } else {
          alert(isAr 
            ? 'شكراً لك! تم إرسال تقييمك بنجاح وسوف يظهر على الموقع فور اعتماده من ورشة زهرة. ✨' 
            : 'Thank you! Your review has been submitted and is pending approval by our team. ✨'
          );
        }
      } catch (err) {
        alert('Unexpected error: ' + err.message);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitBtnText) submitBtnText.textContent = isAr ? 'إرسال التقييم' : 'Submit Review';
      }
    });
  }

  // ─── INITIALIZATION ──────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    loadHomepageReviews();
    loadAllReviewsPage();
    initReviewSubmission();

    window.addEventListener('zahra:langchange', () => {
      loadHomepageReviews();
      loadAllReviewsPage();
    });
  });

  window.ZahraReviews = {
    loadHomepageReviews,
    loadAllReviewsPage
  };
})();
