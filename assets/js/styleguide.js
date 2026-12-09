/* Style guide demos: mobile-menu mock, easing runners, loading button, stepper, nav highlight */
(function () {
  var KN = window.KN;

  // Mobile menu mock (open / close)
  KN.$$('[data-mm-demo]').forEach(function (box) {
    var b = box.querySelector('.burger');
    b.addEventListener('click', function () {
      var open = !box.classList.contains('menu-open');
      box.classList.toggle('menu-open', open);
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  });

  // Easing runners
  function runEase() {
    var ds = KN.$$('.ease-demo');
    ds.forEach(function (d) { d.classList.remove('go'); });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      ds.forEach(function (d) { d.classList.add('go'); });
    }); });
  }
  var goBtn = KN.$('[data-ease-go]');
  if (goBtn) goBtn.addEventListener('click', runEase);
  KN.$$('.ease-demo').forEach(function (d) { d.addEventListener('click', runEase); });
  var table = KN.$('[data-ease-table]');
  if (table && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { runEase(); io.disconnect(); }
    }, { threshold: .6 });
    io.observe(table);
  }

  // Loading button + toast
  var lb = KN.$('[data-demo-load]');
  if (lb) lb.addEventListener('click', function () {
    lb.classList.add('is-loading');
    setTimeout(function () { lb.classList.remove('is-loading'); KN.toast('Done! This is a toast message.'); }, 1400);
  });
  var tb = KN.$('[data-demo-toast]');
  if (tb) tb.addEventListener('click', function () { KN.toast('Your table is saved for 15 minutes.'); });

  // Stepper
  KN.$$('[data-sg-stepper]').forEach(function (s) {
    var out = s.querySelector('output'), bs = s.querySelectorAll('button');
    function set(n) { n = Math.max(1, Math.min(8, n)); out.textContent = n; bs[0].disabled = n <= 1; bs[1].disabled = n >= 8; }
    bs[0].addEventListener('click', function () { set(+out.textContent - 1); });
    bs[1].addEventListener('click', function () { set(+out.textContent + 1); });
  });

  // Keep demo links inside mocks from navigating away
  KN.$$('.demo-header a, .mm-demo a').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
  });

  // Highlight current section in the side nav
  var links = KN.$$('.sg-nav a');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.remove('on'); });
          var a = map[e.target.id]; if (a) a.classList.add('on');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    KN.$$('.sg-sec').forEach(function (s) { so.observe(s); });
  }
})();
