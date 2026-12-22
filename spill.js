// Rebusene. Bokstaven man vinner er bokstav nummer `hent` i svaret (talt fra 1).
const hjul = `<svg viewBox="0 0 60 60" aria-label="Bilde"><circle cx="30" cy="30" r="25" fill="#f3f5ff" stroke="#161f5c" stroke-width="8"/><g stroke="#161f5c" stroke-width="3"><path d="M30 8v44M8 30h44M14.500 14.500l31 31M45.500 14.500l-31 31"/></g><circle cx="30" cy="30" r="5.500" fill="#d23b33"/></svg>`;

const rebuser = [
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
];
const løsning = { antall: 8, hint: ['Første bokstav er J.', 'Ønsket som ringes inn klokka fem på julaften.'] };

const fasit = [
  'a4d4041617a0e4aea0aedd76e051c5803d4528f1bcf81edf867e419447e3cba8',
  'cc374e5770be2a9b90feec692fe537552f5228218c75260a383ccbbaa88de050',
  'dd49b1fe4b983ca4b05286ea8af6b75520eab9b1267695977fce5f000551c2f4',
  'c30e68486bff5361a77ea163415ad495d5fc9350013e19101f85e0b89ea37c4a',
  '547a1fae08dd79d1fb8e2641cc8eb6d513cb2c650fd6d6b6d10a1e02b14850eb',
  'ca7965e491ef582bf44d43927007f1542bf985f81ba20c2a5d7d5e6caff47e22',
  'bda7aa7cb07964fe16397ab1b86217aa8de74a88a66450a7a4e321c38078a02d',
  '944a288da07917773f581e928d8424ad97d83190b7857244e21ad4cd4b551159',
  '10a0e055c4ed40916657e3746c1c1aca7f1f8b46c7cdb37d4ff94bddef07b290',
];
const farger = ['#ffc163', '#ff9f7a', '#ffe2a0', '#f7a8c4', '#ffe2a0', '#ffb04d', '#f7a8c4', '#ffd488'];

