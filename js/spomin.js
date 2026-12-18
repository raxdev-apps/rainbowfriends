/* Mavrični prijatelji · igra Spomin (poišči pare) */
(function () {
  'use strict';
  var U = window.MP_UTIL, A = window.MP_APP, $ = U.$;
  var LIKI = ['rubi', 'oli', 'lulu', 'pino', 'milo', 'bruno'];
  var IME = { rubi: 'Rubi', oli: 'Oli', lulu: 'Lulu', pino: 'Pino', milo: 'Milo', bruno: 'Bruno' };
  var BARVA = { rubi: '#E53935', oli: '#F57C00', lulu: '#FBC02D', pino: '#43A047', milo: '#1E88E5', bruno: '#8D6E63' };
  var BIME = { rubi: 'Rdeča', oli: 'Oranžna', lulu: 'Rumena', pino: 'Zelena', milo: 'Modra', bruno: 'Rjava' };
  var TON = { rubi: 523, oli: 587, lulu: 659, pino: 698, milo: 784, bruno: 440 };
  var STOP = {
    lahko: { pari: 3, cols: 3, ime: 'Lahko', free: true },
    srednje: { pari: 6, cols: 4, ime: 'Srednje' },
    barvni: { pari: 6, cols: 4, ime: 'Barvni izziv', barvni: true }
  };
  var lvl = 'lahko', igralci = 1, karte = [], odprte = [], zaklep = false, poteze = 0, najdeni = 0, na = 0, tocke = [0, 0], start = 0;

  function ac() { if (!ac.c) { try { var C = window.AudioContext || window.webkitAudioContext; ac.c = C ? new C() : null; } catch (e) { ac.c = null; } } return ac.c; }
  function ton(f, d, tip, gl) {
    var c = ac(); if (!c) return;
    try {
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.type = tip || 'sine'; o.frequency.value = f; o.connect(g); g.connect(c.destination);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gl || .14, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.start(t); o.stop(t + d + .05);
    } catch (e) {}
  }
  function zvokPar(id) { var f = TON[id]; ton(f, .35, 'triangle'); setTimeout(function () { ton(f * 1.25, .35, 'triangle'); }, 110); setTimeout(function () { ton(f * 1.5, .5, 'triangle'); }, 220); }

  function premesaj(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function obraz(k) {
    if (k.tip === 'barva') {
      return '<div class="mf barva" style="--b:' + BARVA[k.id] + '"><svg viewBox="0 0 100 100" class="splash" aria-hidden="true"><path fill="' + BARVA[k.id] + '" d="M50 8c9 0 12 10 20 12s18-4 22 5-6 15-4 23 12 13 6 21-17 3-23 8-6 17-16 17-12-11-19-14-19 2-23-7 7-14 5-22-11-15-5-22 15-3 21-9 7-12 16-12z"/><circle cx="36" cy="38" r="7" fill="#fff" opacity=".45"/></svg><b>' + BIME[k.id] + '</b></div>';
    }
    return '<div class="mf lik" style="--b:' + BARVA[k.id] + '"><img src="img/liki/' + k.id + '.png" alt="" draggable="false"><b>' + IME[k.id] + '</b></div>';
  }
  function nova() {
    var S = STOP[lvl];
    var izbor = premesaj(LIKI.slice()).slice(0, S.pari);
    karte = [];
    izbor.forEach(function (id) {
      karte.push({ id: id, tip: 'lik' });
      karte.push({ id: id, tip: S.barvni ? 'barva' : 'lik' });
    });
    premesaj(karte);
    odprte = []; zaklep = false; poteze = 0; najdeni = 0; na = 0; tocke = [0, 0]; start = Date.now();
    var g = $('memGrid');
    g.style.setProperty('--cols', S.cols);
    g.style.setProperty('--rows', Math.ceil(karte.length / S.cols));
    g.className = 'memgrid n' + karte.length;
    g.innerHTML = karte.map(function (k, i) {
      return '<button type="button" class="mc" data-i="' + i + '" style="animation-delay:' + (i * 0.04) + 's" aria-label="Karta">' +
        '<span class="mi"><span class="mb"><img src="icons/icon-192.png" alt=""></span><span class="mfr">' + obraz(k) + '</span></span></button>';
    }).join('');
    $('memWin').classList.add('hidden');
    status();
  }
  function status() {
    $('memPoteze').textContent = poteze;
    $('memPari').textContent = najdeni + ' / ' + STOP[lvl].pari;
    var p2 = igralci === 2;
    $('memScore').classList.toggle('hidden', !p2);
    $('memSolo').classList.toggle('hidden', p2);
    if (p2) {
      $('memP1').textContent = tocke[0]; $('memP2').textContent = tocke[1];
      $('memS1').classList.toggle('on', na === 0); $('memS2').classList.toggle('on', na === 1);
    }
    var best = najboljse()[lvl];
    $('memBest').textContent = best ? 'Rekord: ' + best + ' potez' : '';
  }
  function najboljse() { try { return JSON.parse(localStorage.getItem('mp_spomin_best') || '{}'); } catch (e) { return {}; } }

  function klik(btn) {
    if (zaklep || btn.classList.contains('open') || btn.classList.contains('ok')) return;
    var k = karte[+btn.dataset.i];
    btn.classList.add('open'); odprte.push(btn);
    ton(880 + odprte.length * 120, .08, 'sine', .07);
    if (odprte.length < 2) return;
    poteze++;
    var a = karte[+odprte[0].dataset.i], b = k;
    if (a.id === b.id) {
      var par = odprte; odprte = [];
      najdeni++; tocke[na]++;
      setTimeout(function () {
        par.forEach(function (x) { x.classList.add('ok'); x.style.setProperty('--g', BARVA[a.id]); });
        zvokPar(a.id); oblacek(a.id, par[1]);
        status();
        if (najdeni === STOP[lvl].pari) setTimeout(zmaga, 700);
      }, 380);
    } else {
      zaklep = true;
      setTimeout(function () {
        odprte.forEach(function (x) { x.classList.add('no'); });
        ton(220, .18, 'sine', .08);
      }, 520);
      setTimeout(function () {
        odprte.forEach(function (x) { x.classList.remove('open', 'no'); });
        odprte = []; zaklep = false;
        if (igralci === 2) { na = 1 - na; }
        status();
      }, 1150);
    }
    status();
  }
  function oblacek(id, ob) {
    var g = $('memGrid'), r = ob.getBoundingClientRect(), rg = g.getBoundingClientRect();
    var el = document.createElement('div');
    el.className = 'memb'; el.style.background = BARVA[id];
    el.textContent = (STOP[lvl].barvni ? IME[id] + ' je ' + BIME[id].toLowerCase() + '!' : IME[id] + '!');
    el.style.left = (r.left - rg.left + r.width / 2) + 'px'; el.style.top = (r.top - rg.top) + 'px';
    g.appendChild(el); setTimeout(function () { el.remove(); }, 1400);
  }
  function zmaga() {
    var S = STOP[lvl], zv = poteze <= S.pari + 2 ? 3 : poteze <= S.pari * 2 ? 2 : 1;
    var b = najboljse(), rekord = !b[lvl] || poteze < b[lvl];
    if (rekord) { b[lvl] = poteze; try { localStorage.setItem('mp_spomin_best', JSON.stringify(b)); } catch (e) {} }
    $('memStars').innerHTML = [1, 2, 3].map(function (i) { return '<i class="' + (i <= zv ? 'on' : '') + '" style="animation-delay:' + (i * .18) + 's">★</i>'; }).join('');
    if (igralci === 2) {
      $('memWinT').textContent = tocke[0] === tocke[1] ? 'Neodločeno! Oba sta super!' : 'Zmagal(a) je ' + (tocke[0] > tocke[1] ? 'igralec 1' : 'igralec 2') + '!';
      $('memWinB').textContent = 'Igralec 1: ' + tocke[0] + ' · Igralec 2: ' + tocke[1];
    } else {
      $('memWinT').textContent = zv === 3 ? 'Super spomin!' : zv === 2 ? 'Odlično!' : 'Bravo, vse si našel(a)!';
      $('memWinB').textContent = 'Vse pare si našel(a) v ' + poteze + ' potezah.' + (rekord ? ' Nov rekord! 🎉' : '');
    }
    $('memNext').classList.toggle('hidden', lvl === 'barvni');
    $('memWin').classList.remove('hidden');
    [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { ton(f, .4, 'triangle'); }, i * 120); });
    if (window.MP_DOS) { window.MP_DOS.dogodek('spomin'); if (S.barvni) window.MP_DOS.dogodek('barvni'); }
  }

  $('memGrid').addEventListener('click', function (e) { var b = e.target.closest('.mc'); if (b) klik(b); });
  $('memLvl').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var l = b.dataset.l;
    if (!STOP[l].free && !A.odklenjeno()) { window.MP_OPEN_SHEET(); return; }
    lvl = l; chips(); nova();
  });
  $('memPl').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    igralci = +b.dataset.p; chips(); nova();
  });
  $('memAgain').addEventListener('click', nova);
  $('memRe').addEventListener('click', nova);
  $('memNext').addEventListener('click', function () {
    var l = lvl === 'lahko' ? 'srednje' : 'barvni';
    if (!A.odklenjeno()) { $('memWin').classList.add('hidden'); window.MP_OPEN_SHEET(); return; }
    lvl = l; chips(); nova();
  });
  function chips() {
    var ok = A.odklenjeno();
    $('memLvl').querySelectorAll('button').forEach(function (b) {
      var l = b.dataset.l; b.classList.toggle('on', l === lvl);
      b.querySelector('.lk').textContent = (!STOP[l].free && !ok) ? ' 🔒' : '';
    });
    $('memPl').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', +b.dataset.p === igralci); });
  }
  function open() { if (!STOP[lvl].free && !A.odklenjeno()) lvl = 'lahko'; chips(); nova(); }
  window.MP_SPOMIN = { open: open };
})();
