/* Mavrični prijatelji · podatki zgodbic (SL / EN / DE)
   Slovenska besedila pripovedi so v js/besedila-sl.js (enaka kot za ElevenLabs). */
window.MP_LIKI = {
  rubi:  { ime: 'Rubi',  barva: '#E53935', zival: { sl: 'pikapolonica', en: 'ladybug', de: 'Marienkäfer' } },
  oli:   { ime: 'Oli',   barva: '#F57C00', zival: { sl: 'lisiček', en: 'fox', de: 'Fuchs' } },
  lulu:  { ime: 'Lulu',  barva: '#FBC02D', zival: { sl: 'račka', en: 'duck', de: 'Ente' } },
  pino:  { ime: 'Pino',  barva: '#43A047', zival: { sl: 'žabec', en: 'frog', de: 'Frosch' } },
  milo:  { ime: 'Milo',  barva: '#1E88E5', zival: { sl: 'ptiček', en: 'bird', de: 'Vogel' } },
  bruno: { ime: 'Bruno', barva: '#795548', zival: { sl: 'medvedek', en: 'bear', de: 'Bär' } }
};

var VSI = ['rubi', 'oli', 'lulu', 'pino', 'milo', 'bruno'];

window.MP_ZGODBE = [
  { st: 1, barva: '#E53935', liki: VSI, trajanje: 114,
    naslov: { sl: 'Mavrični krog na travniku', en: 'Rainbow Circle on the Meadow', de: 'Regenbogenkreis auf der Wiese' },
    nauk: { sl: 'Raznolikost in prijateljstvo', en: 'Diversity and friendship', de: 'Vielfalt und Freundschaft' },
    vprasanje: {
      sl: 'Katera živalica in katera barva iz Mavričnega kroga ti je danes najbolj všeč?',
      en: 'Which animal and which colour from the Rainbow Circle do you like best today?',
      de: 'Welches Tier und welche Farbe aus dem Regenbogenkreis gefällt dir heute am besten?' } },
  { st: 2, barva: '#F57C00', liki: ['oli', 'bruno'], trajanje: 93,
    naslov: { sl: 'Modra kapa in trije želodi', en: 'Blue Cap and Three Acorns', de: 'Blaue Mütze und drei Eicheln' },
    nauk: { sl: 'Deljenje in prijaznost', en: 'Sharing and kindness', de: 'Teilen und Freundlichkeit' },
    vprasanje: {
      sl: 'Se spomniš, koliko rdečih želodov je našel Oli? In kako lepo je, kadar nekaj delimo s prijateljem?',
      en: 'Do you remember how many red acorns Oli found? And how nice is it to share something with a friend?',
      de: 'Weißt du noch, wie viele rote Eicheln Oli gefunden hat? Und wie schön ist es, mit einem Freund zu teilen?' } },
  { st: 3, barva: '#43A047', liki: ['pino', 'rubi'], trajanje: 92,
    naslov: { sl: 'Pino in velik skok čez potok', en: 'Pino’s Big Leap Across the Brook', de: 'Pinos großer Sprung über den Bach' },
    nauk: { sl: 'Pogum in vztrajnost', en: 'Courage and perseverance', de: 'Mut und Ausdauer' },
    vprasanje: {
      sl: 'Je kdaj tudi tebe česa malo strah? Kateri majhen korak ti lahko pomaga, da ti vseeno uspe?',
      en: 'Are you ever a little scared of something? Which small step could help you do it anyway?',
      de: 'Hast du manchmal ein bisschen Angst? Welcher kleine Schritt hilft dir, es trotzdem zu schaffen?' } },
  { st: 4, barva: '#E53935', liki: ['oli', 'lulu'], trajanje: 92,
    naslov: { sl: 'Kdo je pojedel rdeče jagode?', en: 'Who Ate the Red Berries?', de: 'Wer hat die roten Erdbeeren gegessen?' },
    nauk: { sl: 'Iskrenost in opravičilo', en: 'Honesty and saying sorry', de: 'Ehrlichkeit und Entschuldigung' },
    vprasanje: {
      sl: 'Zakaj je včasih težko povedati resnico, ko naredimo napako … in kako se počutimo potem, ko jo vseeno priznamo?',
      en: 'Why is it sometimes hard to tell the truth after a mistake … and how do we feel once we admit it?',
      de: 'Warum ist es manchmal schwer, nach einem Fehler die Wahrheit zu sagen … und wie fühlen wir uns, wenn wir ihn zugeben?' } },
  { st: 5, barva: '#FBC02D', liki: ['lulu', 'bruno'], trajanje: 83,
    naslov: { sl: 'Lulujina pospravljena hiška', en: 'Lulu’s Tidy House', de: 'Lulus aufgeräumtes Haus' },
    nauk: { sl: 'Pospravljanje in sodelovanje', en: 'Tidying up together', de: 'Aufräumen und Zusammenarbeit' },
    vprasanje: {
      sl: 'Kako pa ti najraje pospraviš svoje igrače … po barvah ali morda z glasbo?',
      en: 'How do you like to tidy your toys … by colour, or maybe with music?',
      de: 'Wie räumst du deine Spielsachen am liebsten auf … nach Farben oder vielleicht mit Musik?' } },
  { st: 6, barva: '#1E88E5', liki: ['pino', 'milo', 'rubi'], trajanje: 93,
    naslov: { sl: 'Tihi gozdni koncert', en: 'Quiet Forest Concert', de: 'Leises Waldkonzert' },
    nauk: { sl: 'Poslušanje drug drugega', en: 'Listening to each other', de: 'Einander zuhören' },
    vprasanje: {
      sl: 'Kateri inštrument bi ti najraje zaigral na gozdnem koncertu … rumen boben, rdeč zvonec ali zeleno piščalko?',
      en: 'Which instrument would you play at the forest concert … the yellow drum, the red bell or the green whistle?',
      de: 'Welches Instrument würdest du beim Waldkonzert spielen … die gelbe Trommel, die rote Glocke oder die grüne Flöte?' } },
  { st: 7, barva: '#795548', liki: ['bruno', 'oli', 'lulu'], trajanje: 80,
    naslov: { sl: 'Deževno popoldne v brlogu', en: 'Rainy Afternoon in the Den', de: 'Regennachmittag in der Höhle' },
    nauk: { sl: 'Domišljija in prilagodljivost', en: 'Imagination and flexibility', de: 'Fantasie und Flexibilität' },
    vprasanje: {
      sl: 'Kaj pa ti najraje počneš, ko zunaj dežuje? Si že kdaj naredil šotor iz odeje?',
      en: 'What do you like to do when it rains outside? Have you ever built a blanket tent?',
      de: 'Was machst du am liebsten, wenn es draußen regnet? Hast du schon mal ein Deckenzelt gebaut?' } },
  { st: 8, barva: '#43A047', liki: ['pino', 'bruno'], trajanje: 87,
    naslov: { sl: 'Seme, ki ni zraslo takoj', en: 'The Seed That Didn’t Grow Right Away', de: 'Der Samen, der nicht sofort wuchs' },
    nauk: { sl: 'Potrpežljivost in skrb', en: 'Patience and care', de: 'Geduld und Fürsorge' },
    vprasanje: {
      sl: 'Kaj misliš, kaj vse potrebuje majhno seme, da zraste v veliko rumeno sončnico?',
      en: 'What do you think a tiny seed needs to grow into a big yellow sunflower?',
      de: 'Was braucht ein kleiner Samen wohl, um zu einer großen gelben Sonnenblume zu werden?' } },
  { st: 9, barva: '#1E88E5', liki: ['rubi', 'milo'], trajanje: 78,
    naslov: { sl: 'Hvala, pridna soseda', en: 'Thank You, Kind Neighbor', de: 'Danke, liebe Nachbarin' },
    nauk: { sl: 'Hvaležnost – prosim in hvala', en: 'Gratitude – please and thank you', de: 'Dankbarkeit – bitte und danke' },
    vprasanje: {
      sl: 'Komu bi ti danes rad rekel hvala … in za kaj?',
      en: 'Who would you like to say thank you to today … and for what?',
      de: 'Wem möchtest du heute Danke sagen … und wofür?' } },
  { st: 10, barva: '#3949AB', liki: VSI, trajanje: 79,
    naslov: { sl: 'Lahko noč, Mavrični travnik', en: 'Good Night, Rainbow Meadow', de: 'Gute Nacht, Regenbogenwiese' },
    nauk: { sl: 'Miren večer in spanec', en: 'A calm evening and sleep', de: 'Ein ruhiger Abend und Schlaf' },
    vprasanje: {
      sl: 'Katera ena lepa stvar se ti je danes zgodila, da jo lahko vzameš s seboj v sanje?',
      en: 'What is one nice thing that happened today that you can take with you into your dreams?',
      de: 'Welche schöne Sache ist dir heute passiert, die du mit in deine Träume nehmen kannst?' } }
];
