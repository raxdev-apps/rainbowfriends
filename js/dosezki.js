/* Mavrični prijatelji · nalepke dosežkov (album, praznovanje ob novi nalepki) */
(function () {
  'use strict';
  var U = window.MP_UTIL, A = window.MP_APP, $ = U.$;
  var KEY = 'mp_dosezki';
  var LIKI = ['rubi', 'oli', 'lulu', 'pino', 'milo', 'bruno'];
  var IME = { rubi: 'Rubi', oli: 'Oli', lulu: 'Lulu', pino: 'Pino', milo: 'Milo', bruno: 'Bruno' };
  var AKU = { rubi: 'Rubi', oli: 'Olija', lulu: 'Lulu', pino: 'Pina', milo: 'Mila', bruno: 'Bruna' };
  var BARVA = { rubi: '#E53935', oli: '#F57C00', lulu: '#FBC02D', pino: '#43A047', milo: '#1E88E5', bruno: '#795548' };

  // id, naslov, kako jo dobiš, ikona (ali lik), barvi ozadja
  var N = [
    { id: 'zg1', t: 'Prva zgodbica', h: 'Poslušaj eno zgodbico do konca.', ic: '🎧', c: ['#FFE066', '#FFB703'] },
    { id: 'zg5', t: 'Pet zgodbic', h: 'Poslušaj 5 različnih zgodbic.', ic: '📖', c: ['#B2F2BB', '#40C057'] },
    { id: 'zg10', t: 'Vse zgodbice', h: 'Poslušaj vseh 10 zgodbic.', ic: '🏆', c: ['#FFD8A8', '#F76707'] },
    { id: 'p1', t: 'Mali slikar', h: 'Pobarvaj svojo prvo pobarvanko.', ic: '🖍️', c: ['#FFC9C9', '#FA5252'] },
    { id: 'p3', t: 'Tri umetnine', h: 'Pobarvaj 3 različne pobarvanke.', ic: '🎨', c: ['#D0BFFF', '#7950F2'] },
    { id: 'igra', t: 'Do cilja', h: 'Pridi do cilja v igri Mavrični travnik.', ic: '🎲', c: ['#A5D8FF', '#1C7ED6'] },
    { id: 'spomin', t: 'Dober spomin', h: 'Najdi vse pare v igri Spomin.', ic: '🧠', c: ['#FCC2D7', '#E64980'] },
    { id: 'barvni', t: 'Barvni mojster', h: 'Reši barvni izziv v igri Spomin.', ic: '🌈', c: ['#C3FAE8', '#12B886'] },
    { id: 'kartica', t: 'Za babico', h: 'Naredi kartico za nekoga, ki ga imaš rad.', ic: '💌', c: ['#FFDEEB', '#F06595'] },
    { id: 'diploma', t: 'Diploma', h: 'Natisni ali shrani svojo diplomo.', ic: '🏅', c: ['#FFF3BF', '#FAB005'] }
  ];
  LIKI.forEach(function (id) {
    N.push({ id: 'lik-' + id, lik: id, t: IME[id], h: 'Spoznaj ' + AKU[id] + ' v zgodbici.', c: [BARVA[id] + '33', BARVA[id]] });
  });
  // vrstni red v albumu: najprej prijatelji
  N = N.slice(10).concat(N.slice(0, 10));

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); s.u = s.u || {}; s.p = s.p || {}; return s; } catch (e) { return { u: {}, p: {} }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function heard() { try { return JSON.parse(localStorage.getItem('mp_poslusano') || '{}'); } catch (e) { return {}; } }
  function def(id) { for (var i = 0; i < N.length; i++) if (N[i].id === id) return N[i]; return null; }
  function stevec() { var s = load(); return { imam: Object.keys(s.u).filter(def).length, vse: N.length }; }

  var vrsta = [], pokazujem = false;
  function odkleni(id) {
    var s = load(); if (s.u[id] || !def(id)) return false;
    s.u[id] = Date.now(); save(s);
    vrsta.push(id); if (!pokazujem) { pokazujem = true; setTimeout(naslednja, 60); }
    osvezi();
    return true;
  }
  // preveri vse pogoje (ob zagonu in po vsakem dogodku)
  function preveri() {
    var h = heard(), st = Object.keys(h).length, s = load();
    if (st >= 1) odkleni('zg1');
    if (st >= 5) odkleni('zg5');
    if (st >= 10) odkleni('zg10');
    Object.keys(h).forEach(function (n) {
      var z = A.zg[+n - 1]; if (z) z.liki.forEach(function (l) { odkleni('lik-' + l); });
    });
    var pob = Object.keys(s.p).filter(function (k) { return s.p[k] >= 4; }).length;
    if (pob >= 1) odkleni('p1');
    if (pob >= 3) odkleni('p3');
    try { if (+localStorage.getItem('mp_travnik_zmage') > 0) odkleni('igra'); } catch (e) {}
  }
  function dogodek(tip, n) {
    if (tip === 'barval') { var s = load(); s.p[n] = (s.p[n] || 0) + 1; save(s); }
    if (tip === 'spomin') odkleni('spomin');
    if (tip === 'barvni') odkleni('barvni');
    if (tip === 'kartica') odkleni('kartica');
    if (tip === 'diploma') odkleni('diploma');
    preveri();
  }

  /* --- videz nalepke --- */
  function nalepka(d, imam, velika) {
    var rot = ((d.id.charCodeAt(0) * 7 + d.id.length * 13) % 11) - 5;
    var bg = 'radial-gradient(circle at 30% 25%,#fff 0%,' + d.c[0] + ' 45%,' + d.c[1] + ' 100%)';
    var notr = d.lik ? '<img src="img/liki/' + d.lik + '.png" alt="">' : '<span class="ni">' + d.ic + '</span>';
    return '<div class="nal' + (imam ? '' : ' zak') + (velika ? ' big' : '') + '" style="--r:' + rot + 'deg">' +
      '<div class="nk" style="background:' + bg + '">' + notr + '<i class="gl"></i></div>' +
      (velika ? '' : '<b>' + U.esc(imam ? d.t : '?') + '</b>') + '</div>';
  }

  /* --- praznovanje --- */
  function zvok() {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var c = new C(), t0 = c.currentTime;
      [523, 659, 784, 1047, 1319].forEach(function (f, i) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(c.destination);
        var t = t0 + i * .09; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .5);
        o.start(t); o.stop(t + .55);
      });
      setTimeout(function () { try { c.close(); } catch (e) {} }, 1500);
    } catch (e) {}
  }
  function konfeti(cv) {
    var g = cv.getContext('2d'), W = cv.width = cv.clientWidth * 2, H = cv.height = cv.clientHeight * 2, P = [], t = 0;
    var B = ['#E53935', '#F57C00', '#FBC02D', '#43A047', '#1E88E5', '#B197FC', '#F783AC'];
    for (var i = 0; i < 140; i++) P.push({ x: W / 2, y: H * .42, vx: (Math.random() - .5) * 26, vy: -Math.random() * 26 - 6, s: 8 + Math.random() * 12, c: B[i % B.length], r: Math.random() * 6, vr: (Math.random() - .5) * .4, k: Math.random() < .3 });
    (function f() {
      t++; g.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.vy += .7; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
        if (p.k) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 6.3); g.fill(); } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        g.restore();
      });
      if (t < 160 && !cv.hidden) requestAnimationFrame(f);
    })();
  }
  function naslednja() {
    var ids = vrsta.splice(0, vrsta.length);
    if (!ids.length) { pokazujem = false; return; }
    pokazujem = true;
    var el = $('dosPop'), d = def(ids[0]);
    $('dosNal').className = 'dosnal' + (ids.length > 1 ? ' vec' : '');
    $('dosNal').innerHTML = ids.map(function (id, i) { return '<span style="animation-delay:' + (i * .12) + 's">' + nalepka(def(id), true, true) + '</span>'; }).join('');
    if (ids.length > 1) {
      var liki = ids.filter(function (id) { return def(id).lik; });
      var n = ids.length; $('dosNaslov').textContent = n + (n === 2 ? ' novi nalepki!' : n < 5 ? ' nove nalepke!' : ' novih nalepk!');
      $('dosBes').textContent = liki.length ? 'Spoznal(a) si ' + liki.map(function (id) { return AKU[def(id).lik]; }).join(', ').replace(/, ([^,]*)$/, ' in $1') + '.' : 'Bravo, kar nekaj novih nalepk naenkrat!';
    } else {
      $('dosNaslov').textContent = d.lik ? 'Spoznal(a) si ' + AKU[d.lik] + '!' : d.t + '!';
      $('dosBes').textContent = d.lik ? 'Nova prijateljska nalepka v tvojem albumu.' : d.h.replace(/\.$/, '') + ' – uspelo ti je!';
    }
    var s = stevec(); $('dosSt').textContent = s.imam + ' / ' + s.vse + ' nalepk';
    el.classList.remove('hidden'); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    zvok(); konfeti($('dosConf'));
  }
  function zapri() { $('dosPop').classList.add('hidden'); setTimeout(naslednja, 250); }
  $('dosOk').addEventListener('click', zapri);
  $('dosAlbum').addEventListener('click', function () { vrsta = []; zapri(); location.hash = 'nalepke'; });

  /* --- album --- */
  function album() {
    var s = load(), st = stevec();
    $('nalGrid').innerHTML = N.map(function (d) {
      var imam = !!s.u[d.id];
      return '<button type="button" class="nalb" data-id="' + d.id + '">' + nalepka(d, imam) + '</button>';
    }).join('');
    $('nalSt').textContent = st.imam + ' / ' + st.vse;
    $('nalBar').style.width = Math.round(st.imam / st.vse * 100) + '%';
    $('nalGrid').querySelectorAll('.nalb').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = def(b.dataset.id), imam = !!load().u[d.id];
        $('nalInfo').innerHTML = '<b>' + U.esc(imam ? d.t : 'Skrita nalepka') + '</b><span>' + U.esc(imam ? '✓ ' + d.h : 'Kako jo dobiš: ' + d.h) + '</span>';
        $('nalInfo').classList.remove('hidden');
        b.querySelector('.nal').classList.remove('wig'); void b.offsetWidth; b.querySelector('.nal').classList.add('wig');
      });
    });
  }
  function osvezi() {
    var st = stevec();
    var el = $('nalTileSt'); if (el) el.textContent = st.imam + ' / ' + st.vse + ' nalepk';
    if (!$('vStickers').classList.contains('hidden')) album();
  }
  window.MP_DOS = { dogodek: dogodek, preveri: preveri, album: album, osvezi: osvezi, stevec: stevec };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) preveri(); });
  setTimeout(function () { preveri(); osvezi(); }, 400);
})();
