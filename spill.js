// Selve spillet. Oppgavene ligger i rebuser.js.
const farger = ['#ffc163', '#ff9f7a', '#ffe2a0', '#f7a8c4', '#ffe2a0', '#ffb04d', '#f7a8c4', '#ffd488'];

const rens = s => s.toLocaleUpperCase('nb').normalize('NFC').replace(/[^A-ZÆØÅ]/g, '');
async function hash(s) {
  const data = new TextEncoder().encode('heimekontoret-2026:' + rens(s));
  const sum = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(sum)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Fremgangen lagres i nettleseren, så man kan lukke siden og fortsette senere
let hus;
let status;
let vinduer = [];
let dør;
const tom = h => ({ svar: Array(h.oppgaver.length).fill(null), ferdig: false, hint: {}, tid: 0, forsøk: 1, beste: null, historikk: [], plass: {}, treff: {} });
// Én linje per fullførte forsøk, så resultater kan hentes inn senere hvis det kommer en toppliste
const runde = (s, når) => ({ forsøk: s.forsøk, tid: s.tid && Math.round(s.tid), hint: Object.values(s.hint).reduce((a, b) => a + b, 0), når });
const hent = h => {
  try {
    const lagret = JSON.parse(localStorage.getItem(h.lagring));
    // Fremgang fra før tidtakingen fantes har ingen tid
    const s = { ...tom(h), ...lagret, tid: lagret ? lagret.tid ?? null : 0 };
    // Fullført før historikken fantes: tidspunktet er ukjent
    if (s.ferdig && !s.historikk.length) s.historikk = [runde(s, null)];
    return s;
  } catch { return tom(h); }
};
const lagre = () => { try { localStorage.setItem(hus.lagring, JSON.stringify(status)); } catch {} };

const $ = s => document.querySelector(s);
const fasade = $('.fasade');
const boks = $('dialog');
const skjema = $('form');
const felt = $('#svar');
const melding = $('.melding');
const hintknapp = $('.hint');
const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Ulike skrivemåter kan ha bokstaven på ulik plass, så `treff` husker hvilken som ble brukt
const bokstav = i => status.svar[i] && rens(status.svar[i])[[hus.oppgaver[i].hent].flat()[status.treff[i] || 0] - 1];
const antallLøst = () => status.svar.filter(Boolean).length;

// Tiden teller bare mens siden er synlig, fra første vindu åpnes til døra går opp
let sist = null;
function tell() {
  const nå = performance.now();
  if (sist !== null && status.tid !== null && !status.ferdig) status.tid += nå - sist;
  sist = !status.ferdig && !document.hidden && status.startet ? nå : null;
}
document.addEventListener('visibilitychange', () => {
  if (!status.startet) return;
  tell();
  lagre();
});
addEventListener('pagehide', () => { if (status.startet) { tell(); lagre(); } });

function varighet(ms) {
  const sek = Math.max(1, Math.round(ms / 1000));
  const del = (n, en, flere) => n ? `${n} ${n === 1 ? en : flere}` : '';
  const deler = sek < 3600
    ? [del(Math.floor(sek / 60), 'minutt', 'minutter'), del(sek % 60, 'sekund', 'sekunder')]
    : [del(Math.floor(sek / 3600), 'time', 'timer'), del(Math.floor(sek % 3600 / 60), 'minutt', 'minutter')];
  return deler.filter(Boolean).join(' og ');
}
const antallHint = () => Object.values(status.hint).reduce((a, b) => a + b, 0);
function resultat() {
  const hint = antallHint();
  const tid = status.tid ? ` på ${varighet(status.tid)}` : '';
  const forsøk = status.forsøk > 1 ? ` på ${status.forsøk}. forsøk` : '';
  return `${tid} ${hint ? `med ${hint} hint` : 'uten hint'}${forsøk && tid ? ',' : ''}${forsøk}`;
}
// Raskeste fullførte tid overlever «Begynn på nytt», og det gjør antall forsøk også
function raskeste() {
  return Math.min(status.beste ?? Infinity, status.ferdig && status.tid ? status.tid : Infinity);
}

// Lenken ligger i selve teksten. Sendes den som eget felt, dropper mange apper teksten.
const delt = () => `Jeg løste Julerebus nr. ${hus.nr}${resultat()}. Klarer du det bedre? https://jul.heimekontoret.no/#nr-${hus.nr}`;
const del = $('#del');
const kopier = $('#kopier');
// Bildet lages på forhånd, for nettleseren krever at delingen skjer rett etter trykket
let bilde = null;
let bildeUrl = '';
async function klargjørBilde() {
  const dette = hus;
  bilde = null;
  del.disabled = true;
  $('#bilde').removeAttribute('src');
  const sum = antallHint();
  const data = await lagBilde({
    nr: hus.nr,
    vegg: hus.vegg,
    dør: hus.dør || '#d23b33',
    farger,
    hint: hus.oppgaver.map((_, i) => status.hint[i] || 0),
    tid: status.tid ? varighet(status.tid) : 'Løst!',
    detaljer: `${sum ? `${sum} hint` : 'Uten hint'}, ${status.forsøk > 1 ? `${status.forsøk}. forsøk` : 'første forsøk'}`,
  });
  if (!data || dette !== hus || !status.ferdig) return;
  bilde = new File([data], `julerebus-nr-${hus.nr}.png`, { type: 'image/png' });
  URL.revokeObjectURL(bildeUrl);
  bildeUrl = URL.createObjectURL(bilde);
  $('#bilde').src = bildeUrl;
  $('#bilde').alt = `Julerebus nr. ${hus.nr} løst${resultat()}`;
  del.disabled = false;
}
const kanDele = innhold => !!navigator.canShare?.(innhold);
if (!navigator.share) del.textContent = 'Last ned bildet';
del.onclick = async () => {
  if (!navigator.share) {
    const a = document.createElement('a');
    a.href = bildeUrl;
    a.download = bilde.name;
    a.click();
    return;
  }
  const medBilde = { files: [bilde], text: delt() };
  try {
    await navigator.share(kanDele(medBilde) ? medBilde : { text: delt() });
  } catch (e) { if (e.name !== 'AbortError') kopier.click(); }
};
kopier.onclick = async () => {
  try {
    await navigator.clipboard.writeText(delt());
    kopier.textContent = 'Kopiert';
  } catch {
    kopier.textContent = 'Kunne ikke kopiere';
  }
  setTimeout(() => { kopier.textContent = 'Kopier teksten'; }, 2500);
};

// Huset
const gran = `<svg class="gran" viewBox="0 0 100 130" aria-hidden="true"><path fill="#1a2568" d="M50 6 76 48H64l22 36H70l24 38H6l24-38H14l22-36H24z"/>
  <g><circle class="pynt" cx="50" cy="30" r="4"/><circle class="pynt" cx="40" cy="62" r="4"/><circle class="pynt" cx="62" cy="76" r="4"/><circle class="pynt" cx="34" cy="102" r="4"/></g></svg>`;

function flyttInn() {
  const neste = gate.find(h => location.hash === `#nr-${h.nr}`) || gate.at(-1);
  if (status?.startet) { tell(); lagre(); }
  hus = neste;
  status = hent(hus);
  sist = null;
  tell();
  document.documentElement.style.setProperty('--vegg', hus.vegg);
  document.documentElement.style.setProperty('--dør', hus.dør || '#d23b33');
  $('meta[name=theme-color]').content = hus.vegg;
  $('h1').textContent = `Julerebus nr. ${hus.nr}`;
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  fasade.innerHTML = '';
  vinduer = hus.oppgaver.map((_, i) => {
    const v = document.createElement('button');
    v.className = 'vindu';
    v.innerHTML = `<span class="glass" style="--farge:${farger[i % farger.length]}"><span class="rom">
      <i class="bak"></i><i class="v"></i><i class="h"></i><i class="g"></i><i class="t"></i>
      <span class="ting"><span></span></span></span></span>`;
    v.onclick = () => åpne(i);
    fasade.append(v);
    return v;
  });
  fasade.insertAdjacentHTML('beforeend', `${gran}<button class="dør">
  <svg viewBox="0 0 100 160" aria-hidden="true" preserveAspectRatio="xMidYMax slice"><path fill="#9c6a35" d="M0 138h100v22H0z"/><path fill="#7c4f28" d="M52 128h10v14H52z"/><path fill="#1f6b4f" d="M57 44 74 76H66l16 28H72l16 28H26l16-28H32l16-28H40z"/><g fill="#ffe2a0"><circle cx="57" cy="70" r="3"/><circle cx="48" cy="96" r="3"/><circle cx="67" cy="112" r="3"/></g><path fill="#d23b33" d="M57 34l3 7 7 .5-5.500 4.500 2 7-6.500-4-6.500 4 2-7-5.500-4.500 7-.5z"/></svg>
    <span class="blad"><svg viewBox="0 0 100 160" aria-hidden="true" preserveAspectRatio="none"><path fill="#161f5c" opacity=".22" d="M14 88h72v58H14z"/><circle cx="50" cy="46" r="22" fill="none" stroke="#1f6b4f" stroke-width="11"/><path fill="#ffe2a0" d="M50 62l-13 10V56zM50 62l13 10V56z"/><circle cx="88" cy="82" r="4" fill="#ffc163"/></svg></span></button>${gran}`);
  dør = $('.dør');
  dør.onclick = () => åpne('dør');
  perspektiv();
  vis();
}

// Gata nederst: ett lite hus per rebus, med lys i vinduene når den er løst
function visGate() {
  $('.gate').innerHTML = gate.map(h => {
    const ferdig = (h === hus ? status : hent(h)).ferdig;
    return `<a href="#nr-${h.nr}" class="${ferdig ? 'ferdig' : ''}" ${h === hus ? 'aria-current="page"' : ''}
      aria-label="Rebus nr. ${h.nr}${ferdig ? ', løst' : ''}">
      <svg viewBox="0 0 60 64" aria-hidden="true"><path fill="#161f5c" d="M30 2 60 26H0z"/><path fill="${h.vegg}" d="M6 26h48v38H6z"/><path class="rute" d="M12 32h11v12H12zM37 32h11v12H37z"/><path fill="${h.dør || '#d23b33'}" d="M24 48h12v16H24z"/></svg>
      <span>${h.nr}</span></a>`;
  }).join('') + '<p>Flere hus kommer</p>';
}

function vis() {
  const n = antallLøst();
  vinduer.forEach((v, i) => {
    const b = bokstav(i);
    v.classList.toggle('løst', !!b);
    v.querySelector('.ting span').textContent = b || i + 1;
    v.setAttribute('aria-label', b ? `Vindu ${i + 1}, løst. Bokstaven er ${b}` : `Vindu ${i + 1}, ikke løst`);
  });
  document.querySelectorAll('.pynt').forEach((p, i) => p.classList.toggle('på', i < n));
  dør.classList.toggle('åpen', status.ferdig);
  dør.setAttribute('aria-label', status.ferdig ? 'Døra er åpen' : 'Døra, skriv inn løsningsordet');
  $('#nullstill').hidden = !n;
  $('#visresultat').hidden = !status.ferdig;
  if (status.ferdig) $('#status').textContent = `Døra er åpen! Du løste rebusen${resultat()}.${status.beste ? ` Raskeste tid er ${varighet(raskeste())}.` : ''} God jul fra Heimekontoret!`;
  else if (n === hus.oppgaver.length) $('#status').textContent = 'Alle lysene er tent. Stokk om på bokstavene, og trykk på døra når du har ordet.';
  else if (n) $('#status').textContent = `${n} av ${hus.oppgaver.length} vinduer er løst. Bokstavene i vinduene blir ordet som åpner døra.`;
  else $('#status').textContent = hus.regler || 'Hvert vindu skjuler en rebus. Løs den, så tennes lyset og du får en bokstav. Bokstavene blir ordet som åpner døra.';
  if (status.ferdig) {
    snø();
    klargjørBilde();
  }
  $('#snøfall').hidden = !status.ferdig;
  visGate();
}

// Dialogen
let aktiv = null;
let feil = false;

const tegnBit = b => b.tekst
  ? `<div class="bit"><span class="bilde">${b.tekst}</span></div>`
  : `<div class="bit"><span class="bilde${b.flere ? ' flere' : ''}">${b.bilde}</span><span class="regel">${b.regel || ''}</span></div>`;

// Pakkeoppgavene regner ut hintene selv, og et hint setter også navnet på riktig pakke
const erPakker = i => i !== 'dør' && !!hus.oppgaver[i].folk;
let spill = null;
const hintTil = i => i === 'dør' ? hus.løsning.hint : erPakker(i) ? pakkehint(hus.oppgaver[i]).map(h => h.tekst) : hus.oppgaver[i].hint;

function visHint() {
  const sett = status.hint[aktiv] || 0;
  const hint = hintTil(aktiv);
  const linjer = hint.slice(0, sett);
  if (feil) linjer.unshift(erPakker(aktiv) ? 'Noen fikk feil pakke. Se på ledetrådene en gang til.' : 'Ikke riktig. Prøv igjen.');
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
  $('#tittel').textContent = erDør ? (løst ? 'God jul!' : 'Løsningsordet') : `Vindu ${i + 1}${hus.oppgaver[i].type ? `: ${hus.oppgaver[i].type}` : ''}`;
  const pakker = erPakker(i);
  $('.biter').hidden = pakker;
  $('.pakkelek').hidden = !pakker;
  if (pakker) visPakker(i, !!løst);
  else $('.biter').innerHTML = erDør
    ? hus.oppgaver.map((_, j) => `<span class="brikke bit">${bokstav(j) || '?'}</span>`).join('')
    : hus.oppgaver[i].biter.map(tegnBit).join(hus.oppgaver[i].ord ? '' : '<span class="pluss">+</span>');
  $('.biter').classList.toggle('tittel', !erDør && !!hus.oppgaver[i].ord);
  skjema.hidden = !!løst || pakker;
  if (løst) {
    melding.textContent = erDør ? 'Du løste alle vinduene og fant ordet.' : pakker ? `${status.svar[i]} fikk stjernepakken og ga deg bokstaven ${bokstav(i)}.` : `${løst} ga deg bokstaven ${bokstav(i)}.`;
    hintknapp.hidden = true;
  } else {
    const { antall, ord } = erDør ? hus.løsning : hus.oppgaver[i];
    const n = ord ? `${ord.join(' + ')}` : antall;
    $('label').textContent = erDør ? `Stokk om på bokstavene (${n} bokstaver)` : `${hus.spørsmål || 'Hvilket ord er dette?'} (${n} bokstaver)`;
    visHint();
  }
  if (!løst && !status.startet) {
    status.startet = true;
    tell();
    lagre();
  }
  boks.showModal();
  if (!løst && !pakker && matchMedia('(hover: hover)').matches) felt.focus();
}

function visPakker(i, låst) {
  const o = hus.oppgaver[i];
  const plass = låst ? pakkeløsninger(o)[0] : status.plass[i] ??= o.pakker.map(() => null);
  spill = pakkespill($('.pakkelek'), o, plass, {
    låst,
    endret() { feil = false; visHint(); lagre(); },
    løst: navn => riktig(i, navn),
    feil() { feil = true; visHint(); },
  });
}

function riktig(i, svar) {
  tell();
  if (i === 'dør') {
    status.ferdig = true;
    status.historikk.push(runde(status, new Date().toISOString()));
  } else status.svar[i] = svar;
  lagre();
  boks.close();
  vis();
}

skjema.onsubmit = async e => {
  e.preventDefault();
  const svar = rens(felt.value);
  if (!svar) return;
  const i = aktiv;
  const treff = [i === 'dør' ? hus.fasit.at(-1) : hus.fasit[i]].flat().indexOf(await hash(svar));
  if (treff < 0) {
    feil = true;
    visHint();
    felt.select();
    return;
  }
  if (i !== 'dør' && Array.isArray(hus.oppgaver[i].hent)) status.treff[i] = treff;
  riktig(i, felt.value.trim().toLocaleUpperCase('nb'));
};
hintknapp.onclick = () => {
  status.hint[aktiv] = (status.hint[aktiv] || 0) + 1;
  feil = false;
  if (erPakker(aktiv)) {
    const { navn, plass } = pakkehint(hus.oppgaver[aktiv])[status.hint[aktiv] - 1];
    spill.plasser(navn, plass);
  }
  lagre();
  visHint();
};
// Lukkes med krysset eller et trykk utenfor
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('.lukk').onclick = () => d.close();
  d.onclick = e => {
    const r = d.getBoundingClientRect();
    if (e.target === d && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) d.close();
  };
});
$('#visresultat').onclick = () => $('#kort').showModal();

// Krever to trykk, så ingen mister fremgangen ved et uhell
const nullstill = $('#nullstill');
nullstill.onclick = () => {
  if (nullstill.dataset.sikker) {
    const beste = raskeste();
    status = { ...tom(hus), forsøk: status.forsøk + 1, beste: beste === Infinity ? null : beste, historikk: status.historikk };
    sist = null;
    lagre();
    delete nullstill.dataset.sikker;
    nullstill.textContent = 'Begynn på nytt';
    vis();
  } else {
    nullstill.dataset.sikker = 1;
    nullstill.textContent = 'Trykk igjen for å slette svarene. Det telles som et nytt forsøk';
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

let snør = false;
function snø() {
  if (rolig || snør) return;
  snør = true;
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

addEventListener('hashchange', () => { flyttInn(); scrollTo(0, 0); });
flyttInn();
