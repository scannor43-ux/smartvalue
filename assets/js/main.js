(function () {
  document.documentElement.classList.add('js-anim');

  // 0) Append any future user-added photos/videos from gallery-data.js automatically
  var cfg = window.SMART_VALUE_MEDIA || {};
  var showcaseGrid = document.getElementById('showcase-photo-grid');
  if (showcaseGrid && Array.isArray(cfg.EXTRA_SHOWCASE_PHOTOS)) {
    cfg.EXTRA_SHOWCASE_PHOTOS.forEach(function (item) {
      if (!item || !item.src) return;
      var fig = document.createElement('figure');
      fig.className = 'showcase-card reveal is-visible';
      fig.innerHTML =
        '<img src="' + item.src + '" loading="lazy" alt="' + (item.title || 'أعمال مؤسسة القيمة الذكية بالرياض') + '">' +
        '<figcaption class="showcase-overlay">' +
          '<span class="showcase-badge">' + (item.tag || 'القيمة الذكية') + '</span>' +
          '<div class="showcase-caption"><h3>' + (item.title || '') + '</h3><p>' + (item.subtitle || '') + '</p></div>' +
        '</figcaption>';
      showcaseGrid.appendChild(fig);
    });
  }

  var projectsGrid = document.getElementById('projects-media-grid');
  if (projectsGrid && Array.isArray(cfg.EXTRA_PROJECTS_MEDIA)) {
    cfg.EXTRA_PROJECTS_MEDIA.forEach(function (item) {
      if (!item || !item.src) return;
      var fig = document.createElement('figure');
      fig.className = 'media-card reveal is-visible';
      fig.setAttribute('data-cat', item.cat || 'decor');
      var mediaEl = item.type === 'video'
        ? '<video src="' + item.src + '" controls playsinline preload="none" poster="' + (item.poster || 'assets/img/logo.jpg') + '"></video>'
        : '<img src="' + item.src + '" loading="lazy" alt="' + (item.caption || 'أعمال مؤسسة القيمة الذكية بالرياض') + '">';
      fig.innerHTML =
        '<div class="media-box"><span class="media-tag">' + (item.tag || 'أعمالنا') + '</span>' + mediaEl + '</div>' +
        '<figcaption>' + (item.caption || '') + '</figcaption>';
      projectsGrid.appendChild(fig);
    });
  }

  // 1) Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // 2) Scroll progress + sticky header + back to top
  var bar = document.querySelector('.scroll-progress');
  var header = document.querySelector('.site-header');
  var topBtn = document.querySelector('.fab-top');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 16);
    if (topBtn) topBtn.classList.toggle('is-show', y > 360);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (topBtn) topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // 3) Scroll reveal
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      var vh = window.innerHeight || 800;
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.top < vh * 1.05) el.classList.add('is-visible');
      });
    }, 80);
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // 4) Projects category filter
  var filterBtns = document.querySelectorAll('.filter-btn');
  var projectCards = document.querySelectorAll('.media-card[data-cat]');
  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        projectCards.forEach(function (c) {
          var show = f === 'all' || c.getAttribute('data-cat') === f;
          c.hidden = !show;
          if (show) c.classList.add('is-visible');
        });
      });
    });
  }

  // 5) Fullscreen Lightbox with Prev/Next navigation (works for both Home showcase & Projects photos)
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.lightbox-cap');
    var lbClose = lb.querySelector('.lightbox-close');
    var lbPrev = lb.querySelector('.lightbox-prev');
    var lbNext = lb.querySelector('.lightbox-next');
    var activeImgs = [];
    var currentIdx = 0;

    function getImgs() {
      return Array.prototype.slice.call(document.querySelectorAll('.showcase-card img, .media-box img')).filter(function (img) {
        var card = img.closest('figure');
        return !card || !card.hidden;
      });
    }

    function showAt(i) {
      if (!activeImgs.length) return;
      currentIdx = (i + activeImgs.length) % activeImgs.length;
      var img = activeImgs[currentIdx];
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      var fig = img.closest('figure');
      var cap = fig ? (fig.querySelector('h3') || fig.querySelector('figcaption')) : null;
      lbCap.textContent = cap ? cap.textContent.trim() : (img.alt || '');
    }

    function openLb(img) {
      activeImgs = getImgs();
      var idx = activeImgs.indexOf(img);
      showAt(idx >= 0 ? idx : 0);
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLb() {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    document.addEventListener('click', function (e) {
      var card = e.target.closest('.showcase-card');
      if (card) {
        var im = card.querySelector('img');
        if (im) { openLb(im); return; }
      }
      if (e.target.matches('.media-box img')) {
        openLb(e.target);
      }
    });

    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', function (e) { e.stopPropagation(); showAt(currentIdx - 1); });
    if (lbNext) lbNext.addEventListener('click', function (e) { e.stopPropagation(); showAt(currentIdx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') showAt(currentIdx - 1);
      if (e.key === 'ArrowLeft') showAt(currentIdx + 1);
    });
  }

  // 6) Interactive 5-star review form
  var ratingTexts = {
    1: 'تقييمك: نجمة واحدة — نسعد بملاحظتك لتحسين خدمتنا',
    2: 'تقييمك: نجمتان — أخبرنا كيف نقدّم لك خدمة أفضل',
    3: 'تقييمك: 3 نجوم — شكراً لمشاركتك رأيك',
    4: 'تقييمك: 4 نجوم — سعداء بثقتك بمؤسسة القيمة الذكية',
    5: 'تقييمك: 5 نجوم ممتاز! — شرف لنا مشاركتك هذا التقييم على قوقل ماب'
  };
  document.querySelectorAll('.review-card').forEach(function (card) {
    var stars = card.querySelectorAll('.star-btn');
    var label = card.querySelector('.star-label');
    var form = card.querySelector('.review-form');
    var status = card.querySelector('.review-status');
    var selected = 0;

    function paint(n) {
      stars.forEach(function (btn) {
        var v = parseInt(btn.getAttribute('data-star'), 10);
        btn.classList.toggle('is-active', v <= n);
        btn.setAttribute('aria-pressed', v === selected ? 'true' : 'false');
      });
    }

    stars.forEach(function (btn) {
      var v = parseInt(btn.getAttribute('data-star'), 10);
      btn.addEventListener('mouseenter', function () { paint(v); });
      btn.addEventListener('mouseleave', function () { paint(selected); });
      btn.addEventListener('click', function () {
        selected = v;
        paint(selected);
        if (label) label.textContent = ratingTexts[selected] || '';
      });
    });

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = ((form.querySelector('[name="r_name"]') || {}).value || '').trim();
        var comment = ((form.querySelector('[name="r_comment"]') || {}).value || '').trim();
        if (!selected) { if (status) status.textContent = 'فضلاً اختر عدد النجوم أولاً قبل الإرسال.'; return; }
        if (!name || !comment) { if (status) status.textContent = 'فضلاً اكتب اسمك وتعليقك المختصر.'; return; }
        var msg = 'تقييم جديد لمؤسسة القيمة الذكية:\nالاسم: ' + name + '\nالتقييم: ' + selected + ' من 5 نجوم\nالتعليق: ' + comment;
        if (status) status.textContent = 'شكراً لك يا ' + name + '! تم تجهيز رأيك، ويمكنك نشره أيضاً على خرائط جوجل من الزر المجاور.';
        window.open('https://wa.me/966559623005?text=' + encodeURIComponent(msg), '_blank', 'noopener');
        form.reset();
      });
    }
  });

  // 7) Quote request form -> WhatsApp
  document.querySelectorAll('form.quote-form').forEach(function (form) {
    var status = form.querySelector('.quote-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ((form.querySelector('[name="name"]') || {}).value || '').trim();
      var phone = ((form.querySelector('[name="phone"]') || {}).value || '').trim();
      var service = ((form.querySelector('[name="service"]') || {}).value || '').trim();
      var details = ((form.querySelector('[name="details"]') || {}).value || '').trim();
      if (!name || !phone || !service) { if (status) status.textContent = 'فضلاً أكمل الاسم ورقم الجوال ونوع الخدمة المطلوبة.'; return; }
      var msg = 'طلب معاينة سريعة — موقع القيمة الذكية:\nالاسم: ' + name + '\nالجوال: ' + phone + '\nالخدمة: ' + service + (details ? '\nالتفاصيل: ' + details : '');
      if (status) status.textContent = 'جاري فتح واتساب بتفاصيل طلبك...';
      window.open('https://wa.me/966559623005?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  });
})();
