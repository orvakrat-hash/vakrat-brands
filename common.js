/* Vakrat Brands: shared helpers + bootstrap for the inner pages (quality.html, reviews.html).
   index.html also uses the helper functions (VB.esc, VB.parseVideo, ...). */
(function () {
  var VB = window.VB = window.VB || {};

  VB.DEFAULT_CATS = [
    { id: 'shoes', label: 'נעליים', art: 'shoe', optLabel: 'מידה', opts: [] },
    { id: 'clothing', label: 'ביגוד', art: 'shirt', optLabel: 'מידה', opts: [] },
    { id: 'watches', label: 'שעונים', art: 'watch', optLabel: 'צבע', opts: [] }
  ];

  /* ---------- helpers ---------- */
  VB.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };

  /* Only relative paths and http(s) URLs are allowed (blocks javascript: and data: links). */
  VB.safeUrl = function (u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^(https?:)?\/\//i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '';
    return u.replace(/^\.?\//, '');
  };

  /* YouTube / Vimeo link, or a video file (path in the repo or direct URL). */
  VB.parseVideo = function (v) {
    var src = String((v && v.src) || '').trim(), m;
    if (!src) return null;
    if ((m = src.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{6,15})/i))) return { kind: 'yt', id: m[1], shorts: /\/shorts\//i.test(src) };
    if ((m = src.match(/vimeo\.com\/(?:video\/)?(\d{6,12})/i))) return { kind: 'vimeo', id: m[1] };
    var u = VB.safeUrl(src); if (!u) return null;
    return { kind: 'file', src: u };
  };
  VB.thumbFor = function (v) {
    var poster = VB.safeUrl(v.poster); if (poster) return poster;
    var p = VB.parseVideo(v);
    if (p && p.kind === 'yt') return 'https://i.ytimg.com/vi/' + p.id + '/hqdefault.jpg';
    return '';
  };
  VB.ratioClass = function (v, p) {
    var r = v.ratio || ((p && p.shorts) ? '9:16' : '16:9');
    return ({ '16:9': 'aspect-video', '9:16': 'aspect-[9/16]', '1:1': 'aspect-square', '4:5': 'aspect-[4/5]' })[r] || 'aspect-video';
  };
  VB.star = function (on, size) {
    return '<svg class="' + (size || 'w-4 h-4') + (on ? ' text-coral' : ' text-navy/20') + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8L12 2.5z"/></svg>';
  };
  VB.stars = function (n, size) { var s = ''; for (var i = 1; i <= 5; i++) s += VB.star(i <= Math.round(n), size); return '<span class="inline-flex gap-0.5" role="img" aria-label="' + n + ' מתוך 5">' + s + '</span>'; };
  VB.visibleReviews = function (list) { return (list || []).filter(function (r) { return r && !r.hidden && r.text; }); };
  VB.avg = function (list) { if (!list.length) return 0; return Math.round(list.reduce(function (s, r) { return s + (Number(r.rating) || 5); }, 0) / list.length * 10) / 10; };

  /* ---------- data ---------- */
  VB.normalize = function (d) {
    d = d || {};
    var out = {
      categories: (Array.isArray(d.categories) && d.categories.length) ? d.categories.filter(function (c) { return c && c.id && c.label; }) : VB.DEFAULT_CATS,
      texts: (d.texts && typeof d.texts === 'object') ? d.texts : {},
      settings: d.settings || {},
      products: Array.isArray(d.products) ? d.products : [],
      videos: Array.isArray(d.videos) ? d.videos.filter(function (v) { return v && !v.hidden && v.src; }) : [],
      reviews: VB.visibleReviews(d.reviews),
      faq: Array.isArray(d.faq) ? d.faq.filter(function (f) { return f && f.q && f.a; }) : []
    };
    return out;
  };

  VB.applyTexts = function (texts) {
    Object.keys(texts || {}).forEach(function (k) {
      var v = texts[k]; if (typeof v !== 'string' || !v.trim()) return;
      if (k === 'meta.title' && VB.page === 'index') { document.title = v; return; }
      if (k === 'meta.desc' && VB.page === 'index') { var m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute('content', v); return; }
      document.querySelectorAll('[data-t]').forEach(function (el) { if (el.getAttribute('data-t') === k) el.textContent = v; });
    });
  };

  VB.applyPromo = function (settings) {
    var bar = document.getElementById('promo'); if (!bar) return;
    var t = String((settings && settings.promoText) || '').trim();
    var on = !settings || settings.promoOn !== false;
    if (!on || !t) { bar.classList.add('hidden'); document.body.classList.remove('has-promo'); return; }
    var link = VB.safeUrl(settings.promoLink);
    bar.innerHTML = link ? '<a href="' + VB.esc(link) + '" class="hover:underline">' + VB.esc(t) + '</a>' : '<span>' + VB.esc(t) + '</span>';
    bar.classList.remove('hidden'); document.body.classList.add('has-promo');
  };

  VB.cartCount = function () {
    try { var c = JSON.parse(localStorage.getItem('vb_cart') || '[]'); return c.reduce(function (s, l) { return s + (Number(l.qty) || 0); }, 0); } catch (e) { return 0; }
  };

  /* ---------- inner pages ---------- */
  VB.init = function (page, onReady) {
    VB.page = page;
    window.addEventListener('DOMContentLoaded', function () {
      var $ = function (id) { return document.getElementById(id); };
      var started = false;
      function go(data) {
        if (started) return; started = true;
        VB.data = VB.normalize(data);
        buildNav(VB.data.categories);
        VB.applyTexts(VB.data.texts);
        VB.applyPromo(VB.data.settings);
        mountLogo(); chrome();
        if (onReady) onReady(VB.data);
        if (window.lucide) lucide.createIcons();
        document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('in'); });
      }
      var t = setTimeout(function () { go(null); }, 2500);
      fetch('products.json?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .catch(function () { return null; })
        .then(function (d) { clearTimeout(t); go(d); });

      function buildNav(cats) {
        ['header nav > ul', '#mobileMenu ul', 'footer ul'].forEach(function (sel) {
          var ul = document.querySelector(sel); if (!ul) return;
          var cls = ul.getAttribute('data-catcls') || '';
          var anchor = ul.firstElementChild;
          cats.forEach(function (c) {
            var li = document.createElement('li');
            li.innerHTML = '<a href="index.html?cat=' + encodeURIComponent(c.id) + '#shop" class="' + VB.esc(cls) + '">' + VB.esc(c.label) + '</a>';
            ul.insertBefore(li, anchor);
          });
        });
      }
      function mountLogo() {
        document.querySelectorAll('.logo-slot').forEach(function (slot) {
          slot.classList.add('inline-block', 'rounded-2xl', 'overflow-hidden', 'shrink-0', 'ring-1', 'ring-navy/10');
          var img = new Image(); img.alt = 'Vakrat Brands'; img.className = 'w-full h-full object-contain';
          img.onload = function () { slot.innerHTML = ''; slot.appendChild(img); };
          img.src = 'logo-mark.png';
        });
      }
      function chrome() {
        var n = VB.cartCount(), b = $('cartCount');
        if (b) { b.textContent = n; b.classList.toggle('hidden', n === 0); }
        var menuBtn = $('menuBtn'), menu = $('mobileMenu');
        if (menuBtn && menu) {
          menuBtn.addEventListener('click', function () {
            var open = menu.classList.contains('hidden');
            menu.classList.toggle('hidden', !open); menuBtn.setAttribute('aria-expanded', String(open));
          });
          window.addEventListener('resize', function () { if (window.innerWidth >= 768) menu.classList.add('hidden'); });
          document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.classList.add('hidden'); });
        }
      }
    });
  };
})();