const rens = s => s.toLocaleUpperCase('nb').normalize('NFC').replace(/[^A-ZÆØÅ]/g, '');
async function hash(s) {
  const data = new TextEncoder().encode('heimekontoret-2026:' + rens(s));
  const sum = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(sum)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Fremgangen lagres i nettleseren, så man kan lukke siden og fortsette senere
const NØKKEL = 'julerebus-2026';
const tom = () => ({ svar: Array(rebuser.length).fill(null), ferdig: false, hint: {} });
let status = tom();
try { status = { ...tom(), ...JSON.parse(localStorage.getItem(NØKKEL)) }; } catch {}
const lagre = () => { try { localStorage.setItem(NØKKEL, JSON.stringify(status)); } catch {} };

const $ = s => document.querySelector(s);
const fasade = $('.fasade');
const boks = $('dialog');
const skjema = $('form');
const felt = $('#svar');
const melding = $('.melding');
const hintknapp = $('.hint');
const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bokstav = i => status.svar[i]?.[rebuser[i].hent - 1];
const antallLøst = () => status.svar.filter(Boolean).length;

// Huset
const vinduer = rebuser.map((_, i) => {
  const v = document.createElement('button');
  v.className = 'vindu';
  v.innerHTML = `<span class="glass" style="--farge:${farger[i]}"><span class="rom">
    <i class="bak"></i><i class="v"></i><i class="h"></i><i class="g"></i><i class="t"></i>
    <span class="ting"><span></span></span></span></span>`;
  v.onclick = () => åpne(i);
  fasade.append(v);
  return v;
});
const gran = `<svg class="gran" viewBox="0 0 100 130" aria-hidden="true"><path fill="#1a2568" d="M50 6 76 48H64l22 36H70l24 38H6l24-38H14l22-36H24z"/>
  <g><circle class="pynt" cx="50" cy="30" r="4"/><circle class="pynt" cx="40" cy="62" r="4"/><circle class="pynt" cx="62" cy="76" r="4"/><circle class="pynt" cx="34" cy="102" r="4"/></g></svg>`;
fasade.insertAdjacentHTML('beforeend', `${gran}<button class="dør">
  <svg viewBox="0 0 100 160" aria-hidden="true" preserveAspectRatio="xMidYMax slice"><path fill="#9c6a35" d="M0 138h100v22H0z"/><path fill="#7c4f28" d="M52 128h10v14H52z"/><path fill="#1f6b4f" d="M57 44 74 76H66l16 28H72l16 28H26l16-28H32l16-28H40z"/><g fill="#ffe2a0"><circle cx="57" cy="70" r="3"/><circle cx="48" cy="96" r="3"/><circle cx="67" cy="112" r="3"/></g><path fill="#d23b33" d="M57 34l3 7 7 .5-5.500 4.500 2 7-6.500-4-6.500 4 2-7-5.500-4.500 7-.5z"/></svg>
  <span class="blad"><svg viewBox="0 0 100 160" aria-hidden="true" preserveAspectRatio="none"><path fill="#b02d27" d="M14 88h72v58H14z"/><circle cx="50" cy="46" r="22" fill="none" stroke="#1f6b4f" stroke-width="11"/><path fill="#ffe2a0" d="M50 62l-13 10V56zM50 62l13 10V56z"/><circle cx="88" cy="82" r="4" fill="#ffc163"/></svg></span></button>${gran}`);
const dør = $('.dør');
dør.onclick = () => åpne('dør');

function vis() {
  const n = antallLøst();
  vinduer.forEach((v, i) => {
    const b = bokstav(i);
    v.classList.toggle('løst', !!b);
    v.querySelector('.ting span').textContent = b || i + 1;
    v.setAttribute('aria-label', b ? `Rebus ${i + 1}, løst. Bokstaven er ${b}` : `Rebus ${i + 1}, ikke løst`);
  });
  document.querySelectorAll('.pynt').forEach((p, i) => p.classList.toggle('på', i < n));
  dør.classList.toggle('åpen', status.ferdig);
  dør.setAttribute('aria-label', status.ferdig ? 'Døra er åpen' : 'Døra, skriv inn løsningsordet');
  $('#nullstill').hidden = !n;
  if (status.ferdig) $('#status').textContent = 'Døra er åpen. God jul fra Heimekontoret!';
  else if (n === rebuser.length) $('#status').textContent = 'Alle lysene er tent. Stokk om på bokstavene, og trykk på døra når du har ordet.';
  else if (n) $('#status').textContent = `${n} av ${rebuser.length} rebuser er løst. Bokstavene i vinduene blir ordet som åpner døra.`;
}

// Dialogen
let aktiv = null;
let feil = false;

const tegnBit = b => b.tekst
  ? `<div class="bit"><span class="bilde">${b.tekst}</span></div>`
  : `<div class="bit"><span class="bilde${b.flere ? ' flere' : ''}">${b.bilde}</span><span class="regel">${b.regel || ''}</span></div>`;

function visHint() {
  const sett = status.hint[aktiv] || 0;
  const hint = (aktiv === 'dør' ? løsning : rebuser[aktiv]).hint;
  const linjer = hint.slice(0, sett);
  if (feil) linjer.unshift('Ikke riktig. Prøv igjen.');
  melding.textContent = linjer.join('\n');
  hintknapp.hidden = sett >= hint.length;
  hintknapp.textContent = sett ? 'Vis et hint til' : 'Vis et hint';
}

function åpne(i) {
  aktiv = i;
  feil = false;
  felt.value = '';
  const erDør = i === 'dør';
  const løst = erDør ? status.ferdig : status.svar[i];
  $('#tittel').textContent = erDør ? (løst ? 'God jul!' : 'Løsningsordet') : `Rebus ${i + 1}`;
  $('.biter').innerHTML = erDør
    ? rebuser.map((_, j) => `<span class="brikke bit">${bokstav(j) || '?'}</span>`).join('')
    : rebuser[i].biter.map(tegnBit).join('<span class="pluss">+</span>');
  skjema.hidden = !!løst;
  if (løst) {
    melding.textContent = erDør ? 'Du løste alle rebusene og fant ordet.' : `${løst} ga deg bokstaven ${bokstav(i)}.`;
    hintknapp.hidden = true;
  } else {
    const n = erDør ? løsning.antall : rebuser[i].antall;
    $('label').textContent = erDør ? `Stokk om på bokstavene (${n} bokstaver)` : `Hvilket ord er dette? (${n} bokstaver)`;
    visHint();
  }
  boks.showModal();
  if (!løst && matchMedia('(hover: hover)').matches) felt.focus();
}

skjema.onsubmit = async e => {
  e.preventDefault();
  const svar = rens(felt.value);
  if (!svar) return;
  const i = aktiv;
  if (await hash(svar) !== fasit[i === 'dør' ? rebuser.length : i]) {
    feil = true;
    visHint();
    felt.select();
    return;
  }
  if (i === 'dør') status.ferdig = true; else status.svar[i] = svar;
  lagre();
  boks.close();
  vis();
  if (i === 'dør') snø();
};
hintknapp.onclick = () => {
  status.hint[aktiv] = (status.hint[aktiv] || 0) + 1;
  feil = false;
  lagre();
  visHint();
};
$('.lukk').onclick = () => boks.close();
boks.onclick = e => {
  const r = boks.getBoundingClientRect();
  if (e.target === boks && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) boks.close();
};

// Krever to trykk, så ingen mister fremgangen ved et uhell
const nullstill = $('#nullstill');
nullstill.onclick = () => {
  if (nullstill.dataset.sikker) {
    status = tom();
    lagre();
    location.reload();
  } else {
    nullstill.dataset.sikker = 1;
    nullstill.textContent = 'Trykk igjen for å slette alle svarene';
    setTimeout(() => { delete nullstill.dataset.sikker; nullstill.textContent = 'Begynn på nytt'; }, 4000);
  }
};

// Rommene ses fra ulike vinkler, ut fra hvor i fasaden de står
function perspektiv() {
  const f = fasade.getBoundingClientRect();
  vinduer.forEach(v => {
    const g = v.firstElementChild;
    const r = g.getBoundingClientRect();
    g.style.perspective = `${f.width}px`;
    g.style.perspectiveOrigin = `${(f.left + f.width / 2 - r.left - r.width / 2) * 0.35 + r.width / 2}px ${(f.top + f.height / 2 - r.top - r.height / 2) * 0.35 + r.height / 2}px`;
  });
}
new ResizeObserver(perspektiv).observe(fasade);

function snø() {
  if (rolig) return;
  const c = $('#snøfall');
  const x = c.getContext('2d');
  const s = Math.min(devicePixelRatio, 2);
  const mål = () => { c.width = innerWidth * s; c.height = innerHeight * s; };
  mål();
  addEventListener('resize', mål);
  const fnugg = Array.from({ length: 140 }, () => ({ x: Math.random(), y: -Math.random(), r: 1 + Math.random() * 2.5, f: Math.random() * 6 }));
  let før = performance.now();
  (function tegn(nå) {
    const dt = Math.min(nå - før, 50) / 1000;
    før = nå;
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff';
    for (const n of fnugg) {
      n.y += dt * (0.03 + n.r * 0.025);
      if (n.y > 1.02) n.y = -0.02;
      x.beginPath();
      x.arc((n.x * innerWidth + Math.sin(nå / 1400 + n.f) * 12) * s, n.y * innerHeight * s, n.r * s, 0, 7);
      x.fill();
    }
    requestAnimationFrame(tegn);
  })(før);
}

vis();
if (status.ferdig) snø();
