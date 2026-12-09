/* Trang Experience: vòng chọn bàn "The space" */
(function () {
  'use strict';
  var w = KN.$('[data-wheel]'); if (!w) return;
  var ZONES = [
    { name: 'Bar', from: 1, to: 4, seats: 2, img: 'assets/img/interior-bar.jpg', alt: 'The bar counter with warm lights' },
    { name: 'Indoor', from: 5, to: 8, seats: 4, img: 'assets/img/k/space-table.jpg', alt: 'A round booth set for dinner' },
    { name: 'Indoor', from: 9, to: 12, seats: 6, img: 'assets/img/k/seat-booth.jpg', alt: 'A velvet booth under brick arches' },
    { name: 'Outdoor', from: 13, to: 16, seats: 4, img: 'assets/img/friends-outdoor.jpg', alt: 'Friends dining outdoors' }
  ];
  var img = KN.$('[data-wheel-img]', w), info = KN.$('[data-wheel-info]', w), cta = KN.$('[data-wheel-cta]', w);
  var btns = KN.$$('.t', w);
  function zoneOf(n) { for (var i = 0; i < ZONES.length; i++) if (n >= ZONES[i].from && n <= ZONES[i].to) return ZONES[i]; }
  function show(n, commit) {
    var z = zoneOf(n);
    info.textContent = 'Table ' + n + ' · ' + z.name + ' · ' + z.seats + ' guests';
    if (img.getAttribute('src') !== z.img) {
      img.classList.add('out');
      setTimeout(function () { img.src = z.img; img.alt = z.alt; img.onload = function () { img.classList.remove('out'); }; }, 250);
    }
    if (commit) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.table === n); });
      cta.href = 'reservation.html?table=' + n;
      KN.store.set('pref-table', n);
    }
  }
  var current = 1;
  btns.forEach(function (b) {
    var n = +b.dataset.table;
    b.addEventListener('mouseenter', function () { show(n); });
    b.addEventListener('focus', function () { show(n); });
    b.addEventListener('mouseleave', function () { show(current); });
    b.addEventListener('click', function () { current = n; show(n, true); });
  });
  // Bàn phím: mũi tên trái/phải đi vòng quanh
  w.addEventListener('keydown', function (e) {
    if (!e.target.classList.contains('t')) return;
    var n = +e.target.dataset.table, k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown') n = n % 16 + 1; else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (n + 14) % 16 + 1; else return;
    e.preventDefault(); btns[n - 1].focus();
  });
})();
