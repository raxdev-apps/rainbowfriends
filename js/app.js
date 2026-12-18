/* Mavrični prijatelji · aplikacija (by RAXDEV) */
(function () {
  'use strict';

  /* ================= NASTAVITVE ================= */
  var CONFIG = {
    // Supabase projekt »raxdev« (isti kot portal). Publishable ključ je javen – zaščita je v SQL funkcijah.
    supabaseUrl: 'https://aruqrtbptaypfivhpoxe.supabase.co',
    supabaseKey: 'sb_publishable_QbsHqY8PkpiXXwkLOk9oWg_0AsbT1Gp',
    tokenKey: 'sb-aruqrtbptaypfivhpoxe-auth-token',
    // !!! PRED PRODAJO: false. V testnem načinu deluje koda TEST-MAVRICA in admin hrani kode samo v brskalniku.
    testniNacin: false,
    testnaKoda: 'TEST-MAVRICA',
    kupiUrl: 'https://raxdev-apps.github.io/#kontakt',   // povezava do nakupa (Etsy, Payhip, Stripe …)
    zvokJeziki: ['sl'],                           // jeziki z MP3 v audio/<jezik>/
    brezplacneZgodbe: [1],
    brezplacnePobarvanke: [1],
    pobarvanke: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],        // pobarvanke, ki že obstajajo v img/pobarvanke/
    cacheZvok: 'mp-zvok-v1',
    jeziki: ['sl'],                               // zaenkrat samo slovenščina (prevodi EN/DE ostanejo v kodi)
    javniUrl: 'https://raxdev-apps.github.io/rainbowfriends/'
  };
  window.MP_CONFIG = CONFIG;

  /* ================= PREVODI ================= */
  var T = {
    sl: { ime: 'Mavrični prijatelji', nazajZgodba: 'Nazaj na zgodbico', natisniKnjigico: 'Natisni knjigico', pobarvankaZgodba: 'Pobarvaj v aplikaciji ali natisni in barvaj s pravimi barvicami.', heroNaslov: 'Zdravo, mali prijatelj!', heroUvod: 'Poslušaj zgodbice, pobarvaj prijatelje in igraj po Mavričnem travniku.',
      preizkus: 'Brezplačni preizkus', buyNaslov: 'Odkleni celotno zbirko', buyUvod: 'Prva zgodbica, prva pobarvanka in začetek igre so brezplačni. S kodo dobiš vse, za vedno.',
      perk1: '🎧 10 zvočnih zgodbic', perk2: '🖍️ 10 pobarvank – barvaj ali natisni', perk3: '🎲 Družabna igra in Spomin', perk4: '🏅 Diploma, nalepke in kartice',
      imamKodo: 'Imam kodo', kupi: 'Kupi zbirko', offNaslov: 'Prenesi, vklopi letalski način in uživaj ✈️', prenesi: 'Prenesi', prenesiZnova: 'Posodobi',
      offPripravljeno: 'Vse je shranjeno ✓ Zdaj lahko vklopiš letalski način in uživaš – v avtu, na letalu ali pri babici.', offManjka: 'Enkrat prenesi zbirko (~12 MB), nato deluje brez interneta – tudi v letalskem načinu.',
      offDelno: 'Shranjenih {n} od {m} zgodbic.', offTece: 'Prenašam … {n} / {m}', offNapaka: 'Prenos ni uspel – preverite povezavo in poskusite znova.', offBrezSW: 'Ta brskalnik ne podpira uporabe brez interneta.',
      iosNaslov: 'Namig za iPhone in iPad', iosBesedilo: 'V Safariju tapnite Deli', iosBesedilo2: 'in nato »Dodaj na začetni zaslon«. Tako zbirka ostane na voljo tudi brez interneta.',
      namesti: 'Namesti aplikacijo na začetni zaslon', zgodbice: '📚 Zgodbice', barvaj: '🖍️ Pobarvanke', barvajUvod: 'Pobarvaj v aplikaciji ali natisni in barvaj s pravimi barvicami.',
      igraj: '🎲 Igraj in natisni', igra: 'Pot skozi Mavrični travnik', igraOpis: 'Družabna igra z barvno kocko za 1–4 igralce', natisni: 'Natisni', natisniOpis: 'Zgodbice, pobarvanke, barvni ključ in diploma (A4)',
      vse: 'Vse zgodbice', domov: 'Domov', poslusaj: 'Poslušaj pripoved', prejsnja: 'Prejšnja', naslednja: 'Naslednja', pogovor: 'Za pogovor', nauk: 'Kaj se naučimo',
      besedilo: '📖 Besedilo pripovedi', zgodbica: 'Zgodbica', besediloSamoSl: 'Besedilo je na voljo v slovenščini.', pobarvaj: 'Pobarvaj', natisniZgodbico: 'Natisni',
      zaklenjenoZgodba: 'Ta zgodbica je del celotne zbirke.', odkleniVse: 'Odkleni zbirko', zastonj: 'Zastonj', kmalu: 'Pobarvanka prihaja kmalu',
      zvokNiJezika: 'Zvočna pripoved v tem jeziku prihaja kmalu – predvajam slovensko različico.', zvokNapaka: 'Posnetka ni mogoče predvajati. Povežite se z internetom ali prenesite zbirko.',
      kanta: 'Kanta', barvica: 'Barvica', razveljavi: 'Razveljavi', pocisti: 'Počisti', nalagam: 'Nalagam …', shraniSliko: 'Shrani sliko', natisniMojo: 'Natisni mojo sliko', natisniPrazno: 'Natisni prazno',
      pobarvanka: 'Pobarvanka', shranjeno: 'Slika je shranjena!', pocisceno: 'Pobarvanka je spet prazna.',
      natisniNaslov: '🖨️ Natisni na A4', natisniUvod: 'Izberi, kaj želiš natisniti. Deluje tudi »Shrani kot PDF«.', pZgodbica: 'Zgodbica (naslovnica, besedilo, pobarvanka)',
      pPobarvanka: 'Samo pobarvanka', pKljuc: 'Barvni ključ', pKljucOpis: '6 prijateljev in njihove barve', pQr: 'QR kode zgodbic', pQrOpis: 'Nalepke: skeniraj in poslušaj zgodbico', qrSkeniraj: 'Skeniraj in poslušaj', qrPredstran: 'Vse zgodbice', diploma: 'Diploma »Mali prijatelj barv«', imeOtroka: 'Ime otroka',
      natisniDiplomo: 'Natisni diplomo', dipNaslov: 'DIPLOMA', dipPod: 'Mali prijatelj barv', dipDatum: 'Spoznal(a) je vseh 6 Mavričnih prijateljev in njihove barve.',
      kljucNaslov: 'Barvni ključ', kljucPobarvaj: 'Pobarvaj krogec', zaStarse: 'Za starše', sheetUvod: 'Vpiši aktivacijsko kodo, ki si jo prejel ob nakupu.',
      kodaInfo: '1 koda = 1 naprava, dostop za vedno. Po odklepu deluje tudi brez interneta.', nimasKode: 'Še nimaš kode? Kupi zbirko',
      vpisiKodo: 'Vpišite aktivacijsko kodo.', preverjam: 'Preverjam …', napakaPovezava: 'Ni povezave s strežnikom. Za odklep je potreben internet.',
      st_neveljavna: 'Te kode ne poznamo. Preverite, ali je pravilno prepisana.', st_porabljena: 'Ta koda je že porabljena na drugi napravi. Za pomoč pišite RAXDEV.',
      st_ok: 'Odklenjeno! Uživajte v celotni zbirki 🌈', st_napaka: 'Prišlo je do napake. Poskusite znova.', minut: 'min' },
    en: { ime: 'Rainbow Friends', nazajZgodba: 'Back to the story', natisniKnjigico: 'Print booklet', pobarvankaZgodba: 'Colour it in the app, or print it and use real crayons.', heroNaslov: 'Hello, little friend!', heroUvod: 'Listen to stories, colour the friends and play across the Rainbow Meadow.',
      preizkus: 'Free trial', buyNaslov: 'Unlock the full collection', buyUvod: 'The first story, first colouring page and the start of the game are free. A code unlocks everything, forever.',
      perk1: '🎧 10 audio stories', perk2: '🖍️ 10 colouring pages – colour or print', perk3: '🎲 The full board game', perk4: '🏅 “Little Friend of Colours” diploma',
      imamKodo: 'I have a code', kupi: 'Buy the collection', offNaslov: 'Offline use', prenesi: 'Download', prenesiZnova: 'Update',
      offPripravljeno: 'Everything is saved on this device ✓ Works in airplane mode too.', offManjka: 'Download the collection once (~12 MB) and it works without internet.',
      offDelno: '{n} of {m} stories saved.', offTece: 'Downloading … {n} / {m}', offNapaka: 'Download failed – check your connection and try again.', offBrezSW: 'This browser does not support offline use.',
      iosNaslov: 'Tip for iPhone and iPad', iosBesedilo: 'In Safari tap Share', iosBesedilo2: 'then “Add to Home Screen”. This keeps the collection available offline.',
      namesti: 'Install the app on your home screen', zgodbice: '📚 Stories', barvaj: '🖍️ Colouring pages', barvajUvod: 'Colour in the app, or print and colour with real crayons.',
      igraj: '🎲 Play and print', igra: 'Path Through the Rainbow Meadow', igraOpis: 'Colour-die board game for 1–4 players', natisni: 'Print', natisniOpis: 'Stories, colouring pages, colour key and diploma (A4)',
      vse: 'All stories', domov: 'Home', poslusaj: 'Listen to the story', prejsnja: 'Previous', naslednja: 'Next', pogovor: 'Let’s talk', nauk: 'What we learn',
      besedilo: '📖 Story text', zgodbica: 'Story', besediloSamoSl: 'The text is currently available in Slovenian.', pobarvaj: 'Colour it', natisniZgodbico: 'Print',
      zaklenjenoZgodba: 'This story is part of the full collection.', odkleniVse: 'Unlock collection', zastonj: 'Free', kmalu: 'Colouring page coming soon',
      zvokNiJezika: 'The English narration is coming soon – playing the Slovenian version.', zvokNapaka: 'The recording cannot be played. Go online or download the collection.',
      kanta: 'Bucket', barvica: 'Crayon', razveljavi: 'Undo', pocisti: 'Clear', nalagam: 'Loading …', shraniSliko: 'Save picture', natisniMojo: 'Print my picture', natisniPrazno: 'Print blank',
      pobarvanka: 'Colouring page', shranjeno: 'Picture saved!', pocisceno: 'The page is blank again.',
      natisniNaslov: '🖨️ Print on A4', natisniUvod: 'Choose what to print. “Save as PDF” works too.', pZgodbica: 'Story (cover, text, colouring page)',
      pPobarvanka: 'Colouring page only', pKljuc: 'Colour key', pKljucOpis: '6 friends and their colours', pQr: 'Story QR codes', pQrOpis: 'Stickers: scan and listen to the story', qrSkeniraj: 'Scan and listen', qrPredstran: 'All stories', diploma: '“Little Friend of Colours” diploma', imeOtroka: 'Child’s name',
      natisniDiplomo: 'Print diploma', dipNaslov: 'DIPLOMA', dipPod: 'Little Friend of Colours', dipDatum: 'has met all 6 Rainbow Friends and learned their colours.',
      kljucNaslov: 'Colour key', kljucPobarvaj: 'Colour the circle', zaStarse: 'For parents', sheetUvod: 'Enter the activation code you received with your purchase.',
      kodaInfo: '1 code = 1 device, lifetime access. Once unlocked it also works offline.', nimasKode: 'No code yet? Buy the collection',
      vpisiKodo: 'Enter the activation code.', preverjam: 'Checking …', napakaPovezava: 'Cannot reach the server. Unlocking needs an internet connection.',
      st_neveljavna: 'We don’t recognise this code. Please check it.', st_porabljena: 'This code has already been used on another device. Contact RAXDEV for help.',
      st_ok: 'Unlocked! Enjoy the whole collection 🌈', st_napaka: 'Something went wrong. Please try again.', minut: 'min' },
    de: { ime: 'Regenbogenfreunde', nazajZgodba: 'Zurück zur Geschichte', natisniKnjigico: 'Heft drucken', pobarvankaZgodba: 'Male in der App oder drucke aus und male mit echten Stiften.', heroNaslov: 'Hallo, kleiner Freund!', heroUvod: 'Hör Geschichten, male die Freunde aus und spiele auf der Regenbogenwiese.',
      preizkus: 'Kostenlos testen', buyNaslov: 'Ganze Sammlung freischalten', buyUvod: 'Die erste Geschichte, das erste Ausmalbild und der Spielanfang sind kostenlos. Mit dem Code bekommst du alles – für immer.',
      perk1: '🎧 10 Hörgeschichten', perk2: '🖍️ 10 Ausmalbilder – malen oder drucken', perk3: '🎲 Das ganze Brettspiel', perk4: '🏅 Urkunde „Kleiner Farbenfreund“',
      imamKodo: 'Ich habe einen Code', kupi: 'Sammlung kaufen', offNaslov: 'Offline nutzen', prenesi: 'Herunterladen', prenesiZnova: 'Aktualisieren',
      offPripravljeno: 'Alles ist auf dem Gerät gespeichert ✓ Funktioniert auch im Flugmodus.', offManjka: 'Lade die Sammlung einmal herunter (~12 MB), dann funktioniert sie ohne Internet.',
      offDelno: '{n} von {m} Geschichten gespeichert.', offTece: 'Lade herunter … {n} / {m}', offNapaka: 'Download fehlgeschlagen – Verbindung prüfen und erneut versuchen.', offBrezSW: 'Dieser Browser unterstützt keine Offline-Nutzung.',
      iosNaslov: 'Tipp für iPhone und iPad', iosBesedilo: 'Tippe in Safari auf Teilen', iosBesedilo2: 'und dann „Zum Home-Bildschirm“. So bleibt die Sammlung offline verfügbar.',
      namesti: 'App auf dem Startbildschirm installieren', zgodbice: '📚 Geschichten', barvaj: '🖍️ Ausmalbilder', barvajUvod: 'Male in der App oder drucke aus und male mit echten Stiften.',
      igraj: '🎲 Spielen und drucken', igra: 'Weg durch die Regenbogenwiese', igraOpis: 'Brettspiel mit Farbwürfel für 1–4 Spieler', natisni: 'Drucken', natisniOpis: 'Geschichten, Ausmalbilder, Farbschlüssel und Urkunde (A4)',
      vse: 'Alle Geschichten', domov: 'Start', poslusaj: 'Geschichte anhören', prejsnja: 'Zurück', naslednja: 'Weiter', pogovor: 'Zum Gespräch', nauk: 'Was wir lernen',
      besedilo: '📖 Text der Geschichte', zgodbica: 'Geschichte', besediloSamoSl: 'Der Text ist derzeit auf Slowenisch verfügbar.', pobarvaj: 'Ausmalen', natisniZgodbico: 'Drucken',
      zaklenjenoZgodba: 'Diese Geschichte gehört zur ganzen Sammlung.', odkleniVse: 'Sammlung freischalten', zastonj: 'Gratis', kmalu: 'Ausmalbild kommt bald',
      zvokNiJezika: 'Die deutsche Erzählung kommt bald – es läuft die slowenische Version.', zvokNapaka: 'Die Aufnahme kann nicht abgespielt werden. Verbinde dich mit dem Internet oder lade die Sammlung herunter.',
      kanta: 'Füllen', barvica: 'Stift', razveljavi: 'Rückgängig', pocisti: 'Löschen', nalagam: 'Lade …', shraniSliko: 'Bild speichern', natisniMojo: 'Mein Bild drucken', natisniPrazno: 'Leer drucken',
      pobarvanka: 'Ausmalbild', shranjeno: 'Bild gespeichert!', pocisceno: 'Das Bild ist wieder leer.',
      natisniNaslov: '🖨️ Auf A4 drucken', natisniUvod: 'Wähle aus, was du drucken möchtest. „Als PDF speichern“ geht auch.', pZgodbica: 'Geschichte (Titel, Text, Ausmalbild)',
      pPobarvanka: 'Nur Ausmalbild', pKljuc: 'Farbschlüssel', pKljucOpis: '6 Freunde und ihre Farben', pQr: 'QR-Codes der Geschichten', pQrOpis: 'Aufkleber: scannen und zuhören', qrSkeniraj: 'Scannen und zuhören', qrPredstran: 'Alle Geschichten', diploma: 'Urkunde „Kleiner Farbenfreund“', imeOtroka: 'Name des Kindes',
      natisniDiplomo: 'Urkunde drucken', dipNaslov: 'URKUNDE', dipPod: 'Kleiner Farbenfreund', dipDatum: 'kennt alle 6 Regenbogenfreunde und ihre Farben.',
      kljucNaslov: 'Farbschlüssel', kljucPobarvaj: 'Kreis ausmalen', zaStarse: 'Für Eltern', sheetUvod: 'Gib den Aktivierungscode ein, den du beim Kauf erhalten hast.',
      kodaInfo: '1 Code = 1 Gerät, Zugang für immer. Nach dem Freischalten auch offline.', nimasKode: 'Noch keinen Code? Sammlung kaufen',
      vpisiKodo: 'Gib den Aktivierungscode ein.', preverjam: 'Prüfe …', napakaPovezava: 'Keine Verbindung zum Server. Zum Freischalten wird Internet benötigt.',
      st_neveljavna: 'Diesen Code kennen wir nicht. Bitte prüfen.', st_porabljena: 'Dieser Code wurde bereits auf einem anderen Gerät verwendet. Wende dich an RAXDEV.',
      st_ok: 'Freigeschaltet! Viel Spaß mit der ganzen Sammlung 🌈', st_napaka: 'Etwas ist schiefgelaufen. Bitte erneut versuchen.', minut: 'Min.' }
  };

  /* ================= POMOŽNO ================= */
  var $ = function (id) { return document.getElementById(id); };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function t(k, vars) { var s = (T[lang] && T[lang][k]) || T.sl[k] || k; if (vars) Object.keys(vars).forEach(function (x) { s = s.replace('{' + x + '}', vars[x]); }); return s; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + pad(s % 60); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var toastT = 0;
  function toast(m) { var el = $('toast'); el.textContent = m; el.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.add('hidden'); }, 2800); }
  function shade(hex) { var n = parseInt(hex.slice(1), 16); return 'rgb(' + ((n >> 16) * .78 | 0) + ',' + (((n >> 8) & 255) * .78 | 0) + ',' + ((n & 255) * .78 | 0) + ')'; }
  function img(n, kind) { return 'img/' + kind + '/' + pad(n) + '.jpg'; }
  window.MP_UTIL = { $: $, ls: ls, esc: esc, toast: toast, pad: pad };

  var ZG = window.MP_ZGODBE, LIKI = window.MP_LIKI;
  var lang = ls('mp_jezik') || (navigator.language || 'sl').slice(0, 2);
  if (!T[lang] || CONFIG.jeziki.indexOf(lang) < 0) lang = 'sl';

  var deviceId = ls('mp_naprava');
  if (!deviceId) {
    deviceId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'n-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
    ls('mp_naprava', deviceId);
  }
  function odklenjeno() { try { var a = JSON.parse(ls('mp_aktivacija') || 'null'); return !!(a && a.ok); } catch (e) { return false; } }
  function prosto(kind, n) { return odklenjeno() || (kind === 'z' ? CONFIG.brezplacneZgodbe : CONFIG.brezplacnePobarvanke).indexOf(n) >= 0; }
  function imaPobarvanko(n) { return CONFIG.pobarvanke.indexOf(n) >= 0; }

  /* ================= AVATARJI ================= */
  var AV = {
    rubi: '<path d="M23 18 Q18 8 12 10" fill="none" stroke="#2B2623" stroke-width="2.6" stroke-linecap="round"/><path d="M41 18 Q46 8 52 10" fill="none" stroke="#2B2623" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="10" r="3" fill="#2B2623"/><circle cx="52" cy="10" r="3" fill="#2B2623"/><circle cx="32" cy="36" r="22" fill="#E53935" stroke="#2B2623" stroke-width="3"/><line x1="32" y1="22" x2="32" y2="58" stroke="#2B2623" stroke-width="2.5"/><circle cx="20" cy="34" r="4.5" fill="#2B2623"/><circle cx="22" cy="46" r="4" fill="#2B2623"/><circle cx="44" cy="34" r="4.5" fill="#2B2623"/><circle cx="42" cy="46" r="4" fill="#2B2623"/><circle cx="32" cy="21" r="11" fill="#FFC078" stroke="#2B2623" stroke-width="2.6"/><circle cx="28" cy="19" r="2" fill="#2B2623"/><circle cx="36" cy="19" r="2" fill="#2B2623"/>',
    oli: '<polygon points="12,28 8,8 26,20" fill="#F57C00" stroke="#2B2623" stroke-width="2.6" stroke-linejoin="round"/><polygon points="52,28 56,8 38,20" fill="#F57C00" stroke="#2B2623" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 34 Q12 18 32 18 Q52 18 52 34 Q44 52 32 54 Q20 52 12 34 Z" fill="#F57C00" stroke="#2B2623" stroke-width="2.8"/><path d="M14 36 Q24 40 32 53 Q20 50 14 36 Z M50 36 Q40 40 32 53 Q44 50 50 36 Z" fill="#FFF3BF"/><circle cx="24" cy="32" r="2.6" fill="#2B2623"/><circle cx="40" cy="32" r="2.6" fill="#2B2623"/><ellipse cx="32" cy="40" rx="4.2" ry="3" fill="#2B2623"/>',
    lulu: '<path d="M27 15 Q24 6 31 10 Q35 4 38 12 Q42 10 38 16 Z" fill="#FBC02D" stroke="#2B2623" stroke-width="2.4" stroke-linejoin="round"/><circle cx="32" cy="35" r="21" fill="#FBC02D" stroke="#2B2623" stroke-width="2.8"/><circle cx="24" cy="31" r="2.8" fill="#2B2623"/><circle cx="40" cy="31" r="2.8" fill="#2B2623"/><ellipse cx="32" cy="41" rx="9" ry="5.5" fill="#F57C00" stroke="#2B2623" stroke-width="2.4"/>',
    pino: '<circle cx="20" cy="20" r="10" fill="#43A047" stroke="#2B2623" stroke-width="2.6"/><circle cx="44" cy="20" r="10" fill="#43A047" stroke="#2B2623" stroke-width="2.6"/><circle cx="20" cy="20" r="4" fill="#2B2623"/><circle cx="44" cy="20" r="4" fill="#2B2623"/><ellipse cx="32" cy="38" rx="23" ry="19" fill="#43A047" stroke="#2B2623" stroke-width="2.8"/><ellipse cx="32" cy="43" rx="14" ry="10" fill="#B2F2BB"/><path d="M18 38 Q32 50 46 38" fill="none" stroke="#2B2623" stroke-width="2.6" stroke-linecap="round"/>',
    milo: '<path d="M26 17 Q22 7 30 11 Q34 5 37 12 Q42 9 39 18 Z" fill="#1E88E5" stroke="#2B2623" stroke-width="2.4" stroke-linejoin="round"/><circle cx="32" cy="36" r="20" fill="#1E88E5" stroke="#2B2623" stroke-width="2.8"/><ellipse cx="32" cy="42" rx="12" ry="10" fill="#FFF3BF"/><circle cx="25" cy="32" r="2.7" fill="#2B2623"/><circle cx="39" cy="32" r="2.7" fill="#2B2623"/><polygon points="27,37 37,37 32,44" fill="#FBC02D" stroke="#2B2623" stroke-width="2.2" stroke-linejoin="round"/>',
    bruno: '<circle cx="16" cy="18" r="9" fill="#795548" stroke="#2B2623" stroke-width="2.6"/><circle cx="48" cy="18" r="9" fill="#795548" stroke="#2B2623" stroke-width="2.6"/><circle cx="16" cy="18" r="4" fill="#FFC078"/><circle cx="48" cy="18" r="4" fill="#FFC078"/><ellipse cx="32" cy="36" rx="22" ry="20" fill="#795548" stroke="#2B2623" stroke-width="2.8"/><ellipse cx="32" cy="41" rx="11" ry="8" fill="#FFF3BF"/><ellipse cx="32" cy="38" rx="4" ry="2.8" fill="#2B2623"/><circle cx="24" cy="30" r="2.6" fill="#2B2623"/><circle cx="40" cy="30" r="2.6" fill="#2B2623"/>'
  };
  function avatar(id, s) { return '<svg viewBox="0 0 64 64" width="' + s + '" height="' + s + '" aria-hidden="true">' + (AV[id] || '') + '</svg>'; }

  /* ================= JEZIK ================= */
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    document.querySelectorAll('[data-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-ph')); });
    document.querySelectorAll('.langs button').forEach(function (b) { b.classList.toggle('on', b.dataset.lang === lang); });
    document.title = t('ime') + ' · by RAXDEV';
    $('lnkGame').href = 'mavricni_travnik.html?lang=' + lang;
    document.querySelectorAll('.langs').forEach(function (el) { el.classList.toggle('hidden', CONFIG.jeziki.length < 2); });
    render();
  }
  document.querySelectorAll('.langs button').forEach(function (b) {
    b.addEventListener('click', function () { lang = b.dataset.lang; ls('mp_jezik', lang); applyLang(); });
  });

  /* ================= USMERJANJE (hash; QR ?zgodba=N se pretvori) ================= */
  (function qr() {
    try {
      var p = new URLSearchParams(location.search), n = parseInt(p.get('zgodba'), 10);
      if (n >= 1 && n <= 10) history.replaceState(null, '', location.pathname + '#zgodba-' + n);
    } catch (e) {}
  })();
  var view = '', current = 0;
  function parse() {
    var h = (location.hash || '').replace('#', '');
    var m = /^(zgodba|barvaj)-(\d+)$/.exec(h);
    if (m) return { v: m[1], n: Math.min(10, Math.max(1, +m[2])) };
    var k = /^kartica(?:-(p\d+|z\d+))?$/.exec(h);
    if (k) return { v: 'kartica', k: k[1] || '' };
    if (h === 'spomin' || h === 'nalepke' || h === 'zasebnost') return { v: h };
    if (h === 'natisni' || h === 'admin' || h === 'odkleni' || h === 'predstran' || h === 'domov') return { v: h };
    return { v: odklenjeno() ? 'domov' : 'predstran' };
  }
  function render() {
    var r = parse();
    if (r.v === 'odkleni') { openSheet(); r = { v: 'domov' }; }
    var map = { predstran: 'vIntro', domov: 'vHome', zgodba: 'vStory', barvaj: 'vColor', natisni: 'vPrint', admin: 'vAdmin', spomin: 'vMemory', nalepke: 'vStickers', kartica: 'vCard', zasebnost: 'vLegal' };
    var changed = view !== r.v + (r.n || '') + (r.k || '');
    document.body.classList.toggle('on-intro', r.v === 'predstran');
    if (window.MP_INTRO) MP_INTRO.active(r.v === 'predstran');
    ['vIntro', 'vHome', 'vStory', 'vColor', 'vPrint', 'vAdmin', 'vMemory', 'vStickers', 'vCard', 'vLegal'].forEach(function (id) { $(id).classList.toggle('hidden', id !== map[r.v]); });
    if (r.v !== 'zgodba') stopAudio();
    if (r.v === 'domov') renderHome();
    if (r.v === 'zgodba') renderStory(r.n, !changed);
    if (r.v === 'barvaj') { if (changed) window.MP_BARVANJE.open(r.n); else window.MP_BARVANJE.lang(); }
    if (r.v === 'natisni') renderPrint();
    if (r.v === 'admin' && changed && window.MP_ADMIN) window.MP_ADMIN.open();
    if (r.v === 'spomin' && changed && window.MP_SPOMIN) window.MP_SPOMIN.open();
    if (r.v === 'nalepke' && window.MP_DOS) { window.MP_DOS.album(); $('nalInfo').classList.add('hidden'); }
    if (r.v === 'kartica' && changed && window.MP_KARTICA) window.MP_KARTICA.open(r.k);
    if (changed) window.scrollTo(0, 0);
    view = r.v + (r.n || '') + (r.k || '');
    current = r.v === 'zgodba' ? r.n : 0;
  }
  window.addEventListener('hashchange', function () { if (location.hash !== '#odkleni') $('sheet').classList.add('hidden'); render(); });
  function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
  window.MP_GO = go;

  /* ================= DOMOV ================= */
  function heard() { try { return JSON.parse(ls('mp_poslusano') || '{}'); } catch (e) { return {}; } }
  function renderHome() {
    var ok = odklenjeno();
    $('buyCard').classList.toggle('hidden', ok);
    $('offCard').classList.toggle('hidden', !ok);
    $('lnkBuy').href = $('lnkBuy2').href = CONFIG.kupiUrl;
    var h = heard();
    if (window.MP_DOS) window.MP_DOS.osvezi();
    $('storyGrid').innerHTML = ZG.map(function (z) {
      var free = prosto('z', z.st);
      return '<a class="cardimg' + (free ? '' : ' locked') + '" href="#zgodba-' + z.st + '">' +
        '<img src="' + img(z.st, 'naslovnice') + '" alt="" loading="lazy">' +
        '<span class="n" style="background:' + z.barva + '">' + z.st + '</span>' +
        (!ok && free ? '<span class="chip free">' + esc(t('zastonj')) + '</span>' : '<span class="chip">' + (h[z.st] ? '⭐ ' : '⏱ ') + fmt(z.trajanje) + '</span>') +
        (free ? '' : '<span class="lock">🔒</span>') +
        '<span class="lbl">' + esc(z.naslov[lang]) + '</span></a>';
    }).join('');
    $('colorGrid').innerHTML = ZG.filter(function (z) { return imaPobarvanko(z.st); }).map(function (z) {
      var free = prosto('p', z.st);
      return '<a class="cardimg bw' + (free ? '' : ' locked') + '" href="#barvaj-' + z.st + '">' +
        '<img src="' + img(z.st, 'pobarvanke') + '" alt="" loading="lazy">' +
        '<span class="n" style="background:' + z.barva + '">' + z.st + '</span>' +
        (!ok && free ? '<span class="chip free">' + esc(t('zastonj')) + '</span>' : '') +
        (free ? '' : '<span class="lock">🔒</span>') +
        '<span class="lbl">' + esc(z.naslov[lang]) + '</span></a>';
    }).join('');
    $('storyGrid').querySelectorAll('.locked').forEach(lockClick);
    $('colorGrid').querySelectorAll('.locked').forEach(lockClick);
    refreshOffline();
  }
  function lockClick(a) { a.addEventListener('click', function (e) { e.preventDefault(); openSheet(); }); }

  /* ================= ZGODBICA + PREDVAJALNIK ================= */
  var aud = $('aud'), blobUrl = null, seeking = false;
  var ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', ICON_PAUSE = '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  function zvokJezik() { return CONFIG.zvokJeziki.indexOf(lang) >= 0 ? lang : 'sl'; }
  function audioUrl(n, l) { return 'audio/' + l + '/' + pad(n) + '.mp3'; }
  function renderStory(n, keepAudio) {
    var z = ZG[n - 1], free = prosto('z', n), hasBW = imaPobarvanko(n);
    $('svImg').src = img(n, 'naslovnice'); $('svImg').alt = z.naslov[lang];
    $('svN').textContent = n; $('svN').style.background = z.barva;
    $('svHead').style.background = 'linear-gradient(150deg,' + z.barva + ',' + shade(z.barva) + ')';
    $('btnPlay').style.background = z.barva;
    $('svPage').style.setProperty('--drop', z.barva);
    $('svKicker').textContent = t('zgodbica') + ' ' + n + ' / 10';
    $('svTitle').textContent = z.naslov[lang];
    $('svChars').innerHTML = z.liki.map(function (id) { return '<span>' + avatar(id, 26) + LIKI[id].ime + '</span>'; }).join('');
    // besedilo knjigice (zaklenjeno: samo prvi odstavek kot pokušina)
    var paras = (window.MP_BESEDILA_SL || {})[n] || [];
    var show = free ? paras : paras.slice(0, 1);
    $('svText').innerHTML = (lang !== 'sl' ? '<p class="small">' + esc(t('besediloSamoSl')) + '</p>' : '') +
      show.map(function (p, i) { return '<p' + (free && i === paras.length - 1 ? ' class="vpr"' : '') + '>' + esc(p) + '</p>'; }).join('');
    $('svFade').classList.toggle('hidden', free);
    $('storyLock').classList.toggle('hidden', free);
    $('playerCard').classList.toggle('hidden', !free);
    $('svTalk').classList.toggle('hidden', !free);
    $('svColorBox').classList.toggle('hidden', !free);
    $('svQ').textContent = z.vprasanje[lang];
    $('svNauk').textContent = z.nauk[lang];
    $('svBW').classList.toggle('hidden', !hasBW);
    if (hasBW) $('svBW').src = img(n, 'pobarvanke');
    $('lnkColorStory').classList.toggle('hidden', !hasBW);
    $('lnkColorStory').href = '#barvaj-' + n;
    $('btnPrev').disabled = n <= 1; $('btnNext').disabled = n >= 10;
    var note = $('plNote');
    if (zvokJezik() !== lang) { note.textContent = t('zvokNiJezika'); note.classList.remove('hidden'); } else note.classList.add('hidden');
    if (free && !keepAudio) loadAudio(n);
    if (navigator.mediaSession) {
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: z.naslov[lang], artist: t('ime'), album: 'RAXDEV', artwork: [{ src: img(n, 'naslovnice'), sizes: '900x1200', type: 'image/jpeg' }] }); } catch (e) {}
    }
  }
  function loadAudio(n) {
    stopAudio();
    var z = ZG[n - 1];
    $('tDur').textContent = fmt(z.trajanje); $('tCur').textContent = '0:00'; $('seek').value = 0;
    var url = audioUrl(n, zvokJezik());
    aud.src = url;
    if (window.caches) {
      caches.match(url).then(function (r) { return r ? r.blob() : null; }).then(function (b) {
        if (!b || current !== n || !aud.paused) return;
        blobUrl = URL.createObjectURL(b); aud.src = blobUrl; // najbolj zanesljivo na iPhonu brez interneta
      }).catch(function () {});
    }
  }
  function stopAudio() { try { aud.pause(); } catch (e) {} if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; } setPlayIcon(false); }
  function setPlayIcon(p) { $('btnPlay').innerHTML = p ? ICON_PAUSE : ICON_PLAY; $('eq').classList.toggle('hidden', !p); }
  $('btnPlay').addEventListener('click', function () {
    if (aud.paused) { var pr = aud.play(); if (pr && pr.catch) pr.catch(function () { toast(t('zvokNapaka')); }); } else aud.pause();
  });
  aud.addEventListener('play', function () { setPlayIcon(true); });
  aud.addEventListener('pause', function () { setPlayIcon(false); });
  aud.addEventListener('loadedmetadata', function () { if (isFinite(aud.duration)) $('tDur').textContent = fmt(aud.duration); });
  aud.addEventListener('timeupdate', function () { if (seeking || !aud.duration) return; $('seek').value = aud.currentTime / aud.duration * 100; $('tCur').textContent = fmt(aud.currentTime); });
  aud.addEventListener('ended', function () { setPlayIcon(false); var h = heard(); h[current] = 1; ls('mp_poslusano', JSON.stringify(h)); if (window.MP_DOS) window.MP_DOS.preveri(); });
  $('seek').addEventListener('input', function () { seeking = true; if (aud.duration) $('tCur').textContent = fmt(aud.duration * this.value / 100); });
  $('seek').addEventListener('change', function () { if (aud.duration) aud.currentTime = aud.duration * this.value / 100; seeking = false; });
  $('btnPrev').addEventListener('click', function () { if (current > 1) go('zgodba-' + (current - 1)); });
  $('btnNext').addEventListener('click', function () { if (current < 10) go('zgodba-' + (current + 1)); });
  $('btnPrintStory').addEventListener('click', function () { if (!prosto('z', current)) return openSheet(); printStory(current); });
  if (navigator.mediaSession) {
    try {
      navigator.mediaSession.setActionHandler('play', function () { aud.play(); });
      navigator.mediaSession.setActionHandler('pause', function () { aud.pause(); });
    } catch (e) {}
  }

  /* ================= TISK ================= */
  function doPrint(html) {
    var area = $('printArea');
    area.innerHTML = html;
    var imgs = [].slice.call(area.querySelectorAll('img'));
    Promise.all(imgs.map(function (i) { return i.complete ? 0 : new Promise(function (r) { i.onload = i.onerror = r; }); })).then(function () {
      setTimeout(function () { try { window.print(); } catch (e) { toast('Tiskanje ni na voljo v tem oknu.'); } }, 80);
    });
  }
  window.MP_PRINT = doPrint;
  function qrSrc(n) { return 'img/qr/qr_' + (n ? 'zgodba_' + (n < 10 ? '0' : '') + n : 'predstran') + '.png'; }
  function printQR() {
    var cards = '<div class="qrc qp"><img src="' + qrSrc(0) + '"><b>🌈 ' + esc(t('ime')) + '</b><small>' + esc(t('qrPredstran')) + '</small></div>';
    ZG.forEach(function (z) {
      cards += '<div class="qrc"><img src="' + qrSrc(z.st) + '"><b>' + z.st + '. ' + esc(z.naslov[lang]) + '</b><small>' + esc(t('qrSkeniraj')) + '</small></div>';
    });
    doPrint('<div class="pp qrs"><h1>' + esc(t('pQr')) + '</h1><div class="qrg">' + cards + '</div></div>');
  }
  function pageCover(n) {
    var z = ZG[n - 1];
    return '<div class="pp cov"><h1>' + esc(z.naslov[lang]) + '</h1><img src="' + img(n, 'naslovnice') + '"><div class="ft"><span>' + esc(t('ime')) + ' · ' + esc(t('zgodbica')) + ' ' + n + ' / 10</span><span class="qrm"><img src="' + qrSrc(n) + '" alt=""><small>' + esc(t('qrSkeniraj')) + '</small></span></div></div>';
  }
  function pageText(n) {
    var z = ZG[n - 1], paras = (window.MP_BESEDILA_SL || {})[n] || [];
    var body = paras.slice(0, -1).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    return '<div class="pp txt"><h1>' + n + '. ' + esc(z.naslov[lang]) + '</h1>' + (lang !== 'sl' ? '<p class="par">' + esc(t('besediloSamoSl')) + '</p>' : '') + body +
      '<div class="q">💬 ' + esc(z.vprasanje[lang]) + '</div><p class="par"><b>' + esc(t('zaStarse')) + ':</b> ' + esc(z.nauk[lang]) + '</p></div>';
  }
  function pageBW(n) {
    var z = ZG[n - 1];
    return '<div class="pp bw"><div class="cap"><span>' + n + '. ' + esc(z.naslov[lang]) + '</span><span>' + esc(t('ime')) + '</span></div><img class="full" src="' + img(n, 'pobarvanke') + '"></div>';
  }
  function printStory(n) { doPrint(pageCover(n) + pageText(n) + (imaPobarvanko(n) ? pageBW(n) : '')); }
  function printBW(n) { doPrint(pageBW(n)); }
  window.MP_PRINT_BW = printBW;
  function printKey() {
    var rows = Object.keys(LIKI).map(function (id) {
      var L = LIKI[id];
      return '<tr><td>' + avatar(id, 52) + '</td><td><b style="font-size:16pt">' + L.ime + '</b><br>' + esc(L.zival[lang]) + '</td><td><div class="sw" style="background:' + L.barva + '"></div></td><td><div class="em"></div></td></tr>';
    }).join('');
    doPrint('<div class="pp key"><h1>🌈 ' + esc(t('kljucNaslov')) + '</h1><img src="img/liki.jpg"><table>' + rows + '</table><p style="font-size:11pt;color:#7A6A58;margin-top:4mm">○ = ' + esc(t('kljucPobarvaj')) + '</p></div>');
  }
  function printParents() {
    var url = 'raxdev-apps.github.io/rainbowfriends';
    var liki = ['rubi', 'oli', 'lulu', 'pino', 'milo', 'bruno'].map(function (id) { return '<img src="img/liki/' + id + '.png" alt="">'; }).join('');
    doPrint('<div class="pp nav">' +
      '<div class="nh"><img class="ni" src="icons/icon-192.png" alt=""><div><h1>Mavrični prijatelji</h1><p>Kako začeti · navodila za starše</p></div><img class="nq" src="' + qrSrc(0) + '" alt=""></div>' +
      '<ol class="ns">' +
      '<li><b>Odprite aplikacijo.</b> Skenirajte QR kodo desno zgoraj ali v brskalnik vpišite <u>' + url + '</u>.</li>' +
      '<li><b>Odklenite zbirko.</b> Tapnite »Imam kodo« in vpišite svojo kodo:<span class="kd">&nbsp;</span>Ena koda velja za eno napravo, za vedno.</li>' +
      '<li><b>Prenesite za uporabo brez interneta.</b> Na domači strani tapnite »Prenesi«. Potem deluje tudi v letalskem načinu.</li>' +
      '<li><b>Dodajte na začetni zaslon.</b> iPhone in iPad: v Safariju tapnite Deli → »Dodaj na začetni zaslon«. Android: tapnite »Namesti aplikacijo«.</li>' +
      '</ol>' +
      '<h2>Kaj vas čaka</h2>' +
      '<div class="nk"><div>🎧 <b>10 zgodbic</b> z glasom, vprašanjem za pogovor in naukom</div><div>🖍️ <b>10 pobarvank</b> za barvanje v aplikaciji ali tisk</div>' +
      '<div>🎲 <b>Dve igri:</b> Mavrični travnik in Spomin</div><div>⭐ <b>Album 16 nalepk</b> za vsak uspeh</div>' +
      '<div>🏅 <b>Diploma</b> z otrokovim imenom</div><div>💌 <b>Kartica za babico</b> z otrokovo pobarvanko</div></div>' +
      '<h2>Nasveti</h2>' +
      '<ul class="nt"><li>Ena zgodbica na večer je dovolj. Po pripovedi skupaj odgovorita na vprašanje za pogovor.</li>' +
      '<li>Po zgodbici naj otrok pobarva istega prijatelja – v aplikaciji ali na papirju.</li>' +
      '<li>Pod »Natisni« najdete knjigice, pobarvanke, barvni ključ, QR kode in diplomo za A4.</li>' +
      '<li>Ob menjavi telefona nam pišite s kodo in jo ponastavimo.</li></ul>' +
      '<div class="nf"><div class="nl">' + liki + '</div><p>Pomoč: janez.rakovec28@gmail.com · RAXDEV</p></div>' +
      '</div>');
  }
  function renderPrint() {
    var ok = odklenjeno();
    var items = ZG.map(function (z) {
      var free = prosto('z', z.st);
      return '<div class="pitem"><img src="' + img(z.st, 'naslovnice') + '" alt=""><div class="pt"><b>' + z.st + '. ' + esc(z.naslov[lang]) + '</b><small>' + esc(t('pZgodbica')) + '</small></div><div class="pb">' +
        (free ? '<button class="btn btn-light xs" data-ps="' + z.st + '">🖨️ ' + esc(t('natisniZgodbico')) + '</button>' + (imaPobarvanko(z.st) ? '<button class="btn btn-light xs" data-pb="' + z.st + '">🖍️</button>' : '') : '<button class="btn btn-light xs" data-act="odkleni">🔒</button>') + '</div></div>';
    }).join('');
    items += '<div class="pitem"><img src="img/liki.jpg" alt="" style="object-fit:contain"><div class="pt"><b>' + esc(t('pKljuc')) + '</b><small>' + esc(t('pKljucOpis')) + '</small></div><div class="pb"><button class="btn btn-light xs" id="pKey">🖨️ ' + esc(t('natisniZgodbico')) + '</button></div></div>';
    items += '<div class="pitem"><img src="' + qrSrc(0) + '" alt="" style="object-fit:contain;background:#fff"><div class="pt"><b>' + esc(t('pQr')) + '</b><small>' + esc(t('pQrOpis')) + '</small></div><div class="pb"><button class="btn btn-light xs" id="pQr">🖨️ ' + esc(t('natisniZgodbico')) + '</button></div></div>';
    items += '<div class="pitem"><img src="icons/icon-192.png" alt="" style="object-fit:contain;background:#fff"><div class="pt"><b>Navodila za starše</b><small>En list: kako začeti, kaj vas čaka, nasveti</small></div><div class="pb"><button class="btn btn-light xs" id="pNav">🖨️ ' + esc(t('natisniZgodbico')) + '</button></div></div>';
    $('printList').innerHTML = items;
    $('pNav').addEventListener('click', printParents);
    $('printList').querySelectorAll('[data-ps]').forEach(function (b) { b.addEventListener('click', function () { printStory(+b.dataset.ps); }); });
    $('printList').querySelectorAll('[data-pb]').forEach(function (b) { b.addEventListener('click', function () { printBW(+b.dataset.pb); }); });
    $('printList').querySelectorAll('[data-act=odkleni]').forEach(function (b) { b.addEventListener('click', openSheet); });
    $('pKey').addEventListener('click', printKey);
    $('pQr').addEventListener('click', printQR);
    if (window.MP_DIPLOMA) window.MP_DIPLOMA.refresh(ok);
  }

  /* ================= BREZ INTERNETA ================= */
  var swOk = 'serviceWorker' in navigator && !!window.caches;
  if (swOk) navigator.serviceWorker.register('sw.js').catch(function () { swOk = false; });
  function offList() {
    var out = [], langs = ['sl'], l = zvokJezik();
    if (langs.indexOf(l) < 0) langs.push(l);
    langs.forEach(function (lg) { for (var i = 1; i <= 10; i++) out.push(audioUrl(i, lg)); });
    for (var i = 1; i <= 10; i++) { out.push(img(i, 'naslovnice')); if (imaPobarvanko(i)) out.push(img(i, 'pobarvanke')); }
    out.push('img/liki.jpg', 'img/diploma.jpg');
    return out;
  }
  var downloading = false;
  function refreshOffline() {
    if (!odklenjeno()) return;
    if (!swOk) { $('offState').textContent = t('offBrezSW'); $('btnDownload').classList.add('hidden'); return; }
    if (downloading) return;
    var list = offList();
    Promise.all(list.map(function (u) { return caches.match(u).then(function (r) { return !!r; }); })).then(function (res) {
      var n = res.filter(Boolean).length, full = n === list.length;
      var audN = res.slice(0, 10).filter(Boolean).length;
      $('offState').textContent = full ? t('offPripravljeno') : (n ? t('offDelno', { n: audN, m: 10 }) : t('offManjka'));
      $('btnDownload').querySelector('span').textContent = full ? t('prenesiZnova') : t('prenesi');
      $('btnDownload').classList.toggle('btn-blue', !full); $('btnDownload').classList.toggle('btn-light', full);
      $('offCard').style.borderColor = full ? '#8CE99A' : '#FFE8A3';
      $('footState').textContent = full ? '✓ offline' : '';
    });
  }
  $('btnDownload').addEventListener('click', function () {
    if (!swOk || downloading) return;
    downloading = true;
    var list = offList(), done = 0, failed = 0, bar = $('offBar').querySelector('i');
    $('btnDownload').disabled = true; $('offBar').classList.remove('hidden');
    function upd() { bar.style.width = Math.round(done / list.length * 100) + '%'; $('offState').textContent = t('offTece', { n: done, m: list.length }); }
    upd();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    var shell = navigator.serviceWorker.ready.then(function (reg) { if (reg.active) reg.active.postMessage({ tip: 'POSODOBI_LUPINO' }); }).catch(function () {});
    caches.open(CONFIG.cacheZvok).then(function (c) {
      var i = 0;
      function next() {
        if (i >= list.length) return Promise.resolve();
        var u = list[i++];
        return fetch(u, { cache: 'reload' }).then(function (r) { if (!r.ok) throw new Error(r.status); return c.put(u, r); })
          .catch(function () { failed++; }).then(function () { done++; upd(); return next(); });
      }
      return Promise.all([next(), next(), next()]);
    }).then(function () { return shell; }).then(function () {
      downloading = false; $('btnDownload').disabled = false;
      setTimeout(function () { $('offBar').classList.add('hidden'); bar.style.width = 0; }, 600);
      if (failed) $('offState').textContent = t('offNapaka'); else refreshOffline();
    });
  });
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = window.navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  if (isIOS && !standalone) $('iosCard').classList.remove('hidden');
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; $('btnInstall').classList.remove('hidden'); });
  $('btnInstall').addEventListener('click', function () { if (!installEvt) return; installEvt.prompt(); installEvt.userChoice.finally(function () { installEvt = null; $('btnInstall').classList.add('hidden'); }); });

  /* ================= ODKLEP: 1 koda = 1 naprava ================= */
  var lastMsg = null, busy = false;
  function lockMsg(k, cls) { lastMsg = k ? [k, cls] : null; var el = $('lockMsg'); el.textContent = k ? t(k) : ''; el.className = 'msg ' + (cls || ''); }
  function openSheet() {
    if (odklenjeno()) return;
    $('lnkBuy2').href = CONFIG.kupiUrl;
    $('sheet').classList.remove('hidden');
    $('testBadge').classList.toggle('hidden', !CONFIG.testniNacin);
    lockMsg(null);
    setTimeout(function () { try { $('codeIn').focus(); } catch (e) {} }, 80);
  }
  function closeSheet() { $('sheet').classList.add('hidden'); if (location.hash === '#odkleni') { try { history.replaceState(null, '', location.pathname + '#domov'); } catch (e) {} } }
  window.MP_OPEN_SHEET = openSheet;
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-act=odkleni]'); if (a) { e.preventDefault(); openSheet(); } });
  $('sheetX').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', function (e) { if (e.target === $('sheet')) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  $('codeIn').addEventListener('input', function () { var v = this.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (v !== this.value) this.value = v; });
  $('codeIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnUnlock').click(); });

  function aktivirajNaStrezniku(koda) {
    if (CONFIG.testniNacin) {
      if (koda === CONFIG.testnaKoda) return Promise.resolve({ status: 'ok' });
      if (window.MP_ADMIN && MP_ADMIN.demoAktiviraj) return Promise.resolve(MP_ADMIN.demoAktiviraj(koda, deviceId));
    }
    return fetch(CONFIG.supabaseUrl + '/rest/v1/rpc/mp_aktiviraj_kodo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: CONFIG.supabaseKey, Authorization: 'Bearer ' + CONFIG.supabaseKey },
      body: JSON.stringify({ p_koda: koda, p_naprava: deviceId })
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j && j.message); return j; }); });
  }
  $('btnUnlock').addEventListener('click', function () {
    var koda = $('codeIn').value.trim().toUpperCase();
    if (!koda) return lockMsg('vpisiKodo', 'err');
    if (busy) return;
    busy = true; $('btnUnlock').disabled = true; lockMsg('preverjam', '');
    aktivirajNaStrezniku(koda).then(function (res) {
      var st = (res && res.status) || 'napaka';
      if (st === 'ok') {
        ls('mp_aktivacija', JSON.stringify({ ok: true, koda: koda, naprava: deviceId, cas: new Date().toISOString() }));
        lockMsg('st_ok', 'ok'); toast(t('st_ok'));
        setTimeout(function () { closeSheet(); render(); }, 900);
      } else lockMsg('st_' + (['neveljavna', 'porabljena'].indexOf(st) >= 0 ? st : 'napaka'), 'err');
    }).catch(function () { lockMsg('napakaPovezava', 'err'); })
      .finally(function () { busy = false; $('btnUnlock').disabled = false; });
  });

  /* ================= RX račun (neobvezno, za povezavo z RX Portal / RX HQ) ================= */
  var w = 0;
  (function waitRX() {
    if (window.RXCloud) {
      var fb = $('rxFallback'); if (fb) fb.remove();
      try { RXCloud.init({ app: 'mavricni-prijatelji', keys: ['mp_jezik', 'mp_poslusano', 'mp_dosezki', 'mp_spomin_best'], mount: '#rxSlot', lang: 'sl', theme: 'light', compact: window.innerWidth < 640 }); } catch (e) {}
      if (window.MP_ADMIN) MP_ADMIN.rxReady();
    } else if (w++ < 40) setTimeout(waitRX, 150);
  })();

  $('rxFallback').addEventListener('click', function () {
    toast(navigator.onLine ? 'Google prijava deluje na raxdev-apps.github.io/rainbowfriends' : 'Za prijavo z Google potrebuješ internet.');
  });
  window.MP_APP = { avatar: avatar, liki: LIKI, t: t, lang: function () { return lang; }, odklenjeno: odklenjeno, prosto: prosto, imaPobarvanko: imaPobarvanko, render: render, config: CONFIG, zg: ZG, img: img };

  document.addEventListener('DOMContentLoaded', function () {});
  // zagon, ko so naloženi še moduli za barvanje in admin
  window.addEventListener('load', function () { if (lastMsg) lockMsg(lastMsg[0], lastMsg[1]); });
  window.MP_START = function () { applyLang(); window.addEventListener('online', refreshOffline); };
})();
