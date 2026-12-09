/* KNEAD THE PASTA — tương tác dùng chung cho mọi trang
   - Header: đổi nền khi cuộn, ẩn khi cuộn xuống / hiện khi cuộn lên
   - Mobile menu: mở/đóng dạng vòng tròn, khoá cuộn, phím Esc
   - Chuyển trang: màn "curtain" trượt lên/xuống
   - Reveal khi cuộn, đếm số, parallax nhẹ
*/
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- tiện ích dùng chung ---------- */
  var KN = window.KN = {
    $: function (s, r) { return (r || document).querySelector(s); },
    $$: function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); },
    store: {
      get: function (k, d) { try { var v = sessionStorage.getItem('kn-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
      set: function (k, v) { try { sessionStorage.setItem('kn-' + k, JSON.stringify(v)); } catch (e) {} }
    },
    toast: function (msg, ms) {
      var t = KN.$('.toast'); if (!t) return;
      t.textContent = msg; t.classList.add('show');
      clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, ms || 2600);
    },
    today: function () { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); },
    fmtDate: function (iso) {
      if (!iso) return '';
      var p = iso.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]);
      return d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
    },
    go: function (url) { navigate(url); }
  };

  /* ---------- Header ---------- */
  var header = KN.$('.site-header');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (header && !header.closest('.demo-header')) {
      header.classList.toggle('is-scrolled', y > 40);
      if (!doc.classList.contains('menu-open')) header.classList.toggle('is-hidden', y > 420 && y > lastY + 2);
      if (y < lastY - 2) header.classList.remove('is-hidden');
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var burger = KN.$('.site-header .burger');
  var mnav = KN.$('#mnav');
  function setMenu(open) {
    doc.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
    if (open && mnav) { var first = KN.$('a', mnav); setTimeout(function () { first && first.focus({ preventScroll: true }); }, 350); }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!doc.classList.contains('menu-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('menu-open')) { setMenu(false); burger && burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 900 && doc.classList.contains('menu-open')) setMenu(false); });

  /* ---------- Chuyển trang (curtain) ---------- */
  function navigate(url) {
    if (reduce) { location.href = url; return; }
    try { sessionStorage.setItem('kn-nav', '1'); } catch (e) {}
    doc.classList.remove('is-arriving');
    doc.classList.add('is-leaving');
    setTimeout(function () { location.href = url; }, 560);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download') || a.dataset.noTransition !== undefined) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) {
      if (url.hash) { setMenu(false); } // cuộn trong trang
      return;
    }
    if (!/\.html$|\/$/.test(url.pathname)) return;
    e.preventDefault();
    setMenu(false);
    navigate(url.href);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) doc.classList.remove('is-leaving', 'is-arriving'); });
  setTimeout(function () { doc.classList.remove('is-arriving'); }, 1000);

  /* ---------- Reveal khi cuộn ---------- */
  // chữ viết tay dùng clip-path nên không tự "giao" với viewport → quan sát phần tử cha
  var targets = KN.$$('.reveal, [data-hero], [data-count]');
  KN.$$('.script.draw').forEach(function (s) { if (targets.indexOf(s.parentElement) < 0) targets.push(s.parentElement); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.dataset.count) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }
  KN.reveal = function (el) { el.classList.add('in'); };

  function countUp(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null, dur = 1400;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('en-US') + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Parallax nhẹ ---------- */
  var para = KN.$$('[data-speed]');
  if (para.length && !reduce) {
    var ticking = false;
    var update = function () {
      var vh = window.innerHeight;
      para.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var c = r.top + r.height / 2 - vh / 2;
        var t = c * -parseFloat(el.dataset.speed);
        // ảnh nền: giới hạn độ trôi để không lộ mép ảnh
        if (el.tagName === 'IMG') { var m = el.offsetHeight * 0.068; t = Math.max(-m, Math.min(m, t)); }
        el.style.translate = '0 ' + t.toFixed(1) + 'px';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Ngày tối thiểu = hôm nay ---------- */
  KN.$$('input[type="date"][data-min-today]').forEach(function (i) { i.min = KN.today(); });

  /* ---------- Form đặt bàn nhanh (home / menu) ---------- */
  KN.$$('form[data-quick-reserve]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      var err = KN.$('[data-err]', f), bad = [];
      ['date', 'time'].forEach(function (n) {
        var el = f.elements[n]; var ok = !!el.value && !(n === 'date' && el.value < KN.today());
        el.classList.toggle('is-invalid', !ok); if (!ok) bad.push(el);
      });
      if (bad.length) {
        e.preventDefault();
        if (err) err.textContent = 'Please choose a date (from today) and a time.';
        bad[0].focus();
        return;
      }
      e.preventDefault();
      var q = new URLSearchParams(new FormData(f)).toString();
      navigate(f.getAttribute('action') + '?' + q + '#check');
    });
    f.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); var err = KN.$('[data-err]', f); if (err) err.textContent = ''; });
  });

  /* ---------- Chữ viết tay & hero ---------- */
  window.addEventListener('load', function () { var h = KN.$('[data-hero]'); if (h) h.classList.add('in'); });
})();
