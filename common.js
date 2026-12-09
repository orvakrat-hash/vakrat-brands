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

  VB.applyWa = function (settings) {
    var on = !settings || settings.waOn !== false;
    var num = String((settings && settings.waNumber) || '972553756710').replace(/\D/g, '');
    if (num.charAt(0) === '0') num = '972' + num.slice(1);
    var a = document.getElementById('waFloat');
    if (!num) { if (a) a.remove(); return; }
    if (!on) { if (a) a.remove(); Array.prototype.forEach.call(document.querySelectorAll('a[data-wa]'), function (x) { x.href = 'https://wa.me/' + num; }); return; }
    if (!a) {
      a = document.createElement('a'); a.id = 'waFloat'; a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('aria-label', 'שיחה בוואטסאפ');
      a.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:40;width:58px;height:58px;border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.25)';
      a.innerHTML = '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3C9 3 3.4 8.6 3.4 15.5c0 2.3.6 4.4 1.7 6.3L3 29l7.4-1.9c1.8 1 3.8 1.500 5.600 1.500 7 0 12.600-5.600 12.600-12.500S23 3 16 3zm0 22.800c-1.800 0-3.500-.5-5-1.400l-.4-.2-4.400 1.100 1.200-4.300-.3-.4a10 10 0 0 1-1.500-5.300C5.600 10 10.300 5.400 16 5.400s10.400 4.600 10.400 10.200S21.700 25.800 16 25.800zm5.700-7.500c-.3-.2-1.800-.9-2.100-1-.3-.1-.5-.2-.7.200-.2.300-.8 1-1 1.200-.2.200-.4.200-.700.100-.3-.2-1.300-.5-2.500-1.500-.9-.8-1.500-1.800-1.700-2.100-.2-.3 0-.5.100-.6l.5-.5c.1-.2.200-.3.300-.5.100-.2 0-.4 0-.5l-1-2.300c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.100-.8.400-.3.300-1.100 1.100-1.100 2.600s1.100 3 1.300 3.200c.2.200 2.200 3.400 5.400 4.700 3.200 1.300 3.200.9 3.800.8.600-.1 1.800-.7 2.100-1.500.3-.7.300-1.300.2-1.500-.1-.1-.3-.2-.6-.4z"/></svg>';
      document.body.appendChild(a);
    }
    a.href = 'https://wa.me/' + num;
    Array.prototype.forEach.call(document.querySelectorAll('a[data-wa]'), function (x) { x.href = a.href; });
  };

  VB.applyPromo = function (settings) {
    VB.applyWa(settings);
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
