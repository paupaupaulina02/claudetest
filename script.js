/* ==========================================================
   LACUNA - script.js
   Plain old DHTML. Everything on the site still reads fine
   with this file switched off; it only adds the filters, the
   viewer, the jukebox, the clock and a few toys.
   ========================================================== */

function $(id) { return document.getElementById(id); }
function hasClass(el, c) { return (' ' + el.className + ' ').indexOf(' ' + c + ' ') > -1; }
function dropClass(el, c) { el.className = (' ' + el.className + ' ').replace(' ' + c + ' ', ' ').replace(/^\s+|\s+$/g, ''); }
function pad(n) { return n < 10 ? '0' + n : '' + n; }

/* ---- filters: show only items whose class list holds "t-<type>" ---- */
function filterItems(group, type, link, countId) {
  var all = document.getElementsByTagName('*'), shown = 0, total = 0, i, el;
  for (i = 0; i < all.length; i++) {
    el = all[i];
    if (hasClass(el, group)) {
      total++;
      if (type == 'all' || hasClass(el, 't-' + type)) { el.style.display = ''; shown++; }
      else { el.style.display = 'none'; }
    }
  }
  var links = link.parentNode.getElementsByTagName('a');
  for (i = 0; i < links.length; i++) { dropClass(links[i], 'on'); }
  link.className = link.className + ' on';
  if (countId && $(countId)) { $(countId).innerHTML = 'showing ' + shown + ' of ' + total; }
  return false;
}

/* ---- museum / vivarium viewer ---- */
function showPlate(id, link) {
  var src = $('d-' + id), v = $('viewer');
  if (!src || !v) { return true; }
  v.innerHTML = src.innerHTML;
  v.style.display = 'block';
  var divs = document.getElementsByTagName('div'), i;
  for (i = 0; i < divs.length; i++) { if (hasClass(divs[i], 'plate')) { dropClass(divs[i], 'sel'); } }
  link.parentNode.className = link.parentNode.className + ' sel';
  if (v.scrollIntoView) { v.scrollIntoView(); }
  return false;
}

/* ---- odeum jukebox ---- */
function playTrack(src, title, by, row) {
  var a = $('player');
  if (!a) { return true; }
  a.src = src;
  if (a.load) { a.load(); }
  if (a.play) { var p = a.play(); if (p && p.catch) { p['catch'](function () {}); } }
  $('now-title').innerHTML = title;
  $('now-by').innerHTML = by;
  var rows = document.getElementsByTagName('tr'), i;
  for (i = 0; i < rows.length; i++) { dropClass(rows[i], 'cur'); }
  if (row && $(row)) { $(row).className = $(row).className + ' cur'; }
  return false;
}
function nextTrack() {
  var cur = null, rows = document.getElementsByTagName('tr'), i;
  for (i = 0; i < rows.length; i++) { if (hasClass(rows[i], 'cur')) { cur = rows[i]; } }
  if (!cur) { return; }
  var n = cur.nextSibling;
  while (n && !(n.nodeType == 1 && n.getElementsByTagName('a').length && hasClass(n, 'trk'))) { n = n.nextSibling; }
  if (n) { var a = n.getElementsByTagName('a')[0]; if (a.click) { a.click(); } }
}
function wirePlayer() {
  var a = $('player'), eq = $('eq');
  if (!a || !a.addEventListener) { return; }
  a.addEventListener('play', function () { if (eq) { eq.style.visibility = 'visible'; } }, false);
  a.addEventListener('pause', function () { if (eq) { eq.style.visibility = 'hidden'; } }, false);
  a.addEventListener('ended', function () { if (eq) { eq.style.visibility = 'hidden'; } nextTrack(); }, false);
  a.addEventListener('error', function () { $('now-by').innerHTML = '(no audio file there yet - drop an mp3 into /music)'; }, false);
}

/* ---- sidebar clock + moon (a very 1999 thing to have) ---- */
function tick() {
  var el = $('clock'); if (!el) { return; }
  var d = new Date(), dn = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
      mn = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  el.innerHTML = dn[d.getDay()] + ' ' + pad(d.getDate()) + ' ' + mn[d.getMonth()] + ' ' + d.getFullYear() +
                 '<br>' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}
function moon() {
  var img = $('moonimg'), txt = $('moontxt'); if (!img) { return; }
  var syn = 29.530588853, known = Date.UTC(2000, 0, 6, 18, 14);
  var days = (new Date().getTime() - known) / 86400000;
  var ph = (((days % syn) + syn) % syn) / syn;
  var idx = Math.round(ph * 8) % 8;
  var names = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];
  var lit = Math.round((1 - Math.cos(2 * Math.PI * ph)) / 2 * 100);
  img.src = 'img/moon' + idx + '.gif';
  img.alt = names[idx];
  if (txt) { txt.innerHTML = names[idx] + '<br>' + lit + '% lit'; }
}

/* ---- apocrypha toys ---- */
function oracle() {
  var f = window.FRAGMENTS, el = $('oracle');
  if (!f || !el) { return false; }
  el.innerHTML = f[Math.floor(Math.random() * f.length)];
  return false;
}
function rot13(s) {
  return s.replace(/[a-zA-Z]/g, function (c) {
    var b = c <= 'Z' ? 65 : 97;
    return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b);
  });
}
function unveil(id, link) {
  var el = $(id); if (!el || !el.firstChild) { return false; }
  el.firstChild.nodeValue = rot13(el.firstChild.nodeValue);
  link.innerHTML = (link.innerHTML.indexOf('unveil') > -1) ? 'veil again' : 'unveil';
  return false;
}

/* ---- open a plate straight from a link like museum.html#d-sculpture-bust ---- */
function openHash() {
  var h = window.location.hash, as = document.getElementsByTagName('a'), i;
  if (h.indexOf('#d-') !== 0) { return; }
  for (i = 0; i < as.length; i++) {
    if (as[i].getAttribute('href') == h && as[i].onclick) { as[i].onclick(); return; }
  }
}

/* ---- go ---- */
function boot() { tick(); moon(); setInterval(tick, 1000); wirePlayer(); openHash(); }
if (window.addEventListener) { window.addEventListener('load', boot, false); }
else if (window.attachEvent) { window.attachEvent('onload', boot); }
