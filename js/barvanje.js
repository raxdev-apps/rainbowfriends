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
    cur = n; undo = []; mask = null; z = 1; tx = 0; ty = 0; apply();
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
    $('cCard').href = '#kartica-p' + cur;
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
  // Majhni beli otočki, ki jih z vseh strani obdaja pobarvano območje (dlaka, črtice, dvojne črte),
  // se pobarvajo zraven, da otroku ne ostanejo bele pike. Otočki s temnimi deli (oči, zenice) ostanejo.
  var OTOK = 2600;
  function otocki(list, seen) {
    var x0 = W, y0 = H, x1 = 0, y1 = 0, i, p, px, py;
    for (i = 0; i < list.length; i++) { p = list[i]; px = p % W; py = (p - px) / W; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    if (x1 - x0 < 4 || y1 - y0 < 4) return list;
    var mark = new Uint8Array(W * H), stack = [], q, qx, k, nb;
    function grow(st) {   // vrne seznam točk komponente ~seen znotraj okvirja; -1 na koncu, če se dotika roba
      var comp = [], edge = false, dark = false; stack.length = 0; stack.push(st); mark[st] = 1;
      while (stack.length) {
        q = stack.pop(); comp.push(q); qx = q % W; var qy = (q - qx) / W;
        if (mask[q] && !seen[q]) dark = true;
        if (qx <= x0 || qx >= x1 || qy <= y0 || qy >= y1) edge = true;
        nb = [qx > x0 ? q - 1 : -1, qx < x1 ? q + 1 : -1, qy > y0 ? q - W : -1, qy < y1 ? q + W : -1];
        for (k = 0; k < 4; k++) { var v = nb[k]; if (v >= 0 && !mark[v] && !seen[v]) { mark[v] = 1; stack.push(v); } }
        if (comp.length > OTOK && edge) break;
      }
      return { pts: comp, ok: !edge && !dark && comp.length <= OTOK };
    }
    var add = [];
    for (py = y0; py <= y1; py++) for (px = x0; px <= x1; px++) {
      p = py * W + px; if (seen[p] || mark[p]) continue;
      var c = grow(p);
      if (c.ok) for (i = 0; i < c.pts.length; i++) add.push(c.pts[i]);
    }
    return add.length ? list.concat(add) : list;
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
    list = otocki(list, seen);
    var img = cx.getImageData(0, 0, W, H), px32 = new Uint32Array(img.data.buffer);
    var rgb = hexRGB(color), val = (255 << 24) | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0];
    var idx = new Uint32Array(list.length), prev = new Uint32Array(list.length), changed = 0;
    for (var s = 0; s < list.length; s++) { var a = list[s]; if (px32[a] !== val) { idx[changed] = a; prev[changed] = px32[a]; changed++; px32[a] = val; } }
    if (!changed) return;
    cx.putImageData(img, 0, 0);
    push({ t: 'f', idx: idx.subarray(0, changed), prev: prev.subarray(0, changed) });
    scheduleSave();
    if (window.MP_DOS) window.MP_DOS.dogodek('barval', cur);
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

  /* --- povečava (zoom) in premik --- */
  var wrap = $('cWrap'), stage = $('cStage'), z = 1, tx = 0, ty = 0, ZMAX = 5;
  function apply(anim) {
    var w = wrap.clientWidth, h = wrap.clientHeight;
    z = Math.min(ZMAX, Math.max(1, z));
    tx = Math.min(0, Math.max(w - w * z, tx)); ty = Math.min(0, Math.max(h - h * z, ty));
    stage.style.transition = anim ? 'transform .2s ease' : 'none';
    stage.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')';
    $('zOut').disabled = z <= 1.001; $('zIn').disabled = z >= ZMAX - .001; $('zFit').classList.toggle('hidden', z <= 1.001);
    $('zPct').textContent = Math.round(z * 100) + ' %';
  }
  function zoomAt(nz, cxp, cyp, anim) {   // cxp, cyp: točka v koordinatah okvirja, ki ostane na mestu
    nz = Math.min(ZMAX, Math.max(1, nz));
    tx = cxp - (cxp - tx) * nz / z; ty = cyp - (cyp - ty) * nz / z; z = nz; apply(anim);
  }
  function resetZoom() { z = 1; tx = 0; ty = 0; apply(true); }
  $('zIn').addEventListener('click', function () { zoomAt(z * 1.6, wrap.clientWidth / 2, wrap.clientHeight / 2, true); });
  $('zOut').addEventListener('click', function () { zoomAt(z / 1.6, wrap.clientWidth / 2, wrap.clientHeight / 2, true); });
  $('zFit').addEventListener('click', resetZoom);
  wrap.addEventListener('wheel', function (e) {   // pinch na sledilni ploščici ali Ctrl + kolešček
    if (!e.ctrlKey) return;
    e.preventDefault();
    var r = wrap.getBoundingClientRect();
    zoomAt(z * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  window.addEventListener('resize', function () { apply(); });

  /* --- dotik / miška --- */
  var drawing = false, lx0 = 0, ly0 = 0, ptrs = {}, nPtr = 0, gest = null, tap = null;
  function pt(e) { var r = col.getBoundingClientRect(); return { x: Math.floor((e.clientX - r.left) / r.width * W), y: Math.floor((e.clientY - r.top) / r.height * H) }; }
  function two() { var a = []; for (var k in ptrs) a.push(ptrs[k]); return a; }
  function gestStart() {
    var a = two(), r = wrap.getBoundingClientRect();
    gest = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, mx: (a[0].x + a[1].x) / 2 - r.left, my: (a[0].y + a[1].y) / 2 - r.top, z: z, tx: tx, ty: ty };
  }
  col.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; nPtr++;
    try { col.setPointerCapture(e.pointerId); } catch (er) {}
    if (nPtr === 2) {           // dva prsta: povečava; prekliči začeto potezo
      if (drawing) { drawing = false; var u = undo.pop(); if (u && u.img) cx.putImageData(u.img, 0, 0); }
      tap = null; gestStart(); return;
    }
    if (nPtr > 2) return;
    var p = pt(e);
    if (p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return;
    if (mode === 'fill') { tap = { x: e.clientX, y: e.clientY, p: p, tx: tx, ty: ty, pan: false }; return; }
    push({ t: 'b', img: cx.getImageData(0, 0, W, H) });
    drawing = true; lx0 = p.x; ly0 = p.y;
    cx.fillStyle = color; cx.beginPath(); cx.arc(p.x, p.y, size / 2, 0, Math.PI * 2); cx.fill();
  });
  col.addEventListener('pointermove', function (e) {
    if (!ptrs[e.pointerId]) return;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (gest && nPtr >= 2) {
      var a = two(), r = wrap.getBoundingClientRect();
      var d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), mx = (a[0].x + a[1].x) / 2 - r.left, my = (a[0].y + a[1].y) / 2 - r.top;
      var nz = Math.min(ZMAX, Math.max(1, gest.z * d / gest.d));
      tx = mx - (gest.mx - gest.tx) * nz / gest.z; ty = my - (gest.my - gest.ty) * nz / gest.z; z = nz; apply();
      return;
    }
    if (tap) {                  // kanta: premik z enim prstom pri povečavi = premik slike
      var dx = e.clientX - tap.x, dy = e.clientY - tap.y;
      if (!tap.pan && Math.hypot(dx, dy) > 10 && z > 1.001) tap.pan = true;
      if (tap.pan) { tx = tap.tx + dx; ty = tap.ty + dy; apply(); }
      return;
    }
    if (!drawing) return;
    var p = pt(e);
    cx.strokeStyle = color; cx.lineWidth = size; cx.lineCap = 'round'; cx.lineJoin = 'round';
    cx.beginPath(); cx.moveTo(lx0, ly0); cx.lineTo(p.x, p.y); cx.stroke();
    lx0 = p.x; ly0 = p.y;
  });
  function end(e) {
    if (!ptrs[e.pointerId]) return;
    delete ptrs[e.pointerId]; nPtr = Math.max(0, nPtr - 1);
    if (gest) { if (nPtr < 2) gest = null; tap = null; return; }
    if (tap && e.type === 'pointerup' && !tap.pan) fill(tap.p.x, tap.p.y);
    tap = null;
    if (drawing) { drawing = false; scheduleSave(); if (window.MP_DOS) window.MP_DOS.dogodek('barval', cur); }
  }
  col.addEventListener('pointerup', end); col.addEventListener('pointercancel', end);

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
