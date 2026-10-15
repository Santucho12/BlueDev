/* ============================================================
   AGENDAR REUNIÓN — chips con los próximos horarios + panel lateral
   Sin backend: al confirmar abre WhatsApp con el día y la hora elegidos.
   ============================================================ */
(function () {
  var HOURS = ['10:00', '11:30', '15:00', '16:30'];   // horarios ofrecidos cada día hábil
  var DAYS_AHEAD = 30;                                 // hasta cuántos días se puede reservar
  var WPP = '5492914405674';
  var DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  var DOW_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  var row = document.getElementById('heroMeet');
  var drawer = document.getElementById('meetDrawer');
  if (!row || !drawer) return;
  var overlay = document.getElementById('meetOverlay');
  var grid = document.getElementById('meetGrid');
  var slotsEl = document.getElementById('meetSlots');
  var summary = document.getElementById('meetSummary');
  var confirmBtn = document.getElementById('meetConfirm');
  var monthName = document.getElementById('meetMonthName');
  var prevBtn = document.getElementById('meetPrev');
  var nextBtn = document.getElementById('meetNext');

  function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  var today = startOfDay(new Date());
  var last = new Date(today); last.setDate(last.getDate() + DAYS_AHEAD);

  function isOpen(d) {
    var wd = d.getDay();
    return d > today && d <= last && wd !== 0 && wd !== 6;
  }
  function sameDay(a, b) { return !!(a && b) && a.getTime() === b.getTime(); }
  function label(d) {
    var tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    if (sameDay(d, tomorrow)) return 'Mañana';
    return DOW[d.getDay()] + ' ' + d.getDate();
  }
  function longDate(d) { return DOW_LONG[d.getDay()] + ' ' + d.getDate() + ' de ' + MONTHS[d.getMonth()]; }

  // Chips del hero: los próximos 3 días hábiles, con un horario cada uno
  var quick = [];
  var cursor = new Date(today);
  while (quick.length < 3) {
    cursor.setDate(cursor.getDate() + 1);
    if (!isOpen(cursor)) continue;
    quick.push({ day: new Date(cursor), hour: HOURS[quick.length % HOURS.length] });
  }
  // Cada horario es una hojita de almanaque: día, número, hora
  quick.forEach(function (q) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'meet-sheet';
    b.setAttribute('aria-label', 'Agendar ' + longDate(q.day) + ' a las ' + q.hour);
    b.innerHTML = '<span class="ms-rings" aria-hidden="true"><i></i><i></i></span>' +
      '<span class="ms-page"><span class="ms-dw">' + DOW[q.day.getDay()] + '</span>' +
      '<span class="ms-dn">' + q.day.getDate() + '</span>' +
      '<span class="ms-hr">' + q.hour + ' h</span><span class="ms-dot" aria-hidden="true"></span></span>';
    b.addEventListener('click', function () { open(q.day, q.hour); });
    row.appendChild(b);
  });
  var more = document.createElement('button');
  more.type = 'button';
  more.className = 'hero-meet-more';
  more.textContent = 'Agendar otro día';
  more.addEventListener('click', function () { open(null, null); });
  row.appendChild(more);

  // Panel
  var view, selDay, selHour, lastFocus;

  function renderMonth() {
    monthName.textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
    var html = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(function (w) { return '<span class="w">' + w + '</span>'; }).join('');
    var first = new Date(view.getFullYear(), view.getMonth(), 1);
    var offset = (first.getDay() + 6) % 7;
    for (var i = 0; i < offset; i++) html += '<span></span>';
    var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    for (var d = 1; d <= days; d++) {
      var date = new Date(view.getFullYear(), view.getMonth(), d);
      html += '<button type="button" data-d="' + d + '"' + (isOpen(date) ? '' : ' disabled') + (sameDay(date, selDay) ? ' class="on"' : '') + '>' + d + '</button>';
    }
    grid.innerHTML = html;
    prevBtn.disabled = view.getFullYear() === today.getFullYear() && view.getMonth() === today.getMonth();
    nextBtn.disabled = new Date(view.getFullYear(), view.getMonth() + 1, 1) > last;
  }
  function renderSlots() {
    slotsEl.innerHTML = selDay ? HOURS.map(function (h) {
      return '<button type="button" data-h="' + h + '"' + (h === selHour ? ' class="on"' : '') + '>' + h + '</button>';
    }).join('') : '';
    if (selDay && selHour) summary.textContent = 'Reunión el ' + longDate(selDay) + ' a las ' + selHour + ' h.';
    else if (selDay) summary.textContent = 'Elegí un horario.';
    else summary.textContent = 'Elegí un día disponible.';
    confirmBtn.disabled = !(selDay && selHour);
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-d]');
    if (!b || b.disabled) return;
    selDay = new Date(view.getFullYear(), view.getMonth(), +b.dataset.d);
    selHour = null;
    renderMonth(); renderSlots();
  });
  slotsEl.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-h]');
    if (!b) return;
    selHour = b.dataset.h;
    renderSlots();
  });
  prevBtn.addEventListener('click', function () { view.setMonth(view.getMonth() - 1); renderMonth(); });
  nextBtn.addEventListener('click', function () { view.setMonth(view.getMonth() + 1); renderMonth(); });

  function open(day, hour) {
    lastFocus = document.activeElement;
    selDay = day; selHour = hour;
    var base = day || quick[0].day;
    view = new Date(base.getFullYear(), base.getMonth(), 1);
    renderMonth(); renderSlots();
    overlay.hidden = false; drawer.hidden = false;
    requestAnimationFrame(function () { overlay.classList.add('is-open'); drawer.classList.add('is-open'); });
    if (window.__lenis) window.__lenis.stop();
    document.documentElement.classList.add('meet-lock');
    document.getElementById('meetClose').focus();
  }
  function close() {
    overlay.classList.remove('is-open'); drawer.classList.remove('is-open');
    setTimeout(function () { overlay.hidden = true; drawer.hidden = true; }, 350);
    if (window.__lenis) window.__lenis.start();
    document.documentElement.classList.remove('meet-lock');
    if (lastFocus) lastFocus.focus();
  }
  // Cualquier botón con data-open-meet abre el panel (ej. el de la columna de redes)
  window.openMeet = function () { open(null, null); };
  document.querySelectorAll('[data-open-meet]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); open(null, null); });
  });

  overlay.addEventListener('click', close);
  document.getElementById('meetClose').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) close(); });

  confirmBtn.addEventListener('click', function () {
    if (!(selDay && selHour)) return;
    var msg = 'Hola Dallas! Quiero agendar una reunión el ' + longDate(selDay) + ' a las ' + selHour + ' h.';
    window.open('https://wa.me/' + WPP + '?text=' + encodeURIComponent(msg), '_blank');
    close();
  });
})();

/* Alinea la franja inferior del hero con la columna de texto */
(function () {
  var band = document.querySelector('.hero-band-inner');
  var copy = document.querySelector('.hero-split .hero-copy');
  var mark = document.querySelector('.hero-split .hero-mark');
  if (!band || !copy) return;
  function align() {
    if (window.innerWidth <= 960) { band.style.paddingLeft = ''; band.style.paddingRight = ''; return; }
    var b = band.parentElement.getBoundingClientRect();
    // centrado con la columna del buscador
    var ask = document.querySelector('.hero-split .hero-ask') || copy;
    var meetBox = band.querySelector('.hero-band-meet');
    var ar = ask.getBoundingClientRect();
    var left = (ar.left + ar.width / 2) - (meetBox ? meetBox.offsetWidth / 2 : 0) - b.left;
    var right = mark ? b.right - mark.getBoundingClientRect().right : left;
    band.style.maxWidth = 'none';
    band.style.paddingLeft = Math.max(16, left) + 'px';
    band.style.paddingRight = Math.max(16, right + 60) + 'px';
  }
  align();
  window.addEventListener('resize', align);
  window.addEventListener('load', align);
})();
