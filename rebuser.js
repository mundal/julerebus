// Alle rebusene. Hver av dem er et hus i gata. Legg nye til nederst, så blir den siste vist først.
//
// nr        husnummeret, også adressen: #nr-1
// lagring   navnet fremgangen lagres under i nettleseren. Må være unikt, og må ikke endres senere
// vegg      fargen på huset
// oppgaver  ett vindu hver. Bokstaven man vinner er nummer `hent` i svaret, talt fra 1
// løsning   ordet som åpner døra
// dør       fargen på døra (valgfri)
// regler, spørsmål   egne tekster for huset (valgfrie)
// type, ord          sjanger og ordlengder, for oppgaver der svaret er en tittel (valgfrie)
// fasit     hash av svarene i rekkefølge, med løsningsordet til slutt: await hash('SVARET')

const hjul = `<svg viewBox="0 0 60 60" aria-label="Bilde"><circle cx="30" cy="30" r="25" fill="#f3f5ff" stroke="#161f5c" stroke-width="8"/><g stroke="#161f5c" stroke-width="3"><path d="M30 8v44M8 30h44M14.500 14.500l31 31M45.500 14.500l-31 31"/></g><circle cx="30" cy="30" r="5.500" fill="#d23b33"/></svg>`;

const gate = [
  {
    nr: 1,
    lagring: 'julerebus-2026',
    vegg: '#26379a',
    oppgaver: [
      { biter: [{ bilde: '🎂' }, { bilde: '👨' }], antall: 8, hent: 4,
        hint: ['Den bakes før jul og har to bein.', 'KAKE + MANN'] },
      { biter: [{ tekst: 'LU' }, { bilde: '🍵' }, { bilde: '🐟' }], antall: 8, hent: 5,
        hint: ['Serveres gjerne med bacon og ertestuing.', 'LU + TE + FISK'] },
      { biter: [{ tekst: 'N' }, { bilde: '🍦' }, { bilde: '👀' }], antall: 5, hent: 5,
        hint: ['Han vil ha grøt på låven.', 'N + IS + SE'] },
      { biter: [{ bilde: hjul, regel: '− H' }, { tekst: 'E' }, { bilde: '3' }], antall: 7, hent: 2,
        hint: ['Det står i stua og drysser.', 'HJUL uten H + E + TRE'] },
      { biter: [{ bilde: '🥬', regel: 'Å → A' }, { bilde: '🦆🦆', flere: true }], antall: 8, hent: 6,
        hint: ['Har gjerne 24 luker.', 'KÅL med A i stedet for Å + ENDER'] },
      { biter: [{ bilde: '🚀🪐', flere: true }, { bilde: hjul, regel: '− H' }], antall: 6, hent: 4,
        hint: ['Dagene mellom jul og nyttår.', 'ROM + HJUL uten H'] },
      { biter: [{ tekst: 'GL' }, { bilde: '🏝️', regel: '− Y' }, { bilde: '🥚', regel: '− E' }], antall: 5, hent: 2,
        hint: ['Drikkes varm, med rosiner og mandler.', 'GL + ØY uten Y + EGG uten E'] },
      { biter: [{ bilde: '🌧️', regel: 'G → I' }, { tekst: 'S' }, { bilde: '🐻🦊', flere: true }], antall: 8, hent: 8,
        hint: ['En av dem er kjent for den røde nesa si.', 'REGN med I i stedet for G + S + DYR'] },
    ],
    løsning: { antall: 8, hint: ['Første bokstav er J.', 'Ønsket som ringes inn klokka fem på julaften.'] },
    fasit: [
      'a4d4041617a0e4aea0aedd76e051c5803d4528f1bcf81edf867e419447e3cba8',
      'cc374e5770be2a9b90feec692fe537552f5228218c75260a383ccbbaa88de050',
      'dd49b1fe4b983ca4b05286ea8af6b75520eab9b1267695977fce5f000551c2f4',
      'c30e68486bff5361a77ea163415ad495d5fc9350013e19101f85e0b89ea37c4a',
      '547a1fae08dd79d1fb8e2641cc8eb6d513cb2c650fd6d6b6d10a1e02b14850eb',
      'ca7965e491ef582bf44d43927007f1542bf985f81ba20c2a5d7d5e6caff47e22',
      'bda7aa7cb07964fe16397ab1b86217aa8de74a88a66450a7a4e321c38078a02d',
      '944a288da07917773f581e928d8424ad97d83190b7857244e21ad4cd4b551159',
      '10a0e055c4ed40916657e3746c1c1aca7f1f8b46c7cdb37d4ff94bddef07b290',
    ],
  },
  {
    nr: 2,
    lagring: 'julerebus-2026-2',
    vegg: '#9c2830',
    dør: '#26379a',
    regler: 'Hvert vindu skjuler en film, en sang eller et TV-program til jul. Finn tittelen, så tennes lyset og du får en bokstav. Bokstavene blir ordet som åpner døra.',
    spørsmål: 'Hva heter den?',
    oppgaver: [
      { type: 'Sang', biter: [{ bilde: '🦌' }, { bilde: '🔴' }, { bilde: '👃' }], ord: [6, 2, 3, 2, 5], hent: 2,
        hint: ["Handler om et reinsdyr som ble ertet, men fikk den viktigste jobben.","Første ord er et navn: RUDOLF …"] },
      { type: 'Film', biter: [{ bilde: '🐻‍❄️' }, { bilde: '🚂' }], ord: [15], hent: 8,
        hint: ["Et tog kommer for å hente barn på julaften.","Ett langt ord. Det begynner med POLAR …"] },
      { type: 'Sang', biter: [{ bilde: '😋' }, { bilde: '🌍' }], ord: [6, 2, 6], hent: 3,
        hint: ["En salme mange synger stående i kirken på julaften.","Et annet ord for god, og et annet ord for kloden: DEILIG …"] },
      { type: 'Film', biter: [{ bilde: '👦' }, { bilde: '🏠' }], ord: [5, 6], hent: 3,
        hint: ["Familien drar på ferie og glemmer Kevin.","ALENE …"] },
      { type: 'TV-serie', biter: [{ bilde: '🎄' }, { bilde: '🔵' }, { bilde: '⛰️' }], ord: [3, 1, 8], hent: 3,
        hint: ["En julekalender om nisser i fjellet.","JUL I …"] },
      { type: 'Sang', biter: [{ bilde: '🐭' }, { bilde: '🎶' }], ord: [8], hent: 3,
        hint: ["Alf Prøysen skrev den, og feller må man passe seg for.","Dyret pluss et annet ord for sang."] },
      { type: 'TV-serie', biter: [{ bilde: '🎄' }, { bilde: '👞' }, { bilde: '🔨' }, { bilde: '🏘️' }], ord: [3, 1, 12], hent: 11,
        hint: ["En julekalender der hovedpersonen reparerer sko.","JUL I …"] },
      { type: 'TV-program', biter: [{ bilde: '👵' }, { bilde: '🥂' }, { bilde: '🐯' }, { bilde: '🤵' }], ord: [9, 2, 11], hent: 6,
        hint: ["Vises på TV på lille julaften, og et tigerskinn er i veien.","Hun er adelig, og han serverer: GREVINNEN OG …"] },
    ],
    løsning: { antall: 8, hint: ['Første bokstav er N.', 'Rød og myk, gjerne med en dusk i enden.'] },
    // Flere hasher på samme oppgave betyr at alle svarene godtas
    fasit: [
      ['880a962d9c04f861d51b2af73ac04d189eb70e5dd55796181f31e51929bd4865', 'e30b1fe6b958750196c877813fef83b3188c5d44057ab3d4c0c89e338ae7112a', '6c986758f8e3c688f61c672ae4b11a03870297d21b9afd0de606be3ea9ac7947', '5b2dfd13db18edcfddb7a90697d228ccd59d4f9da5878e32e4182f9facef35cc', '4b9fb73574896d2673836fe7c2a2529f112ee5c4ea8dbb088c0f8ac390899b37', 'bd75004a6990e068ae376e2de8ebc6eb9213e3a807347603d1f72f8df31ed9eb'],
      '8de9c0f46405bd6fa20a0213946511dec67a68b2d21bc1951f746beff07667a1',
      'e33cb04eb258675baf7f7795335d180050c7ded9c16fd8ccbab10a084d841078',
      'b21232e6c8cb88c54519869ab4aa50725aae1ce98f7fb79bde44d6fe78be445f',
      '79881fee7aa861d1459f395dc2a83da781fc2670d950f2d524f6cee83f12dcf6',
      ['30ba12d175f57054d887af975e76fc54943f5812d2389a760990bfbee4e5910d', '12ab973ab3f416c0505249e0c300fd2947055307178ad973194f510a825a8680'],
      'e543cb63789818b4ffd6106d283b2148228c6d9f2035a664eb46e4869e24a5b0',
      '6370b48846bb8e216237389298b0499bdedab487fc12e97e48269d70c313cfc3',
      '3b29fc2639db1f818b470e4446268ceebc96878ba091d72b41272dd9f7415cc9',
    ],
  },
  {
    nr: 3,
    lagring: 'julerebus-2026-nr3',
    vegg: '#1f5a48',
    regler: 'Pakkene er blandet sammen! Åpne et vindu og finn ut hvem som skal ha hvilken pakke. Forbokstaven til den som får pakken med stjerne, er bokstaven din. De åtte bokstavene blir ordet som åpner døra.',
    oppgaver: [
      { folk: ['Kari', 'Ida', 'Noah'], hent: 1, stjerne: 1,
        pakker: [['rød', 'firkantet', 'gul'], ['lilla', 'rund', 'gul'], ['grønn', 'rund', 'rød']],
        tråder: [['sløyfe', 'Ida', 'rød'], ['venstre', 'Noah', 'Kari']] },
      { folk: ['Mia', 'Anna', 'Tor'], hent: 1, stjerne: 2,
        pakker: [['rosa', 'firkantet', 'rød'], ['lilla', 'trekantet', 'gul'], ['gul', 'trekantet', 'hvit']],
        tråder: [['venstre', 'Tor', 'Anna'], ['form', 'Mia', 'firkantet']] },
      { folk: ['Lars', 'Jonas', 'Siri', 'Odd'], hent: 1, stjerne: 1,
        pakker: [['rød', 'firkantet', 'gul'], ['grønn', 'rund', 'hvit'], ['blå', 'trekantet', 'rød'], ['lilla', 'firkantet', 'gul']],
        tråder: [['vedFarge', 'Jonas', 'grønn'], ['venstre', 'Lars', 'Siri'], ['likForm', 'Odd', 'Siri']] },
      { folk: ['Emil', 'Brage', 'Sara', 'Vera'], hent: 1, stjerne: 2,
        pakker: [['rosa', 'trekantet', 'hvit'], ['blå', 'firkantet', 'rød'], ['grønn', 'trekantet', 'gul'], ['gul', 'firkantet', 'hvit']],
        tråder: [['ikkeForm', 'Emil', 'firkantet'], ['ikkeSløyfe', 'Brage', 'hvit'], ['venstre', 'Vera', 'Sara'], ['ved', 'Emil', 'Sara']] },
      { folk: ['Petter', 'Tom', 'Nora', 'Ruth'], hent: 1, stjerne: 0,
        pakker: [['lilla', 'firkantet', 'hvit'], ['rød', 'trekantet', 'hvit'], ['gul', 'rund', 'rød'], ['blå', 'trekantet', 'rød']],
        tråder: [['vedFarge', 'Nora', 'gul'], ['ikkeEnde', 'Ruth'], ['venstre', 'Petter', 'Tom'], ['ikkeSløyfe', 'Ruth', 'rød']] },
      { folk: ['Knut', 'Maja', 'Ola', 'Berit', 'Finn'], hent: 1, stjerne: 4,
        pakker: [['blå', 'rund', 'hvit'], ['gul', 'firkantet', 'hvit'], ['rosa', 'rund', 'rød'], ['lilla', 'firkantet', 'hvit'], ['rød', 'firkantet', 'gul']],
        tråder: [['ved', 'Maja', 'Ola'], ['ende', 'Ola'], ['vedFarge', 'Berit', 'gul'], ['venstre', 'Maja', 'Knut'], ['ikkeEnde', 'Finn']] },
      { folk: ['Erik', 'Hanna', 'Jens', 'Thea', 'Unni'], hent: 1, stjerne: 1,
        pakker: [['grønn', 'firkantet', 'rød'], ['lilla', 'rund', 'hvit'], ['rosa', 'trekantet', 'hvit'], ['blå', 'trekantet', 'rød'], ['rød', 'trekantet', 'hvit']],
        tråder: [['venstre', 'Hanna', 'Jens'], ['ikkeForm', 'Unni', 'firkantet'], ['vedFarge', 'Thea', 'blå'], ['likSløyfe', 'Erik', 'Jens'], ['ende', 'Jens']] },
      { folk: ['Kaia', 'Truls', 'Astrid', 'Nils', 'Vigdis', 'Simen'], hent: 1, stjerne: 1,
        pakker: [['grønn', 'firkantet', 'gul'], ['blå', 'trekantet', 'rød'], ['lilla', 'rund', 'rød'], ['gul', 'rund', 'rød'], ['rosa', 'rund', 'hvit'], ['rød', 'rund', 'hvit']],
        tråder: [['ende', 'Vigdis'], ['ikkeForm', 'Nils', 'trekantet'], ['likForm', 'Astrid', 'Vigdis'], ['ikkeSløyfe', 'Kaia', 'hvit'], ['venstre', 'Astrid', 'Truls'], ['mellom', 'Truls', 'Kaia', 'Simen']] },
    ],
    løsning: { antall: 8, hint: ['Første bokstav er P.', 'Noe man gjør på juletrefest, gjerne med terning.'] },
    // Bare døra. Fasiten i vinduene følger av ledetrådene
    fasit: ['68dc97f6848e85d7a047552b25a00557cd238bc4eaaba484e2d7abf381235bb5'],
  },
];
