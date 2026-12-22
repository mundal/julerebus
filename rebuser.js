// Alle rebusene. Hver av dem er et hus i gata. Legg nye til nederst, så blir den siste vist først.
//
// nr        husnummeret, også adressen: #nr-1
// lagring   navnet fremgangen lagres under i nettleseren. Må være unikt, og må ikke endres senere
// vegg      fargen på huset
// oppgaver  ett vindu hver. Bokstaven man vinner er nummer `hent` i svaret, talt fra 1
// løsning   ordet som åpner døra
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
];
