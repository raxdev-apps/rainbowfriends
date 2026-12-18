/* Mavrični prijatelji · admin za aktivacijske kode
   Testni način: kode v localStorage (samo za preizkus).
   Pravi način: Supabase funkcije mp_admin_* – dostop ima samo e-pošta iz tabele mp_admini. */
(function () {
  'use strict';
  var U = window.MP_UTIL, A = window.MP_APP, $ = U.$, C = A.config;
  var rows = [], filter = 'vse', q = '';
  var DEMO_KEY = 'mp_demo_kode';
  var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  /* ---------- testni (demo) način ---------- */
  function demoLoad() { try { return JSON.parse(U.ls(DEMO_KEY) || '[]'); } catch (e) { return []; } }
  function demoSave(a) { U.ls(DEMO_KEY, JSON.stringify(a)); }
  function novaKoda() {
    var r = new Uint32Array(8), s = 'MAVRICA-';
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach(function (_, i) { r[i] = Math.random() * 1e9; });
    for (var i = 0; i < 8; i++) { s += ABC[r[i] % ABC.length]; if (i === 3) s += '-'; }
    return s;
  }
  var demo = {
    seznam: function () { return Promise.resolve(demoLoad()); },
    ustvari: function (n, note) {
      var a = demoLoad(), have = {}, out = [];
      a.forEach(function (r) { have[r.koda] = 1; });
      while (out.length < n) { var k = novaKoda(); if (!have[k]) { have[k] = 1; out.push(k); a.unshift({ koda: k, naprava: null, aktivna: true, email_kupca: null, opomba: note || null, ustvarjena: new Date().toISOString(), porabljena: null }); } }
      demoSave(a); return Promise.resolve(out);
    },
    ponastavi: function (k) { var a = demoLoad(); a.forEach(function (r) { if (r.koda === k) { r.naprava = null; r.porabljena = null; } }); demoSave(a); return Promise.resolve(); },
    nastavi: function (k, aktivna, email) { var a = demoLoad(); a.forEach(function (r) { if (r.koda === k) { if (aktivna !== null) r.aktivna = aktivna; if (email !== null) r.email_kupca = email || null; } }); demoSave(a); return Promise.resolve(); }
  };
  // Uporabi ga odklepno okno v testnem načinu
  function demoAktiviraj(koda, naprava) {
    var a = demoLoad(), r = a.filter(function (x) { return x.koda === koda; })[0];
    if (!r || !r.aktivna) return { status: 'neveljavna' };
    if (!r.naprava) { r.naprava = naprava; r.porabljena = new Date().toISOString(); demoSave(a); return { status: 'ok' }; }
    return r.naprava === naprava ? { status: 'ok' } : { status: 'porabljena' };
  }

  /* ---------- pravi način (Supabase) ---------- */
  function token() { try { var s = JSON.parse(U.ls(C.tokenKey) || 'null'); return s && s.access_token; } catch (e) { return null; } }
  function rpc(fn, body) {
    var tk = token();
    if (!tk) return Promise.reject(new Error('prijava'));
    return fetch(C.supabaseUrl + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.supabaseKey, Authorization: 'Bearer ' + tk }, body: JSON.stringify(body || {})
    }).then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { if (!r.ok) throw new Error((j && j.message) || ('HTTP ' + r.status)); return j; }); });
  }
  var live = {
    seznam: function () { return rpc('mp_admin_seznam'); },
    ustvari: function (n, note) { return rpc('mp_admin_ustvari', { p_st: n, p_opomba: note || null }); },
    ponastavi: function (k) { return rpc('mp_admin_ponastavi', { p_koda: k }); },
    nastavi: function (k, aktivna, email) { return rpc('mp_admin_nastavi', { p_koda: k, p_aktivna: aktivna, p_email: email }); }
  };
  function api() { return C.testniNacin ? demo : live; }

  /* ---------- prikaz ---------- */
  function stanje(r) { return !r.aktivna ? 'x' : r.naprava ? 'u' : 'p'; }
  function fmtD(s) { if (!s) return ''; var d = new Date(s); return d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear(); }
  function render() {
    var c = { vse: rows.length, p: 0, u: 0, x: 0 };
    rows.forEach(function (r) { c[stanje(r)]++; });
    $('admStats').innerHTML = [['Vse kode', c.vse], ['Proste', c.p], ['Porabljene', c.u], ['Onemogočene', c.x]].map(function (s) { return '<div><b>' + s[1] + '</b><span>' + s[0] + '</span></div>'; }).join('');
    var fmap = { vse: null, proste: 'p', porabljene: 'u', onemogocene: 'x' };
    var list = rows.filter(function (r) {
      if (fmap[filter] && stanje(r) !== fmap[filter]) return false;
      if (q) { var h = (r.koda + ' ' + (r.email_kupca || '') + ' ' + (r.opomba || '')).toLowerCase(); if (h.indexOf(q) < 0) return false; }
      return true;
    });
    $('admRows').innerHTML = list.slice(0, 500).map(function (r) {
      var s = stanje(r), lbl = { p: 'prosta', u: 'porabljena', x: 'onemogočena' }[s];
      return '<tr data-k="' + U.esc(r.koda) + '"><td><code>' + U.esc(r.koda) + '</code></td><td><span class="st st-' + s + '">' + lbl + '</span></td>' +
        '<td><input type="email" value="' + U.esc(r.email_kupca || '') + '" placeholder="e-pošta kupca" data-email></td><td class="small">' + U.esc(r.opomba || '') + '</td>' +
        '<td class="small">' + fmtD(r.porabljena) + '</td><td><div class="acts"><button type="button" data-a="copy">📋</button>' +
        (r.naprava ? '<button type="button" data-a="reset" title="Kupec je zamenjal napravo">↺ Ponastavi</button>' : '') +
        '<button type="button" data-a="toggle">' + (r.aktivna ? '⛔' : '✅') + '</button></div></td></tr>';
    }).join('') || '<tr><td colspan="6" class="small">Ni kod.</td></tr>';
  }
  function load() {
    return api().seznam().then(function (r) { rows = (r || []).map(function (x) { return x; }); $('admMain').classList.remove('hidden'); $('admLogin').classList.add('hidden'); render(); })
      .catch(function (e) {
        $('admMain').classList.add('hidden'); $('admLogin').classList.remove('hidden');
        var m = String(e && e.message || '');
        $('admErr').textContent = m === 'prijava' ? '' : (/ni_dostopa/.test(m) ? 'Ta Google račun nima admin dostopa.' : 'Napaka: ' + m);
      });
  }
  function devInfo() {
    $('admDev').textContent = (U.ls('mp_naprava') || '').slice(0, 12) + '…';
    $('admAct').textContent = A.odklenjeno() ? '✅ odklenjena' : '🔒 zaklenjena';
  }
  $('admNewDev').addEventListener('click', function () {
    // nova naprava = nov ID naprave in brez aktivacije (kot bi kupec odprl aplikacijo na drugem telefonu)
    U.ls('mp_naprava', 'sim-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36));
    U.ls('mp_aktivacija', null);
    location.hash = 'domov'; location.reload();
  });
  $('admLock').addEventListener('click', function () { U.ls('mp_aktivacija', null); devInfo(); U.toast('Ta naprava je spet zaklenjena (koda ostane vezana nanjo).'); });
  function open() {
    $('admDemo').classList.toggle('hidden', !C.testniNacin);
    devInfo();
    load();
  }
  function copy(txt) {
    var done = function () { U.toast('Kopirano'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallback(); });
    else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
  }
  function csv(list) {
    var lines = [['koda', 'stanje', 'email_kupca', 'opomba', 'ustvarjena', 'porabljena']].concat(list.map(function (r) {
      return [r.koda, { p: 'prosta', u: 'porabljena', x: 'onemogocena' }[stanje(r)], r.email_kupca || '', r.opomba || '', fmtD(r.ustvarjena), fmtD(r.porabljena)];
    })).map(function (a) { return a.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
    var b = new Blob(['\ufeff' + lines], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'mavricni-prijatelji-kode.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- dogodki ---------- */
  $('admCreate').addEventListener('click', function () {
    var n = Math.max(1, Math.min(1000, parseInt($('admN').value, 10) || 0)), note = $('admNote').value.trim();
    $('admCreate').disabled = true;
    api().ustvari(n, note).then(function (codes) {
      codes = (codes || []).map(function (c) { return typeof c === 'string' ? c : (c.mp_admin_ustvari || c.koda || c); });
      $('admNew').classList.remove('hidden');
      $('admNewList').value = codes.join('\n');
      U.toast('Ustvarjenih kod: ' + codes.length);
      return load();
    }).catch(function (e) { U.toast('Napaka: ' + (e && e.message)); }).finally(function () { $('admCreate').disabled = false; });
  });
  $('admCopyNew').addEventListener('click', function () { copy($('admNewList').value); });
  $('admCsvNew').addEventListener('click', function () { var set = {}; $('admNewList').value.split('\n').forEach(function (k) { set[k] = 1; }); csv(rows.filter(function (r) { return set[r.koda]; })); });
  $('admCopyFree').addEventListener('click', function () { copy(rows.filter(function (r) { return stanje(r) === 'p'; }).map(function (r) { return r.koda; }).join('\n')); });
  $('admCsv').addEventListener('click', function () { csv(rows); });
  $('admTabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; filter = b.dataset.f;
    $('admTabs').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); render();
  });
  $('admQ').addEventListener('input', function () { q = this.value.trim().toLowerCase(); render(); });
  $('admRows').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var k = b.closest('tr').dataset.k, r = rows.filter(function (x) { return x.koda === k; })[0];
    if (b.dataset.a === 'copy') return copy(k);
    if (b.dataset.a === 'reset') {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Res ponastavim?'; setTimeout(function () { b.dataset.sure = ''; b.textContent = '↺ Ponastavi'; }, 3000); return; }
      api().ponastavi(k).then(function () { U.toast('Koda je spet prosta za eno napravo'); load(); });
    }
    if (b.dataset.a === 'toggle') api().nastavi(k, !r.aktivna, null).then(load);
  });
  $('admRows').addEventListener('change', function (e) {
    if (!e.target.hasAttribute('data-email')) return;
    var k = e.target.closest('tr').dataset.k;
    api().nastavi(k, null, e.target.value.trim()).then(function () { U.toast('Shranjeno'); });
  });
  $('admGoogle').addEventListener('click', function () {
    if (!window.RXCloud) { $('admErr').textContent = 'Prijava ni na voljo (ni povezave ali RX Cloud ni naložen).'; return; }
    try { sessionStorage.setItem('mp_po_prijavi', 'admin'); } catch (e) {}
    RXCloud.signIn();
  });
  // Skriti vhod v admin: 5 dotikov na napis v nogi (v 2,5 s) ali Ctrl+Shift+A. Dostop vseeno varuje strežnik (Google račun admina).
  (function () {
    var n = 0, t = 0;
    function odpri() { n = 0; location.hash = 'admin'; }
    document.addEventListener('click', function (e) {
      var f = e.target.closest && e.target.closest('footer'); if (!f || e.target.closest('a')) return;
      var now = Date.now(); n = (now - t > 2500) ? 1 : n + 1; t = now;
      if (n >= 5) odpri();
    });
    document.addEventListener('keydown', function (e) { if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) { e.preventDefault(); odpri(); } });
  })();
  function rxReady() {
    // po vrnitvi z Google prijave odpri admin
    try { if (sessionStorage.getItem('mp_po_prijavi') === 'admin') { sessionStorage.removeItem('mp_po_prijavi'); location.hash = 'admin'; } } catch (e) {}
    if (window.RXCloud && RXCloud.onChange) RXCloud.onChange(function () { if (location.hash === '#admin' && !C.testniNacin) load(); });
  }

  window.MP_ADMIN = { open: open, demoAktiviraj: demoAktiviraj, rxReady: rxReady };
})();
