/* Mavrični prijatelji · predstran z wow učinki + deljenje */
(function () {
  'use strict';
  var U = window.MP_UTIL, A = window.MP_APP, C = A.config, $ = U.$;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = false, raf = 0;
  var LASTNOSTI = { rubi: 'pogumna', oli: 'radoveden', lulu: 'nasmejana', pino: 'igriv', milo: 'miren poslušalec', bruno: 'topel in potrpežljiv' };

  /* ---------- prijatelji v heroju ---------- */
  var tones = { rubi: 784, oli: 698, lulu: 659, pino: 587, milo: 523, bruno: 440 };
  var actx = null;
  function tone(f) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * 1.5, t0 + .12);
      g.gain.setValueAtTime(.001, t0); g.gain.exponentialRampToValueAtTime(.14, t0 + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + .35);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + .4);
    } catch (e) {}
  }
  $('iFriends').innerHTML = Object.keys(A.liki).map(function (id, i) {
    var L = A.liki[id];
    return '<button type="button" data-id="' + id + '" style="animation-delay:' + (1.6 + i * .12) + 's,' + (i * .4) + 's;box-shadow:0 8px 18px rgba(43,38,35,.16),0 0 0 4px ' + L.barva + '33" aria-label="' + L.ime + '">' +
      A.avatar(id, 80) + '<span class="nm">' + L.ime + '</span></button>';
  }).join('');
  $('iFriends').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var id = b.dataset.id, L = A.liki[id];
    b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
    setTimeout(function () { b.classList.remove('wig'); }, 520);
    tone(tones[id]); burst(e.clientX, e.clientY, L.barva);
    U.toast(L.ime + ' – ' + L.zival.sl + ', ' + LASTNOSTI[id]);
  });

  /* ---------- iskrice (canvas) ---------- */
  var cv = $('iSpark'), cx = cv.getContext('2d'), parts = [], dpr = Math.min(2, window.devicePixelRatio || 1);
  var COLS = ['#E53935', '#F57C00', '#FBC02D', '#43A047', '#1E88E5', '#B197FC', '#FFFFFF'];
  function size() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  function add(x, y, c, burstMode) {
    var a = Math.random() * Math.PI * 2, sp = burstMode ? 2 + Math.random() * 4 : .3 + Math.random() * .8;
    parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (burstMode ? 1.5 : .4), r: 2 + Math.random() * 4, c: c || COLS[(Math.random() * COLS.length) | 0], l: 1, star: Math.random() < .5 });
    if (parts.length > 260) parts.shift();
  }
  function burst(x, y, c) { for (var i = 0; i < 26; i++) add(x, y, i % 3 ? c : null, true); }
  function drawStar(x, y, r) {
    cx.beginPath();
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    cx.closePath(); cx.fill();
  }
  var lastAmb = 0;
  function tick(ts) {
    if (!on) return;
    raf = requestAnimationFrame(tick);
    var w = cv.width / dpr, h = cv.height / dpr;
    var hr = hero.getBoundingClientRect();
    if (!reduce && ts - lastAmb > 260 && hr.bottom > 0) { lastAmb = ts; add(Math.random() * w, hr.top + hr.height * (.35 + Math.random() * .5), null, false); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.x += p.vx; p.y += p.vy; p.vy += .03; p.vx *= .99; p.l -= .012;
      if (p.l <= 0) { parts.splice(i, 1); continue; }
      cx.globalAlpha = Math.max(0, p.l); cx.fillStyle = p.c;
      if (p.star) drawStar(p.x, p.y, p.r * 1.6); else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); }
    }
    cx.globalAlpha = 1;
    carTick(ts); magicTick(ts);
  }
  // iskrice za prstom / miško po celi predstrani (tudi med drsenjem na telefonu)
  var hero = $('vIntro').querySelector('.i-hero'), lastMove = 0;
  function trail(x, y, t) {
    if (!on || reduce || t - lastMove < 24) return; lastMove = t;
    for (var i = 0; i < 3; i++) add(x + (Math.random() - .5) * 10, y + (Math.random() - .5) * 10, null, false);
  }
  window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) trail(e.clientX, e.clientY, e.timeStamp); }, { passive: true });
  window.addEventListener('touchmove', function (e) { var tt = e.touches[0]; if (tt) trail(tt.clientX, tt.clientY, e.timeStamp); }, { passive: true });
  window.addEventListener('touchstart', function (e) { var tt = e.touches[0]; if (on && tt && !reduce) for (var i = 0; i < 10; i++) add(tt.clientX, tt.clientY, null, true); }, { passive: true });
  window.addEventListener('mousedown', function (e) { if (on && !reduce) for (var i = 0; i < 12; i++) add(e.clientX, e.clientY, null, true); });

  /* ---------- 3D vrtiljak naslovnic ---------- */
  var ring = $('iRing'), car = $('iCar'), N = A.zg.length, ang = 0, vel = 0, drag = null, R = 300, cw = 180, lastT = 0, hoverStop = false;
  ring.innerHTML = A.zg.map(function (z) {
    return '<a href="#zgodba-' + z.st + '" draggable="false"><img src="' + A.img(z.st, 'naslovnice') + '" alt="' + U.esc(z.naslov.sl) + '" loading="lazy"><span class="n" style="background:' + z.barva + '">' + z.st + '</span>' + (A.prosto('z', z.st) ? '' : '<span class="lk">🔒</span>') + '</a>';
  }).join('');
  var cards = [].slice.call(ring.children);
  function layout() {
    var w = car.clientWidth; if (!w) return;
    cw = Math.round(Math.max(120, Math.min(270, w * (w < 640 ? .42 : .3), car.clientHeight * .62)));
    R = Math.round((cw / 2) / Math.tan(Math.PI / N) * 1.12);
    car.style.setProperty('--cw', cw + 'px');
    cards.forEach(function (c, i) { c.style.transform = 'rotateY(' + (i * 360 / N) + 'deg) translateZ(' + R + 'px)'; });
  }
  function front() { var i = Math.round(-ang / (360 / N)) % N; return (i + N) % N; }
  var lastFront = -1;
  function carTick(ts) {
    var dt = Math.min(50, ts - (lastT || ts)); lastT = ts;
    if (!drag) { if (!hoverStop && !reduce) ang -= dt * .012; ang += vel; vel *= .94; }
    ring.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + ang + 'deg)';
    var f = front();
    if (f !== lastFront) { lastFront = f; var z = A.zg[f]; $('iCarCap').textContent = z.st + '. ' + z.naslov.sl; $('iCarCap').style.color = z.barva; }
  }
  car.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hoverStop = true; });
  car.addEventListener('pointerleave', function () { hoverStop = false; });
  car.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, a: ang, moved: 0, t: e.timeStamp, last: e.clientX }; });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx));
    ang = drag.a + dx * .35; vel = (e.clientX - drag.last) * .35; drag.last = e.clientX;
  });
  window.addEventListener('pointerup', function () { if (drag) { drag.end = drag.moved; setTimeout(function () { drag = null; }, 0); } });
  car.addEventListener('click', function (e) { if (drag && drag.end > 8) { e.preventDefault(); return; } var a = e.target.closest('a'); if (a && !A.prosto('z', +a.getAttribute('href').split('-')[1])) { e.preventDefault(); window.MP_OPEN_SHEET(); } }, true);
  window.addEventListener('resize', function () { layout(); size(); });
  // velikost vrtiljaka se izmeri vsakič, ko se spremeni prostor (tudi ob prvem izrisu strani)
  if ('ResizeObserver' in window) new ResizeObserver(function () { layout(); }).observe(car);
  window.addEventListener('load', layout);

  /* ---------- vzorec pripovedi ---------- */
  var aud = $('iAud'), bars = $('iBars'), barT = 0;
  bars.innerHTML = new Array(34).join('<i></i>');
  function barsAnim() {
    var on2 = !aud.paused;
    [].forEach.call(bars.children, function (b, i) { b.style.height = on2 ? (20 + Math.abs(Math.sin(Date.now() / 180 + i * .7)) * 60 + Math.random() * 20) + '%' : '20%'; });
    if (on2) barT = setTimeout(barsAnim, 110);
  }
  $('iPlay').addEventListener('click', function () {
    if (aud.paused) { var p = aud.play(); if (p && p.catch) p.catch(function () { U.toast('Posnetka ni mogoče predvajati.'); }); } else aud.pause();
  });
  aud.addEventListener('play', function () { $('iPlay').classList.add('on'); $('iPlay').innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>'; clearTimeout(barT); barsAnim(); });
  aud.addEventListener('pause', function () { $('iPlay').classList.remove('on'); $('iPlay').innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; barsAnim(); });

  $('iLessons').innerHTML = A.zg.map(function (z) {
    return '<a href="#zgodba-' + z.st + '"><i style="background:' + z.barva + '">' + z.st + '</i>' + U.esc(z.nauk.sl) + '</a>';
  }).join('');
  $('iNPob').textContent = C.pobarvanke.length;

  /* ---------- čarobno barvanje (drsnik) ---------- */
  var mg = $('iMagic'), mp = 0, mUser = false, mDrag = false, mT0 = 0;
  function setP(v) { mp = Math.max(0, Math.min(100, v)); mg.style.setProperty('--p', mp + '%'); }
  function magicTick(ts) {
    if (mUser || reduce) return;
    if (!mT0) mT0 = ts;
    // pobarva do konca, pobarvana slika ostane vidna, nato nazaj
    var c = ((ts - mT0) / 1000) % 11, e;
    if (c < 4.5) e = c / 4.5; else if (c < 8) e = 1; else if (c < 10) e = 1 - (c - 8) / 2; else e = 0;
    e = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
    setP(e * 100);
  }
  function mPos(e) { var r = mg.getBoundingClientRect(); setP((e.clientX - r.left) / r.width * 100); }
  mg.addEventListener('pointerdown', function (e) { mUser = true; mDrag = true; mPos(e); try { mg.setPointerCapture(e.pointerId); } catch (er) {} });
  mg.addEventListener('pointermove', function (e) { if (mDrag) mPos(e); });
  mg.addEventListener('pointerup', function () { mDrag = false; });
  if (reduce) setP(100);

  /* ---------- družabna igra (predogled) ---------- */
  var COLR = ['#E53935', '#F57C00', '#FBC02D', '#43A047', '#1E88E5', '#795548'], IDS = ['rubi', 'oli', 'lulu', 'pino', 'milo', 'bruno'];
  var pathEl = $('iPath'), pos = 0, STORY = [1, 3, 5, 8, 10];
  pathEl.innerHTML = Array.apply(null, Array(12)).map(function (_, i) {
    return '<div class="st' + (STORY.indexOf(i) >= 0 ? ' story' : '') + '" style="background:' + COLR[i % 6] + '">' + (i + 1) + '</div>';
  }).join('');
  var FACE = ['rotateX(0) rotateY(0)', 'rotateY(-90deg)', 'rotateY(-180deg)', 'rotateY(90deg)', 'rotateX(-90deg)', 'rotateX(90deg)'], spins = 0;
  function placeTok() {
    var old = pathEl.querySelector('.tok'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'tok'; t.innerHTML = A.avatar('pino', 40);
    pathEl.children[pos].appendChild(t);
  }
  function step() {
    if (!on) return;
    var roll = (Math.random() * 6) | 0; spins++;
    $('iCube').style.transform = 'rotateX(' + (spins * 360) + 'deg) rotateY(' + (spins * 360) + 'deg) ' + FACE[roll];
    setTimeout(function () {
      var target = -1;
      for (var f = pos + 1; f < 12; f++) if (f % 6 === roll) { target = f; break; }
      if (target < 0) target = 0;
      var hop = function () {
        if (target === 0) { pos = 0; placeTok(); return; }
        if (pos < target) { pos++; placeTok(); setTimeout(hop, 260); }
      };
      hop();
    }, 950);
  }
  placeTok();
  var gameT = 0;

  /* ---------- pojavljanje ob drsenju ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 }) : null;
  document.querySelectorAll('#vIntro .reveal').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });

  /* ---------- konfeti + gumbi ---------- */
  function confetti() {
    if (reduce) return;
    for (var i = 0; i < 46; i++) {
      var d = document.createElement('i'); d.className = 'conf';
      d.style.left = Math.random() * 100 + 'vw'; d.style.background = COLR[i % 6];
      d.style.animationDuration = (1.8 + Math.random() * 1.6) + 's'; d.style.animationDelay = Math.random() * .4 + 's';
      document.body.appendChild(d); setTimeout(function (x) { x.remove(); }.bind(null, d), 4200);
    }
  }
  window.MP_CONFETTI = confetti;
  $('iTry').addEventListener('click', confetti);
  $('iBuy').href = $('iBuy2').href = C.kupiUrl;

  /* ---------- DELI S PRIJATELJEM ---------- */
  function shareData(n) {
    var z = n ? A.zg[n - 1] : null;
    var url = C.javniUrl + (z ? '?zgodba=' + n : '');
    var text = z ? 'Poslušaj zgodbico »' + z.naslov.sl + '« – Mavrični prijatelji 🌈' : 'Mavrični prijatelji 🌈 10 toplih zgodbic, pobarvanke in družabna igra za otroke. Prva zgodbica je zastonj!';
    return { url: url, text: text, title: 'Mavrični prijatelji' };
  }
  function openShare(n) {
    var d = shareData(n), enc = encodeURIComponent, msg = d.text + ' ' + d.url;
    if (navigator.share && /iphone|ipad|android/i.test(navigator.userAgent)) {
      navigator.share({ title: d.title, text: d.text, url: d.url }).catch(function () {});
      return;
    }
    $('shareTxt').textContent = d.text;
    $('shareBtns').innerHTML = shareButtons(d);
    $('shareSheet').classList.remove('hidden');
  }
  function shareButtons(d) {
    var enc = encodeURIComponent, msg = d.text + ' ' + d.url;
    return (navigator.share ? '<button type="button" class="na" data-sh="native">📲 Deli …</button>' : '') +
      '<a class="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + enc(msg) + '">WhatsApp</a>' +
      '<a class="vb" href="viber://forward?text=' + enc(msg) + '">Viber</a>' +
      '<a class="fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + enc(d.url) + '">Facebook</a>' +
      '<a class="em" href="mailto:?subject=' + enc(d.title) + '&body=' + enc(msg) + '">E-pošta</a>' +
      '<button type="button" class="cp" data-sh="copy" data-url="' + U.esc(d.url) + '">🔗 Kopiraj povezavo</button>';
  }
  $('iShare').innerHTML = shareButtons(shareData(0));
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-act=deli]');
    if (a) { e.preventDefault(); var h = /^#zgodba-(\d+)/.exec(location.hash); openShare(a.dataset.zgodba && h ? +h[1] : 0); return; }
    var s = e.target.closest && e.target.closest('[data-sh]');
    if (s && s.dataset.sh === 'copy') {
      var url = s.dataset.url, ok = function () { U.toast('Povezava je kopirana 🌈'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, fb); else fb();
      function fb() { var ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (er) {} ta.remove(); }
    }
    if (s && s.dataset.sh === 'native') { var d = shareData(0); navigator.share({ title: d.title, text: d.text, url: d.url }).catch(function () {}); }
    var c = e.target.closest && e.target.closest('[data-close]');
    if (c) $(c.dataset.close).classList.add('hidden');
  });
  $('shareSheet').addEventListener('click', function (e) { if (e.target === $('shareSheet')) $('shareSheet').classList.add('hidden'); });

  /* ---------- vklop/izklop animacij glede na pogled ---------- */
  function active(v) {
    if (v === on) return;
    on = v;
    if (on) { size(); layout(); lastT = 0; mT0 = 0; raf = requestAnimationFrame(tick); clearInterval(gameT); gameT = setInterval(step, 2600); setTimeout(step, 1200); }
    else { cancelAnimationFrame(raf); clearInterval(gameT); try { aud.pause(); } catch (e) {} }
  }
  window.MP_INTRO = { active: active };
  if (!$('vIntro').classList.contains('hidden')) active(true);
})();
