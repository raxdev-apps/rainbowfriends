/* Mavrični prijatelji · digitalno barvanje pobarvank (kanta + barvica) */
(function () {
  'use strict';
  var U = window.MP_UTIL, A = window.MP_APP, $ = U.$;
  var W = 900, H = 1200;
  var col = $('cCol'), line = $('cLine'), cx = col.getContext('2d', { willReadFrequently: true }), lx = line.getContext('2d');
  var mask = null, cur = 0, mode = 'fill', size = 18, color = '#E53935', undo = [], saveT = 0, loadToken = 0;
  var PAL = ['#E53935', '#F57C00', '#FBC02D', '#43A047', '#1E88E5', '#795548',
    '#FFC078', '#F783AC', '#B197FC', '#74C0FC', '#8CE99A', '#FFE066', '#2B2623', '#ADB5BD', '#FFFFFF'];

  /* --- paleta in orodja --- */
  function renderPal() {
    $('pal').innerHTML = PAL.map(function (c) {
      return '<button type="button" data-c="' + c + '" class="' + (c === color ? 'on' : '') + '" style="background:' + c + '" aria-label="' + c + '">' + (c === '#FFFFFF' ? '🧽' : '') + '</button>';
    }).join('');
  }
  $('pal').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; color = b.dataset.c; renderPal(); });
  function setMode(m) {
    mode = m;
    $('mFill').classList.toggle('on', m === 'fill'); $('mBrush').classList.toggle('on', m === 'brush');
    $('sizes').classList.toggle('hidden', m !== 'brush');
  }
  $('mFill').addEventListener('click', function () { setMode('fill'); });
  $('mBrush').addEventListener('click', function () { setMode('brush'); });
  $('sizes').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; size = +b.dataset.s;
    $('sizes').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
  });

  /* --- shranjevanje napredka (IndexedDB) --- */
  var dbP = null;
  function db() {
    if (!dbP) dbP = new Promise(function (res, rej) {
      try { var r = indexedDB.open('mp-barvanje', 1); r.onupgradeneeded = function () { r.result.createObjectStore('slike'); }; r.onsuccess = function () { res(r.result); }; r.onerror = rej; } catch (e) { rej(e); }
    });
    return dbP;
  }
  function dbGet(k) { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('slike').objectStore('slike').get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }); }).catch(function () { return null; }); }
  function dbPut(k, v) { return db().then(function (d) { d.transaction('slike', 'readwrite').objectStore('slike').put(v, k); }).catch(function () {}); }
  function dbDel(k) { return db().then(function (d) { d.transaction('slike', 'readwrite').objectStore('slike').delete(k); }).catch(function () {}); }
  function scheduleSave() {
    clearTimeout(saveT);
    var n = cur;
    saveT = setTimeout(function () { col.toBlob(function (b) { if (b) dbPut('p' + n, b); }, 'image/png'); }, 700);
  }

  /* --- odpri pobarvanko --- */
  function open(n) {
    if (!A.imaPobarvanko(n) || !A.prosto('p', n)) { location.hash = A.imaPobarvanko(n) ? 'odkleni' : 'domov'; return; }
    cur = n; undo = []; mask = null;
    var token = ++loadToken;
    lang();
    $('cLoad').classList.remove('hidden');
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); lx.clearRect(0, 0, W, H);
    var im = new Image();
    im.onload = function () {
      if (token !== loadToken) return;
      lx.fillStyle = '#fff'; lx.fillRect(0, 0, W, H);
      lx.drawImage(im, 0, 0, W, H);
      var d = lx.getImageData(0, 0, W, H).data;
      mask = new Uint8Array(W * H);
      var m0 = new Uint8Array(W * H);
      for (var i = 0, j = 0; i < m0.length; i++, j += 4) m0[i] = (d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11) < 150 ? 1 : 0;
      mask = zapriVrzeli(m0, GAP);
      dbGet('p' + n).then(function (blob) {
        if (token !== loadToken) return;
        if (!blob) { $('cLoad').classList.add('hidden'); return; }
        var u = URL.createObjectURL(blob), s = new Image();
        s.onload = function () { if (token === loadToken) cx.drawImage(s, 0, 0, W, H); URL.revokeObjectURL(u); $('cLoad').classList.add('hidden'); };
        s.onerror = function () { $('cLoad').classList.add('hidden'); };
        s.src = u;
      });
    };
    im.onerror = function () { $('cLoad').textContent = A.t('zvokNapaka'); };
    im.src = A.img(n, 'pobarvanke');
    $('cPrev').disabled = prevN() === 0; $('cNext').disabled = nextN() === 0;
  }
  function lang() {
    var z = A.zg[cur - 1];
    if (z) $('cTitle').textContent = A.t('pobarvanka') + ' ' + cur + ' · ' + z.naslov[A.lang()];
    $('cBack').href = '#zgodba-' + cur;
  }
  function avail() { return A.config.pobarvanke.filter(function (n) { return A.prosto('p', n); }); }
  function prevN() { var a = avail().filter(function (n) { return n < cur; }); return a.length ? a[a.length - 1] : 0; }
  function nextN() { var a = avail().filter(function (n) { return n > cur; }); return a.length ? a[0] : 0; }
  $('cPrev').addEventListener('click', function () { var n = prevN(); if (n) location.hash = 'barvaj-' + n; });
  $('cNext').addEventListener('click', function () { var n = nextN(); if (n) location.hash = 'barvaj-' + n; else if (!A.odklenjeno()) window.MP_OPEN_SHEET(); });

  /* --- kanta: zapolni območje med črtami --- */
  // Črte odebelimo za GAP px (samo za iskanje območja), da se zaprejo majhne vrzeli v obrisih
  // in barva ne steče v sosednje območje. Barvo nato razširimo nazaj do prave črte.
  var GAP = 3;
  function zapriVrzeli(m, r) {
    var tmp = new Uint8Array(W * H), out = new Uint8Array(W * H), x, y, k, row, run;
    for (y = 0; y < H; y++) {          // vodoravno
      row = y * W; run = -1e9;
      for (x = 0; x < W; x++) { if (m[row + x]) run = x; if (x - run <= r) tmp[row + x] = 1; }
      run = 1e9;
      for (x = W - 1; x >= 0; x--) { if (m[row + x]) run = x; if (run - x <= r) tmp[row + x] = 1; }
    }
    for (x = 0; x < W; x++) {          // navpično
      run = -1e9;
      for (y = 0; y < H; y++) { k = y * W + x; if (tmp[k]) run = y; if (y - run <= r) out[k] = 1; }
      run = 1e9;
      for (y = H - 1; y >= 0; y--) { k = y * W + x; if (tmp[k]) run = y; if (run - y <= r) out[k] = 1; }
    }
    return out;
  }
  function hexRGB(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function fill(x, y) {
    if (!mask) return;
    var start = y * W + x;
    if (mask[start]) { // tap na črto → poišči najbližje prazno mesto
      var found = -1;
      for (var r = 1; r <= 14 && found < 0; r++) for (var dy = -r; dy <= r && found < 0; dy++) for (var dx = -r; dx <= r; dx++) {
        var xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        if (!mask[yy * W + xx]) { found = yy * W + xx; break; }
      }
      if (found < 0) return;
      start = found;
    }
    var seen = new Uint8Array(W * H), list = [], stack = [start];
    seen[start] = 1;
    while (stack.length) {
      var p = stack.pop(); list.push(p);
      var px = p % W;
      if (px > 0 && !seen[p - 1] && !mask[p - 1]) { seen[p - 1] = 1; stack.push(p - 1); }
      if (px < W - 1 && !seen[p + 1] && !mask[p + 1]) { seen[p + 1] = 1; stack.push(p + 1); }
      if (p >= W && !seen[p - W] && !mask[p - W]) { seen[p - W] = 1; stack.push(p - W); }
      if (p < W * (H - 1) && !seen[p + W] && !mask[p + W]) { seen[p + W] = 1; stack.push(p + W); }
    }
    // razširi pod odebeljene črte, da barva seže do prave črte (brez belih robov)
    var edge = list;
    for (var k = 0; k < GAP + 2; k++) {
      var nxt = [];
      for (var i = 0; i < edge.length; i++) {
        var q = edge[i], qx = q % W, nb = [qx > 0 ? q - 1 : -1, qx < W - 1 ? q + 1 : -1, q - W, q + W];
        for (var m = 0; m < 4; m++) { var v = nb[m]; if (v >= 0 && v < W * H && !seen[v] && mask[v]) { seen[v] = 1; nxt.push(v); } }
      }
      list = list.concat(nxt); edge = nxt;
    }
    var img = cx.getImageData(0, 0, W, H), px32 = new Uint32Array(img.data.buffer);
    var rgb = hexRGB(color), val = (255 << 24) | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0];
    var idx = new Uint32Array(list.length), prev = new Uint32Array(list.length), changed = 0;
    for (var s = 0; s < list.length; s++) { var a = list[s]; if (px32[a] !== val) { idx[changed] = a; prev[changed] = px32[a]; changed++; px32[a] = val; } }
    if (!changed) return;
    cx.putImageData(img, 0, 0);
    push({ t: 'f', idx: idx.subarray(0, changed), prev: prev.subarray(0, changed) });
    scheduleSave();
  }
  function push(u) { undo.push(u); if (undo.length > 25) undo.shift(); }
  $('cUndo').addEventListener('click', function () {
    var u = undo.pop(); if (!u) return;
    if (u.t === 'f') {
      var img = cx.getImageData(0, 0, W, H), px32 = new Uint32Array(img.data.buffer);
      for (var i = 0; i < u.idx.length; i++) px32[u.idx[i]] = u.prev[i];
      cx.putImageData(img, 0, 0);
    } else cx.putImageData(u.img, 0, 0);
    scheduleSave();
  });
  $('cClear').addEventListener('click', function () {
    push({ t: 'b', img: cx.getImageData(0, 0, W, H) });
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
    dbDel('p' + cur); U.toast(A.t('pocisceno'));
  });

  /* --- dotik / miška --- */
  var drawing = false, lx0 = 0, ly0 = 0;
  function pt(e) { var r = col.getBoundingClientRect(); return { x: Math.floor((e.clientX - r.left) / r.width * W), y: Math.floor((e.clientY - r.top) / r.height * H) }; }
  col.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var p = pt(e);
    if (p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return;
    if (mode === 'fill') { fill(p.x, p.y); return; }
    push({ t: 'b', img: cx.getImageData(0, 0, W, H) });
    drawing = true; lx0 = p.x; ly0 = p.y;
    try { col.setPointerCapture(e.pointerId); } catch (er) {}
    cx.fillStyle = color; cx.beginPath(); cx.arc(p.x, p.y, size / 2, 0, Math.PI * 2); cx.fill();
  });
  col.addEventListener('pointermove', function (e) {
    if (!drawing) return;
    var p = pt(e);
    cx.strokeStyle = color; cx.lineWidth = size; cx.lineCap = 'round'; cx.lineJoin = 'round';
    cx.beginPath(); cx.moveTo(lx0, ly0); cx.lineTo(p.x, p.y); cx.stroke();
    lx0 = p.x; ly0 = p.y;
  });
  function end() { if (drawing) { drawing = false; scheduleSave(); } }
  col.addEventListener('pointerup', end); col.addEventListener('pointercancel', end); col.addEventListener('pointerleave', end);

  /* --- izvoz, tisk --- */
  function composite() {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.drawImage(col, 0, 0);
    x.globalCompositeOperation = 'multiply'; x.drawImage(line, 0, 0);
    return c;
  }
  $('cSave').addEventListener('click', function () {
    var c = composite();
    c.toBlob(function (b) {
      if (!b) return;
      var name = 'mavricni-prijatelji-pobarvanka-' + U.pad(cur) + '.png';
      try {
        var f = new File([b], name, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] }) && /iphone|ipad|android/i.test(navigator.userAgent)) {
          navigator.share({ files: [f], title: name }).catch(function () {});
          return;
        }
      } catch (e) {}
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      U.toast(A.t('shranjeno'));
    }, 'image/png');
  });
  $('cPrintMine').addEventListener('click', function () {
    var z = A.zg[cur - 1];
    window.MP_PRINT('<div class="pp bw"><div class="cap"><span>' + cur + '. ' + U.esc(z.naslov[A.lang()]) + '</span><span>' + U.esc(A.t('ime')) + '</span></div><img class="full" src="' + composite().toDataURL('image/jpeg', .92) + '"></div>');
  });
  $('cPrintEmpty').addEventListener('click', function () { window.MP_PRINT_BW(cur); });

  renderPal(); setMode('fill');
  window.MP_BARVANJE = { open: open, lang: lang };
})();
