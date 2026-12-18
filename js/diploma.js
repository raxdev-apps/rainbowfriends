/* Mavrični prijatelji · diploma: živ predogled na platnu, tisk A4 (ležeče) in shranjevanje slike */
(function () {
  'use strict';
  var U = window.MP_UTIL, A = window.MP_APP, $ = U.$;
  var cv = $('dCanvas'), g = cv.getContext('2d'), S = 2;          // platno 2304 × 1728 = okvir 1152 × 864 ×2
  var qr = new Image(), bg = new Image(), vrsta = 'barve', spol = '', ready = false, odkl = false;

  // Besedila: [naslov za dečka, za deklico, nevtralno], vrstica z razlogom (% = končnica glagola)
  var V = {
    barve:    { t: ['Mali prijatelj barv', 'Mala prijateljica barv', 'Mali prijatelj barv'], r: 'ker je spozna% vseh 6 Mavričnih prijateljev in njihove barve.', ic: '🌈' },
    zgodbe:   { t: ['Mali poslušalec zgodbic', 'Mala poslušalka zgodbic', 'Mali poslušalec zgodbic'], r: 'ker je prisluhni% vsem 10 zgodbicam Mavričnih prijateljev.', ic: '📚' },
    barvanje: { t: ['Mali umetnik', 'Mala umetnica', 'Mali umetnik'], r: 'ker je z veliko domišljije pobarva% pobarvanke Mavričnih prijateljev.', ic: '🖍️' },
    pogum:    { t: ['Pogumen kot Pino', 'Pogumna kot Pino', 'Pogumen kot Pino'], r: 'ker je poskusi% znova in ni obupa%, tako kot žabec Pino.', ic: '⭐' }
  };
  var MAVRICA = ['#E53935', '#F57C00', '#F2A900', '#43A047', '#1E88E5', '#8E5BD8', '#795548'];

  function konc() { return spol === 'm' ? 'l' : spol === 'z' ? 'la' : 'l(a)'; }
  function naslov() { var x = V[vrsta].t; return spol === 'm' ? x[0] : spol === 'z' ? x[1] : x[2]; }
  function datum() { var d = new Date(); return d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear(); }
  function F(w, px, fam) { return w + ' ' + (px * S) + 'px ' + (fam || "'Fredoka'") + ', sans-serif'; }
  function fit(txt, w, px, maxW, fam) { var p = px; g.font = F(w, p, fam); while (p > 10 && g.measureText(txt).width > maxW * S) { p -= 1; g.font = F(w, p, fam); } return p; }

  function star(x, y, r, n, inner, fill) {
    g.beginPath();
    for (var i = 0; i < n * 2; i++) { var a = Math.PI / n * i - Math.PI / 2, rr = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fillStyle = fill; g.fill();
  }
  function medalja(x, y, r) {   // zlata rozeta z mavričnimi trakovi
    x *= S; y *= S; r *= S;
    var tr = [['#E53935', -0.42], ['#1E88E5', -0.14], ['#43A047', 0.14], ['#F2A900', 0.42]];
    tr.forEach(function (t) {
      g.save(); g.translate(x, y); g.rotate(t[1]);
      g.fillStyle = t[0]; g.beginPath(); g.moveTo(-r * .32, 0); g.lineTo(r * .32, 0); g.lineTo(r * .32, r * 2.05); g.lineTo(0, r * 1.75); g.lineTo(-r * .32, r * 2.05); g.closePath(); g.fill();
      g.restore();
    });
    star(x, y, r * 1.18, 16, .82, '#E9A916');
    var gr = g.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r);
    gr.addColorStop(0, '#FFF3B0'); gr.addColorStop(.6, '#FFD54A'); gr.addColorStop(1, '#E9A916');
    g.beginPath(); g.arc(x, y, r * .92, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
    g.lineWidth = 2 * S; g.strokeStyle = 'rgba(160,100,0,.55)'; g.beginPath(); g.arc(x, y, r * .74, 0, Math.PI * 2); g.stroke();
    g.font = (r * .95) + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(V[vrsta].ic, x, y + r * .06);
  }

  function draw() {
    var W = cv.width, H = cv.height, cxm = 576 * S;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#FFF8EA'; g.fillRect(0, 0, W, H);
    if (bg.complete && bg.naturalWidth) g.drawImage(bg, 0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';

    // DIPLOMA v mavričnih črkah
    var word = 'DIPLOMA'; g.font = F(700, 62);
    var sp = 6 * S, widths = word.split('').map(function (c) { return g.measureText(c).width; });
    var tot = widths.reduce(function (a, b) { return a + b; }, 0) + sp * (word.length - 1), x = cxm - tot / 2;
    g.textAlign = 'left'; g.lineJoin = 'round';
    word.split('').forEach(function (c, i) {
      var y = 268 * S + Math.sin(i / (word.length - 1) * Math.PI) * -6 * S;
      g.lineWidth = 9 * S; g.strokeStyle = '#fff'; g.strokeText(c, x, y);
      g.fillStyle = MAVRICA[i % MAVRICA.length]; g.fillText(c, x, y);
      x += widths[i] + sp;
    });
    g.textAlign = 'center';

    // trak z nazivom
    var nz = naslov(), p = fit(nz, 600, 27, 600);
    var tw = g.measureText(nz).width + 60 * S, ty = 302 * S, th = 44 * S;
    g.fillStyle = '#FFE066';
    g.beginPath(); g.moveTo(cxm - tw / 2 - 18 * S, ty); g.lineTo(cxm - tw / 2, ty + th / 2); g.lineTo(cxm - tw / 2 - 18 * S, ty + th); g.lineTo(cxm + tw / 2 + 18 * S, ty + th); g.lineTo(cxm + tw / 2, ty + th / 2); g.lineTo(cxm + tw / 2 + 18 * S, ty); g.closePath(); g.fill();
    g.fillStyle = '#2B2623'; g.font = F(600, p); g.fillText(nz, cxm, ty + th * .72);

    // ime
    g.font = F(700, 17, "'Nunito'"); g.fillStyle = '#7A6A58'; g.fillText('To diplomo prejme', cxm, 376 * S);
    var ime = ($('dName').value || '').trim() || 'Ime otroka', prazno = !($('dName').value || '').trim();
    var pi = fit(ime, 700, 56, 560);
    g.fillStyle = prazno ? 'rgba(43,38,35,.28)' : '#2B2623'; g.fillText(ime, cxm, 437 * S);
    g.strokeStyle = '#C9B48E'; g.lineWidth = 2 * S; g.beginPath(); g.moveTo(cxm - 260 * S, 452 * S); g.lineTo(cxm + 260 * S, 452 * S); g.stroke();

    // razlog
    var r = V[vrsta].r.replace(/%/g, konc());
    fit(r, 700, 18, 640, "'Nunito'"); g.fillStyle = '#5C5145'; g.fillText(r, cxm, 476 * S);

    // datum, medalja, podpis
    g.font = F(700, 15, "'Nunito'"); g.fillStyle = '#7A6A58';
    g.fillText(datum(), 340 * S, 518 * S);
    g.strokeStyle = '#C9B48E'; g.lineWidth = 1.5 * S;
    g.beginPath(); g.moveTo(262 * S, 526 * S); g.lineTo(418 * S, 526 * S); g.stroke();
    g.font = F(600, 12, "'Nunito'"); g.fillText('Datum', 340 * S, 541 * S);
    if (qr.complete && qr.naturalWidth) {   // QR: skeniraj in poslušaj zgodbice
      g.fillStyle = '#fff'; g.fillRect(170 * S, 462 * S, 66 * S, 66 * S);
      g.drawImage(qr, 172 * S, 464 * S, 62 * S, 62 * S);
      g.font = F(700, 9.5, "'Nunito'"); g.fillStyle = '#7A6A58'; g.fillText('Poslušaj zgodbice', 203 * S, 541 * S);
    }
    var od = ($('dOd').value || '').trim();
    if (od) { g.font = F(700, fit(od, 700, 16, 170, "'Fredoka'"), "'Fredoka'"); g.fillStyle = '#2B2623'; g.fillText(od, 852 * S, 518 * S); }
    g.beginPath(); g.moveTo(767 * S, 526 * S); g.lineTo(937 * S, 526 * S); g.stroke();
    g.font = F(600, 12, "'Nunito'"); g.fillStyle = '#7A6A58'; g.fillText('Podpis', 852 * S, 541 * S);
    medalja(576, 535, 31);
  }

  function slika(cb) { cv.toBlob(function (b) { cb(b); }, 'image/png'); }
  function zakleni() { if (!A.odklenjeno()) { window.MP_OPEN_SHEET(); return true; } return false; }
  $('btnDiploma').addEventListener('click', function () {
    if (zakleni()) return;
    draw();
    window.MP_PRINT('<div class="pp dip"><img src="' + cv.toDataURL('image/jpeg', .93) + '"></div>');
    if (window.MP_DOS) window.MP_DOS.dogodek('diploma');
  });
  $('btnDipSave').addEventListener('click', function () {
    if (zakleni()) return;
    draw();
    slika(function (b) {
      if (!b) return;
      if (window.MP_DOS) window.MP_DOS.dogodek('diploma');
      var ime = ($('dName').value || '').trim().replace(/[^\wčšžćđČŠŽĆĐ -]/g, '').replace(/\s+/g, '-') || 'otrok';
      var name = 'diploma-' + ime + '.png';
      try {
        var f = new File([b], name, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] }) && /iphone|ipad|android/i.test(navigator.userAgent)) { navigator.share({ files: [f], title: name }).catch(function () {}); return; }
      } catch (e) {}
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      U.toast(A.t('shranjeno'));
    });
  });
  function chips(id, attr, set) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $(id).querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      set(b.getAttribute(attr)); shrani(); draw();
    });
  }
  chips('dVrsta', 'data-v', function (v) { vrsta = v; });
  chips('dSpol', 'data-s', function (v) { spol = v; });
  ['dName', 'dOd'].forEach(function (id) { $(id).addEventListener('input', function () { shrani(); draw(); }); });

  function shrani() { try { localStorage.setItem('mp_diploma', JSON.stringify({ i: $('dName').value, o: $('dOd').value, v: vrsta, s: spol })); } catch (e) {} }
  try {
    var st = JSON.parse(localStorage.getItem('mp_diploma') || 'null');
    if (st) {
      $('dName').value = st.i || ''; $('dOd').value = st.o || '';
      if (V[st.v]) vrsta = st.v; spol = st.s || '';
      $('dVrsta').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.v === vrsta); });
      $('dSpol').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.s === spol); });
    }
  } catch (e) {}

  function refresh(ok) {
    odkl = ok;
    $('btnDiploma').innerHTML = (ok ? '🖨️' : '🔒') + ' <span>Natisni diplomo</span>';
    $('btnDipSave').innerHTML = (ok ? '💾' : '🔒') + ' <span>Shrani sliko</span>';
    if (ready) draw();
  }
  bg.onload = function () {
    ready = true;
    var f = document.fonts;
    if (f && f.load) Promise.all([f.load("700 40px 'Fredoka'"), f.load("600 40px 'Fredoka'"), f.load("700 20px 'Nunito'"), f.load("600 20px 'Nunito'")]).then(draw, draw);
    else draw();
  };
  qr.onload = function () { if (ready) draw(); };
  qr.src = 'img/qr/qr_predstran.png';
  bg.src = 'img/diploma.jpg';
  window.MP_DIPLOMA = { refresh: refresh, draw: draw };
  refresh(A.odklenjeno());
})();
