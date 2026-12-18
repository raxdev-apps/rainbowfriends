/* Mavrični prijatelji · kartica za babico (razglednica s pobarvanko ali naslovnico) */
(function () {
  'use strict';
  var U = window.MP_UTIL, A = window.MP_APP, $ = U.$;
  var cv = $('kCanvas'), g = cv.getContext('2d'), W = 1600, H = 1100;
  var KOMU = {
    babica: ['Za babico', 'Draga babica'], dedek: ['Za dedka', 'Dragi dedek'], mami: ['Za mamico', 'Draga mami'],
    oci: ['Za očija', 'Dragi oči'], teta: ['Za teto', 'Draga teta'], stric: ['Za strica', 'Dragi stric'], prijatelj: ['Za prijatelja', 'Dragi prijatelj']
  };
  var SPOR = ['Rad(a) te imam! ❤️', 'Pogrešam te. Pridi kmalu na obisk!', 'Hvala, ker si najboljši(a)!', 'To sem pobarval(a) samo zate!', 'Pošiljam ti velik mavrični objem!'];
  var st = { komu: 'babica', sl: '', sp: 0, lastno: '', od: '' };
  var slike = [], sel = null, img = new Image(), paper = null;

  function load() { try { var s = JSON.parse(localStorage.getItem('mp_kartica') || 'null'); if (s) st = Object.assign(st, s); } catch (e) {} if (!st.od) { try { st.od = (JSON.parse(localStorage.getItem('mp_diploma') || '{}').i || ''); } catch (e) {} } }
  function save() { try { localStorage.setItem('mp_kartica', JSON.stringify(st)); } catch (e) {} }
  function spol() { try { return JSON.parse(localStorage.getItem('mp_diploma') || '{}').s || ''; } catch (e) { return ''; } }
  function oblika(t) { var s = spol(); return t.replace(/ši\(a\)/g, s === 'z' ? 'ša' : s === 'm' ? 'ši' : 'ši(a)').replace(/\(a\)/g, s === 'z' ? 'a' : s === 'm' ? '' : '(a)'); }

  /* --- slike: pobarvane strani iz shrambe + naslovnice --- */
  function idb() { return new Promise(function (res) { try { var r = indexedDB.open('mp-barvanje', 1); r.onupgradeneeded = function () { r.result.createObjectStore('slike'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; } catch (e) { res(null); } }); }
  function blob(d, k) { return new Promise(function (res) { if (!d) return res(null); try { var q = d.transaction('slike').objectStore('slike').get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; } catch (e) { res(null); } }); }
  function slikaIz(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
  function sestavi(n, b) {   // pobarvana stran = barve × črte
    var u = URL.createObjectURL(b);
    return Promise.all([slikaIz(u), slikaIz(A.img(n, 'pobarvanke'))]).then(function (r) {
      URL.revokeObjectURL(u); if (!r[0] || !r[1]) return null;
      var c = document.createElement('canvas'); c.width = 900; c.height = 1200;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 1200);
      x.drawImage(r[0], 0, 0, 900, 1200); x.globalCompositeOperation = 'multiply'; x.drawImage(r[1], 0, 0, 900, 1200);
      return c.toDataURL('image/jpeg', .9);
    });
  }
  function nalozi(pref) {
    slike = [];
    return idb().then(function (d) {
      var pob = A.config.pobarvanke.filter(function (n) { return A.prosto('p', n); });
      return Promise.all(pob.map(function (n) { return blob(d, 'p' + n).then(function (b) { return b ? sestavi(n, b).then(function (u) { if (u) slike.push({ k: 'p' + n, src: u, t: 'Moja pobarvanka ' + n }); }) : null; }); }));
    }).then(function () {
      slike.sort(function (a, b) { return +a.k.slice(1) - +b.k.slice(1); });
      A.zg.forEach(function (z) { if (A.prosto('z', z.st)) slike.push({ k: 'z' + z.st, src: A.img(z.st, 'naslovnice'), t: z.naslov.sl }); });
      slike.push({ k: 'liki', src: 'img/liki.jpg', t: 'Vsi prijatelji' });
      var want = pref || st.sl;
      sel = slike.filter(function (s) { return s.k === want; })[0] || slike[0];
      st.sl = sel.k;
      $('kSlike').innerHTML = slike.map(function (s) {
        return '<button type="button" data-k="' + s.k + '" class="' + (s.k === sel.k ? 'on' : '') + '" title="' + U.esc(s.t) + '"><img src="' + s.src + '" alt=""></button>';
      }).join('');
      $('kNoPob').classList.toggle('hidden', slike.some(function (s) { return s.k[0] === 'p'; }));
      img = new Image(); img.onload = draw; img.src = sel.src;
    });
  }

  /* --- risanje razglednice --- */
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function vrstice(t, x, y, mw, lh) {
    var w = t.split(' '), l = '', out = [];
    w.forEach(function (s) { var p = l ? l + ' ' + s : s; if (g.measureText(p).width > mw && l) { out.push(l); l = s; } else l = p; });
    if (l) out.push(l);
    out.slice(0, 4).forEach(function (s, i) { g.fillText(s, x, y + i * lh); });
    return out.length;
  }
  function znamka(x, y) {
    g.save(); g.translate(x, y); g.rotate(.06);
    g.fillStyle = '#fff'; g.shadowColor = 'rgba(80,50,10,.25)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
    g.fillRect(-82, -100, 164, 200); g.shadowColor = 'transparent';
    g.fillStyle = '#FFF8EA';   // nazobčan rob
    for (var i = -82; i <= 82; i += 16) { g.beginPath(); g.arc(i, -100, 6, 0, 6.3); g.arc(i, 100, 6, 0, 6.3); g.fill(); }
    for (var j = -100; j <= 100; j += 16) { g.beginPath(); g.arc(-82, j, 6, 0, 6.3); g.arc(82, j, 6, 0, 6.3); g.fill(); }
    var gr = g.createLinearGradient(0, -86, 0, 86); gr.addColorStop(0, '#BDE3FF'); gr.addColorStop(1, '#D3F9D8');
    g.fillStyle = gr; g.fillRect(-68, -86, 136, 172);
    ['#E53935', '#F57C00', '#FBC02D', '#43A047', '#1E88E5'].forEach(function (c, i) { g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); g.arc(0, 30, 70 - i * 7, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); });
    if (paper) g.drawImage(paper, -44, -6, 88, 88);
    g.fillStyle = '#2B2623'; g.font = "700 15px 'Fredoka',sans-serif"; g.textAlign = 'center'; g.fillText('MAVRIČNA POŠTA', 0, -62);
    g.restore();
    // poštni žig
    g.save(); g.translate(x - 200, y - 30); g.rotate(-.25); g.strokeStyle = 'rgba(30,136,229,.55)'; g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, 54, 0, 6.3); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 6.3); g.stroke();
    g.fillStyle = 'rgba(30,136,229,.6)'; g.font = "700 13px 'Nunito',sans-serif"; g.textAlign = 'center';
    g.fillText('MAVRIČNI', 0, -6); g.fillText('TRAVNIK', 0, 10);
    for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(60, -18 + k * 12); g.bezierCurveTo(90, -28 + k * 12, 110, -8 + k * 12, 150, -18 + k * 12); g.stroke(); }
    g.restore();
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#FFF8EA'; g.fillRect(0, 0, W, H);
    // mavrični rob
    var B = ['#E53935', '#F57C00', '#FBC02D', '#43A047', '#1E88E5', '#795548'];
    B.forEach(function (c, i) { g.fillStyle = c; g.fillRect(i * W / 6, 0, W / 6 + 1, 16); g.fillRect(W - (i + 1) * W / 6, H - 16, W / 6 + 1, 16); });
    // pikice papirja
    g.fillStyle = 'rgba(180,120,40,.07)';
    for (var y = 40; y < H - 30; y += 34) for (var x = 30 + (y / 34 % 2) * 17; x < W; x += 34) { g.beginPath(); g.arc(x, y, 2.2, 0, 6.3); g.fill(); }
    // polaroid s sliko
    if (img.complete && img.naturalWidth) {
      var iw = 560, ih = Math.min(700, iw * img.naturalHeight / img.naturalWidth);
      if (ih < 420) { ih = 420; }
      g.save(); g.translate(110 + iw / 2, 100 + (ih + 130) / 2); g.rotate(-.045);
      g.shadowColor = 'rgba(80,50,10,.3)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
      g.fillStyle = '#fff'; g.fillRect(-iw / 2 - 26, -(ih + 130) / 2, iw + 52, ih + 130);
      g.shadowColor = 'transparent';
      var sr = img.naturalWidth / img.naturalHeight, dr = iw / ih, sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (sr > dr) { sw = sh * dr; sx = (img.naturalWidth - sw) / 2; } else { sh = sw / dr; sy = (img.naturalHeight - sh) / 2; }
      g.drawImage(img, sx, sy, sw, sh, -iw / 2, -(ih + 130) / 2 + 26, iw, ih);
      g.fillStyle = '#5C5145'; g.font = "700 34px 'Fredoka',sans-serif"; g.textAlign = 'center';
      g.fillText(sel && sel.k[0] === 'p' ? 'Moja umetnina 🖍️' : 'Mavrični prijatelji 🌈', 0, (ih + 130) / 2 - 36);
      // trak lepilnega traku
      g.fillStyle = 'rgba(255,224,102,.75)'; g.save(); g.translate(0, -(ih + 130) / 2); g.rotate(.08); g.fillRect(-80, -22, 160, 44); g.restore();
      g.restore();
    }
    // desna stran: besedilo
    var x0 = 800;
    g.strokeStyle = 'rgba(140,100,40,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 - 30, 200); g.lineTo(x0 - 30, H - 120); g.stroke();
    znamka(W - 150, 175);
    g.textAlign = 'left'; g.fillStyle = '#E8590C'; g.font = "700 30px 'Nunito',sans-serif";
    g.fillText(KOMU[st.komu][0].toUpperCase(), x0, 150);
    g.fillStyle = '#2B2623'; g.font = "700 74px 'Fredoka',sans-serif";
    g.fillText(KOMU[st.komu][1] + ',', x0, 300);
    var sp = (st.lastno || '').trim() || oblika(SPOR[st.sp] || SPOR[0]);
    g.font = "600 52px 'Fredoka',sans-serif"; g.fillStyle = '#3A2E25';
    var n = vrstice(sp, x0, 400, 700, 70);
    // črte kot na razglednici
    g.strokeStyle = 'rgba(140,100,40,.22)'; g.lineWidth = 2;
    for (var l = 0; l < 4; l++) { g.beginPath(); g.moveTo(x0, 418 + l * 70); g.lineTo(x0 + 700, 418 + l * 70); g.stroke(); }
    var od = (st.od || '').trim();
    var yo = Math.max(720, 400 + n * 70 + 90);
    g.fillStyle = '#5C5145'; g.font = "700 40px 'Nunito',sans-serif"; g.fillText('Velik objem,', x0, yo);
    g.fillStyle = '#E53935'; g.font = "700 64px 'Fredoka',sans-serif"; g.fillText((od || 'tvoj mali prijatelj') + ' ❤️', x0, yo + 78);
    // liki spodaj desno
    if (paper && paper.width) g.drawImage(paper, W - 250, H - 260, 210, 210);
    g.fillStyle = '#9A8B78'; g.font = "700 22px 'Nunito',sans-serif"; g.textAlign = 'left';
    g.fillText('Mavrični prijatelji · raxdev-apps.github.io/rainbowfriends', 110, H - 46);
  }

  /* --- obrazec --- */
  function ui() {
    $('kKomu').innerHTML = Object.keys(KOMU).map(function (k) { return '<button type="button" data-k="' + k + '" class="' + (k === st.komu ? 'on' : '') + '">' + KOMU[k][0].replace('Za ', '') + '</button>'; }).join('');
    $('kSpor').innerHTML = SPOR.map(function (s, i) { return '<button type="button" data-i="' + i + '" class="' + (!st.lastno && i === st.sp ? 'on' : '') + '">' + U.esc(oblika(s)) + '</button>'; }).join('');
    $('kLastno').value = st.lastno || ''; $('kOd').value = st.od || '';
  }
  $('kKomu').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.komu = b.dataset.k; save(); ui(); draw(); });
  $('kSpor').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.sp = +b.dataset.i; st.lastno = ''; save(); ui(); draw(); });
  $('kLastno').addEventListener('input', function () { st.lastno = this.value; save(); $('kSpor').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', !st.lastno && +b.dataset.i === st.sp); }); draw(); });
  $('kOd').addEventListener('input', function () { st.od = this.value; save(); draw(); });
  $('kSlike').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    sel = slike.filter(function (s) { return s.k === b.dataset.k; })[0]; st.sl = sel.k; save();
    $('kSlike').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
    img = new Image(); img.onload = draw; img.src = sel.src;
  });
  function ime() { return 'kartica-' + (st.komu) + '.png'; }
  function vBlob(cb) { draw(); cv.toBlob(cb, 'image/png'); }
  function prenesi(b) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ime();
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    U.toast(A.t('shranjeno'));
  }
  $('kSend').addEventListener('click', function () {
    vBlob(function (b) {
      if (!b) return;
      if (window.MP_DOS) window.MP_DOS.dogodek('kartica');
      try {
        var f = new File([b], ime(), { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: KOMU[st.komu][0], text: KOMU[st.komu][1] + ' ❤️' }).catch(function () {}); return; }
      } catch (e) {}
      prenesi(b);
      U.toast('Kartica je shranjena – pošlji jo po Viberju ali WhatsAppu.');
    });
  });
  $('kSave').addEventListener('click', function () { vBlob(function (b) { if (b) { prenesi(b); if (window.MP_DOS) window.MP_DOS.dogodek('kartica'); } }); });
  $('kPrint').addEventListener('click', function () {
    draw(); if (window.MP_DOS) window.MP_DOS.dogodek('kartica');
    window.MP_PRINT('<div class="pp dip"><img src="' + cv.toDataURL('image/jpeg', .93) + '"></div>');
  });

  function open(pref) {
    load(); ui();
    var f = document.fonts, p = [];
    if (f && f.load) p = [f.load("700 40px 'Fredoka'"), f.load("600 40px 'Fredoka'"), f.load("700 20px 'Nunito'")];
    if (!paper) { paper = new Image(); paper.onload = draw; paper.src = 'img/liki/lulu.png'; }
    Promise.all(p).catch(function () {}).then(function () { return nalozi(pref); });
  }
  window.MP_KARTICA = { open: open };
})();
