/* Trang Menu: chọn tâm trạng → gợi ý món, lọc À la carte, popup chi tiết món, "Make it yours" */
(function () {
  'use strict';
  var $ = KN.$, $$ = KN.$$;
  var CAT = { pasta: 'House-made pasta', starters: 'Starters', desserts: 'Desserts', drinks: 'Drinks' };

  /* ---------- Popup chi tiết món ---------- */
  var modal = $('#dish-modal'), lastFocus = null;
  function openDish(id) {
    var d = $('.dish[data-dish="' + id + '"]'); if (!d || !modal) return;
    lastFocus = document.activeElement;
    $('[data-dm-img]', modal).src = d.dataset.img;
    $('[data-dm-img]', modal).alt = d.dataset.name;
    $('[data-dm-cat]', modal).textContent = CAT[d.dataset.cat] || '';
    $('[data-dm-name]', modal).textContent = d.dataset.name;
    $('[data-dm-desc]', modal).textContent = d.dataset.desc;
    $('[data-dm-price]', modal).textContent = d.dataset.price + 'K VND';
    $('[data-dm-ings]', modal).innerHTML = d.dataset.ings.split('|').map(function (s) { return '<li>' + s + '</li>'; }).join('');
    modal.hidden = false;
    requestAnimationFrame(function () { modal.classList.add('open'); });
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { $('.modal-close', modal).focus(); }, 50);
  }
  function closeDish() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('open');
    document.documentElement.style.overflow = '';
    setTimeout(function () { modal.hidden = true; }, 380);
    if (lastFocus) lastFocus.focus();
  }
  $$('.dish').forEach(function (d) { d.addEventListener('click', function () { openDish(d.dataset.dish); }); });
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openDish(b.dataset.open); }); });
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('.modal-close,[data-dm-close]')) closeDish(); });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') closeDish();
      if (e.key === 'Tab') { // giữ focus trong popup
        var f = $$('button, a[href]', modal), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Lọc À la carte ---------- */
  var tabs = $$('.carte-tabs [data-filter]');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === t); });
      var f = t.dataset.filter, i = 0;
      $$('.dish').forEach(function (d) {
        var show = f === 'all' || d.dataset.cat === f;
        d.classList.toggle('hide', !show);
        d.classList.remove('pop');
        if (show) { void d.offsetWidth; d.style.setProperty('--d', (i++ * 60) + 'ms'); d.classList.add('pop', 'in'); }
      });
    });
  });

  /* ---------- Tâm trạng → món gợi ý ---------- */
  var MOOD = {
    tired: ['verde', 'Something green and gentle: try the Verde Calma Pasta.'],
    stressed: ['tomato', 'Keep it simple and bright: our Roasted Tomato Pasta.'],
    comfort: ['verde', 'A warm, creamy hug: Verde Calma or the Burrata Verde.'],
    happy: ['tomato', 'Sunny days call for the Roasted Tomato Pasta.'],
    celebrate: ['shrimp', 'Make it golden: the Golden Shrimp Pasta, with a spritz.'],
    curious: ['shrimp', 'Feeling adventurous? Start with the Golden Shrimp Pasta.']
  };
  var answer = $('[data-mood-answer]');
  $$('.mood').forEach(function (m) {
    m.addEventListener('click', function () {
      var on = m.getAttribute('aria-pressed') !== 'true';
      $$('.mood').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      $$('.stamp-wrap').forEach(function (s) { s.classList.remove('match'); });
      if (!on) { answer.textContent = ''; return; }
      m.setAttribute('aria-pressed', 'true');
      var r = MOOD[m.dataset.mood];
      answer.textContent = r[1];
      var s = $('.stamp-wrap[data-best="' + r[0] + '"]');
      if (s) {
        $('.tag-mood', s).textContent = 'For when you feel ' + m.textContent.toLowerCase();
        s.classList.add('match');
        setTimeout(function () { document.getElementById('dishes').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 500);
      }
    });
  });

  /* ---------- Make it yours ---------- */
  var b = $('[data-builder]');
  if (!b) return;
  var BASE = 149;
  function sel(g) { return $$('.opt[data-group="' + g + '"][aria-pressed="true"]', b); }
  function swap(fig, src, alt) {
    var f = $('[data-fig="' + fig + '"]', b); if (!f) return;
    var img = $('img', f); if (img.getAttribute('src') === src) return;
    img.src = src; img.alt = alt || '';
    f.classList.remove('swap'); void f.offsetWidth; f.classList.add('swap');
  }
  function update() {
    var p = sel('pasta')[0], s = sel('sauce')[0], adds = sel('add');
    var price = BASE + [p, s].concat(adds).reduce(function (t, o) { return t + (o ? +o.dataset.add : 0); }, 0);
    var parts = [p && p.textContent, s && s.textContent].concat(adds.map(function (a) { return '+ ' + a.textContent; })).filter(Boolean);
    $('[data-recipe]', b).textContent = parts.join(' · ');
    $('[data-price]', b).textContent = price + 'K';
    var name = $('#b-name').value.trim();
    $('[data-bowl-name]', b).textContent = name || 'Your pasta';
    return { pasta: p && p.textContent, sauce: s && s.textContent, addons: adds.map(function (a) { return a.textContent; }), name: name, price: price };
  }
  $$('.opt', b).forEach(function (o) {
    o.addEventListener('click', function () {
      var g = o.dataset.group;
      if (g === 'add') {
        var on = o.getAttribute('aria-pressed') !== 'true';
        if (on && sel('add').length >= 3) { KN.toast('Up to 3 add-ons, please'); return; }
        o.setAttribute('aria-pressed', on);
        if (on) swap('add', o.dataset.img, o.textContent);
      } else {
        $$('.opt[data-group="' + g + '"]', b).forEach(function (x) { x.setAttribute('aria-pressed', x === o); });
        swap(g, o.dataset.img, o.textContent);
      }
      var bowl = $('[data-fig="bowl"]', b);
      bowl.classList.remove('spin'); void bowl.offsetWidth; bowl.classList.add('spin');
      update();
    });
  });
  $('#b-name').addEventListener('input', update);
  $('[data-save-pasta]', b).addEventListener('click', function () {
    var r = update();
    KN.store.set('custom', r);
    var bk = KN.store.get('booking', {}); bk.service = 'Make your own pasta'; KN.store.set('booking', bk);
    KN.toast('Saved “' + (r.name || 'Your pasta') + '” to your reservation');
    setTimeout(function () { KN.go('reservation.html'); }, 900);
  });
  update();
})();
