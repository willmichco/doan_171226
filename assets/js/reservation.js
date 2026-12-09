/* Luồng đặt bàn (theo user flow trong đồ án)
   B1 reservation.html          chọn ngày, số khách, giờ → kiểm tra còn bàn
                                 hết chỗ → gợi ý 3 khung giờ gần nhất
   B2 reservation-details.html  chọn chỗ ngồi → chọn loại menu → điền thông tin
   B3 reservation-success.html  vé xác nhận + thêm vào lịch
   Dữ liệu chỉ lưu tạm trong sessionStorage (bản demo, chưa có backend).
   Demo: khung 18:30 và 19:30 luôn "fully booked" để xem nhánh hết chỗ.
*/
(function () {
  'use strict';
  var $ = KN.$, $$ = KN.$$;
  var TIMES = ['11:30', '12:30', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30', '19:30', '20:30'];
  var FULL = ['18:30', '19:30'];
  var ZONES = {
    Bar: { seats: 2, pics: ['assets/img/k/seat-arches.jpg', 'assets/img/interior-bar.jpg'] },
    Indoor: { seats: 4, pics: ['assets/img/k/seat-booth.jpg', 'assets/img/k/space-table.jpg'] },
    Outdoor: { seats: 4, pics: ['assets/img/friends-outdoor.jpg', 'assets/img/table-overhead.jpg'] }
  };
  var bk = KN.store.get('booking', {});
  function save() { KN.store.set('booking', bk); }
  var params = new URLSearchParams(location.search);
  if (params.get('table')) bk.table = +params.get('table');
  if (params.get('service') === 'workshop') bk.service = 'Pasta workshop';
  if (params.get('name')) bk.name = params.get('name');
  save();

  function tomorrow() { var d = new Date(); d.setDate(d.getDate() + 1); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  /* ======================= BƯỚC 1 ======================= */
  var f1 = $('[data-rsv1]');
  if (f1) {
    var date = f1.elements.date, out = $('output', f1), err = $('[data-err]', f1), submit = $('[data-submit]', f1);
    var normal = $('[data-normal]', f1), full = $('[data-full]', f1), alts = $('[data-alts]', f1);
    var sidePic = $('[data-side-pic]'), card = $('[data-card]'), hLine = $('[data-h-line]');
    var state = 'normal', time = null;
    var guests = bk.guests || 2;
    out.value = guests;
    if (params.get('date')) date.value = params.get('date'); else if (bk.date && bk.date >= KN.today()) date.value = bk.date;
    time = params.get('time') || bk.time || null;
    if (time && TIMES.indexOf(time) < 0) time = null;

    function paintSlots() { $$('.slot', normal).forEach(function (s) { s.setAttribute('aria-pressed', s.dataset.time === time); }); }
    function paintStepper() { $$('[data-step]', f1).forEach(function (b) { b.disabled = (b.dataset.step < 0 && guests <= 1) || (b.dataset.step > 0 && guests >= 8); }); }
    paintSlots(); paintStepper();

    $$('[data-step]', f1).forEach(function (b) {
      b.addEventListener('click', function () {
        guests = Math.max(1, Math.min(8, guests + +b.dataset.step)); out.value = guests; paintStepper(); summary();
        if (guests === 8) KN.toast('For groups over 8, please call us');
      });
    });
    $$('.slot', normal).forEach(function (s) {
      s.addEventListener('click', function () { time = s.dataset.time; paintSlots(); err.textContent = ''; });
    });
    date.addEventListener('input', function () { date.classList.remove('is-invalid'); err.textContent = ''; if (state === 'full') setState('normal'); });

    function summary() {
      $('[data-s-date]').textContent = KN.fmtDate(date.value) || '–';
      $('[data-s-guests]').textContent = guests;
      $('[data-s-time]').textContent = time || '–';
      if (bk.table) $('[data-s-table]').textContent = 'Table ' + bk.table;
    }
    function nearest(t) { // 3 khung giờ còn trống gần nhất
      var i = TIMES.indexOf(t);
      return TIMES.map(function (x, j) { return { t: x, d: Math.abs(j - i) + (j < i ? 0.1 : 0) }; })
        .filter(function (o) { return FULL.indexOf(o.t) < 0; })
        .sort(function (a, b) { return a.d - b.d; }).slice(0, 3)
        .sort(function (a, b) { return TIMES.indexOf(a.t) - TIMES.indexOf(b.t); }).map(function (o) { return o.t; });
    }
    function setState(s) {
      state = s;
      normal.classList.toggle('is-hidden-step', s === 'full');
      full.classList.toggle('is-hidden-step', s !== 'full');
      sidePic.classList.toggle('is-hidden-step', s === 'full');
      card.classList.toggle('is-hidden-step', s !== 'full');
      hLine.innerHTML = s === 'full' ? 'How was your day?<br>Let’s find a time for you.' : 'How was your day?<br>Let’s find a table for you.';
      submit.textContent = s === 'full' ? 'Continue' : 'Check available';
      [full, card].forEach(function (el) { el.classList.remove('step-anim'); void el.offsetWidth; el.classList.add('step-anim'); });
      if (s === 'full') {
        var picked = time; time = null;
        alts.innerHTML = '';
        nearest(picked).forEach(function (t) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'slot'; b.textContent = t; b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', function () { time = t; $$('.slot', alts).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); summary(); err.textContent = ''; });
          alts.appendChild(b);
        });
        summary();
        $('.slot', alts).focus({ preventScroll: true });
      } else { paintSlots(); }
    }
    $('[data-change]', f1).addEventListener('click', function () { time = null; setState('normal'); date.focus(); });

    f1.addEventListener('submit', function (e) {
      e.preventDefault();
      var okDate = date.value && date.value >= KN.today();
      date.classList.toggle('is-invalid', !okDate);
      if (!okDate || !time) {
        err.textContent = !okDate ? 'Please choose a day from today onwards.' : (state === 'full' ? 'Please pick one of the available times.' : 'Please choose a time.');
        (okDate ? (state === 'full' ? $('.slot', alts) : $('.slot', normal)) : date).focus();
        return;
      }
      if (state === 'normal' && FULL.indexOf(time) >= 0) {
        submit.classList.add('is-loading');
        setTimeout(function () { submit.classList.remove('is-loading'); setState('full'); }, 700);
        return;
      }
      bk.date = date.value; bk.time = time; bk.guests = guests; save();
      submit.classList.add('is-loading');
      setTimeout(function () { KN.go('reservation-details.html'); }, 700);
    });

    if (location.hash === '#check' && date.value && time) setTimeout(function () { f1.requestSubmit ? f1.requestSubmit() : submit.click(); }, 900);
  }

  /* ======================= BƯỚC 2 ======================= */
  var seating = $('[data-seating]'), f2 = $('[data-rsv2]');
  if (seating && f2) {
    if (!bk.date || !bk.time) { bk.date = tomorrow(); bk.time = '12:30'; bk.guests = bk.guests || 2; save(); setTimeout(function () { KN.toast('Demo: using tomorrow at 12:30'); }, 1200); }
    var taken = [], h = hash(bk.date + bk.time);
    while (taken.length < 3) { var n = (h % 16) + 1; if (taken.indexOf(n) < 0 && n !== bk.table) taken.push(n); h = Math.floor(h / 7) + 13; }
    var seats = $$('.seat', seating), note = $('[data-zone-note]'), pics = $$('[data-zp]');
    seats.forEach(function (s) { if (taken.indexOf(+s.dataset.seat) >= 0) { s.disabled = true; s.setAttribute('aria-label', s.getAttribute('aria-label') + ' (taken)'); } });

    function pickSeat(s, quiet) {
      seats.forEach(function (x) { x.setAttribute('aria-pressed', x === s); });
      var z = ZONES[s.dataset.zone];
      note.textContent = 'Table ' + s.dataset.seat + ' · ' + s.dataset.zone + ' · up to ' + z.seats + ' guests';
      pics.forEach(function (im, i) {
        if (im.getAttribute('src') === z.pics[i]) return;
        im.classList.add('fade'); setTimeout(function () { im.src = z.pics[i]; im.onload = function () { im.classList.remove('fade'); }; }, 200);
      });
      bk.table = +s.dataset.seat; bk.zone = s.dataset.zone; save();
      f2.elements.seat.value = 'Table ' + bk.table + ' · ' + bk.zone; f2.elements.seat.classList.remove('is-invalid');
      if (!quiet && +bk.guests > z.seats) KN.toast('Heads-up: this table fits ' + z.seats + ' – we will add chairs');
    }
    seats.forEach(function (s) { s.addEventListener('click', function () { pickSeat(s); }); });
    if (bk.table) {
      var pre = $('.seat[data-seat="' + bk.table + '"]', seating);
      if (pre && !pre.disabled) pickSeat(pre, true); else { KN.toast('Table ' + bk.table + ' is taken at that time – please pick another'); bk.table = null; save(); }
    }

    var opts = $$('.option');
    function pickOpt(o) {
      opts.forEach(function (x) { x.classList.toggle('is-on', x === o); var b = $('.btn-select', x); b.setAttribute('aria-checked', x === o); b.textContent = x === o ? 'Selected ✓' : 'Select'; });
      bk.service = o.dataset.option; save();
      f2.elements.service.value = bk.service; f2.elements.service.classList.remove('is-invalid');
    }
    opts.forEach(function (o) { $('.btn-select', o).addEventListener('click', function () { pickOpt(o); }); });
    var custom = KN.store.get('custom');
    if (custom) $('[data-custom]').textContent = 'Your recipe: ' + (custom.name ? '“' + custom.name + '” – ' : '') + [custom.pasta, custom.sauce].concat(custom.addons || []).join(' · ') + ' (' + custom.price + 'K)';
    if (bk.service) { var po = $('.option[data-option="' + bk.service + '"]'); if (po) pickOpt(po); }

    var e2 = f2.elements;
    e2.date.value = KN.fmtDate(bk.date); e2.time.value = bk.time; e2.guests.value = bk.guests + (bk.guests > 1 ? ' guests' : ' guest');
    ['name', 'phone', 'email', 'note'].forEach(function (k) { if (bk[k]) e2[k].value = bk[k]; });

    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, PHONE = /^(\+?84|0)\d{9,10}$/;
    f2.addEventListener('submit', function (e) {
      e.preventDefault();
      var checks = [
        [e2.name, e2.name.value.trim().length > 1, 'your name'],
        [e2.phone, PHONE.test(e2.phone.value.replace(/[\s.\-()]/g, '')), 'a valid phone number'],
        [e2.email, EMAIL.test(e2.email.value.trim()), 'a valid email'],
        [e2.seat, !!bk.table, 'a seat'],
        [e2.service, !!bk.service, 'a menu option']
      ];
      var bad = checks.filter(function (c) { c[0].classList.toggle('is-invalid', !c[1]); return !c[1]; });
      var err = $('[data-err]', f2);
      if (bad.length) {
        err.textContent = 'Please add ' + bad.map(function (c) { return c[2]; }).join(', ') + '.';
        var first = bad[0][0];
        if (first === e2.seat) seating.scrollIntoView({ behavior: 'smooth' }); else if (first === e2.service) $('.options').scrollIntoView({ behavior: 'smooth' }); else first.focus();
        return;
      }
      err.textContent = '';
      bk.name = e2.name.value.trim(); bk.phone = e2.phone.value.trim(); bk.email = e2.email.value.trim(); bk.note = e2.note.value.trim();
      bk.code = 'KTP-' + String(1000 + Math.floor(Math.random() * 9000)); save();
      var btn = $('button[type="submit"]', f2); btn.classList.add('is-loading');
      setTimeout(function () { KN.go('reservation-success.html'); }, 900);
    });
    f2.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); });
  }

  /* ======================= BƯỚC 3 ======================= */
  var t = $('[data-ticket]');
  if (t) {
    var d = bk.date ? bk : { name: 'Guest', date: tomorrow(), time: '12:30', guests: 2, table: 6, zone: 'Indoor', service: "KNEAD's Pasta", code: 'KTP-0000' };
    $('[data-t-name]', t).textContent = d.name || 'Guest';
    $('[data-t-date]', t).textContent = KN.fmtDate(d.date);
    $('[data-t-time]', t).textContent = d.time;
    $('[data-t-seat]', t).textContent = d.table ? 'Table ' + d.table + (d.zone ? ' · ' + d.zone : '') : '–';
    $('[data-t-service]', t).textContent = d.service || '–';
    $('[data-t-guests]', t).textContent = d.guests;
    $('[data-t-code]', t).textContent = d.code || 'KTP-0000';
    var ics = $('[data-ics]');
    if (ics) ics.addEventListener('click', function () {
      var s = d.date.replace(/-/g, '') + 'T' + d.time.replace(':', '') + '00';
      var endH = String(Math.min(23, +d.time.slice(0, 2) + 2)).padStart(2, '0');
      var e = d.date.replace(/-/g, '') + 'T' + endH + d.time.slice(3) + '00';
      var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KNEAD THE PASTA//EN', 'BEGIN:VEVENT', 'UID:' + (d.code || 'ktp') + '@kneadthepasta',
        'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + s, 'DTEND:' + e,
        'SUMMARY:Dinner at KNEAD THE PASTA', 'LOCATION:1st Floor\\, 0123 Complex\\, An Khanh\\, HCMC',
        'DESCRIPTION:Table for ' + d.guests + ' · ' + (d.service || '') + ' · ' + (d.code || ''), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
      a.download = 'knead-reservation.ics'; a.dataset.noTransition = ''; document.body.appendChild(a); a.click(); a.remove();
      KN.toast('Calendar file downloaded');
    });
  }
})();
