# 🌈 Mavrični prijatelji · by RAXDEV

Digitalna otroška zbirka: 10 zvočnih zgodbic (digitalne knjigice), pobarvanke za barvanje v aplikaciji in tisk na A4, družabna igra »Pot skozi Mavrični travnik«, barvni ključ in diploma. Deluje brez interneta (PWA) na telefonu, tablici in računalniku.

**Stran:** https://raxdev-apps.github.io/rainbowfriends/

## Dostop
- Brezplačno: zgodbica 1, pobarvanka 1, barvni ključ in prva vrsta igre.
- Celotna zbirka: aktivacijska koda – 1 nakup = 1 koda = 1 naprava, za vedno.
- Admin za kode: `#admin` (Google prijava, samo e-pošte iz tabele `mp_admini`).

## Struktura
- `index.html` – predstran, knjigice, barvanje, tisk, admin
- `mavricni_travnik.html` – družabna igra + nagradna pobarvanka
- `js/app.js` – nastavitve (`CONFIG`), usmerjanje, predvajalnik, tisk, odklep
- `js/barvanje.js`, `js/admin.js`, `js/predstran.js`
- `audio/sl/01–10.mp3`, `img/naslovnice`, `img/pobarvanke`
- `sw.js` – offline predpomnjenje (ob spremembah povečaj `VERZIJA`)

Supabase: projekt »raxdev«, tabeli `mp_kode`, `mp_admini`, funkcije `mp_aktiviraj_kodo`, `mp_admin_*`.
