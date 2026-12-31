// Selve spillet. Oppgavene ligger i rebuser.js.
const farger = ['#ffc163', '#ff9f7a', '#ffe2a0', '#f7a8c4', '#ffe2a0', '#ffb04d', '#f7a8c4', '#ffd488'];

const rens = s => s.toLocaleUpperCase('nb').normalize('NFC').replace(/[^A-ZÆØÅ0-9]/g, '');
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
const tom = h => ({ svar: Array(h.oppgaver.length).fill(null), ferdig: false, hint: {}, tid: 0, forsøk: 1, beste: null, historikk: [], plass: {}, treff: {}, strøket: [], anklager: 0 });
// Én linje per fullførte forsøk, så resultater kan hentes inn senere hvis det kommer en toppliste
const runde = (s, når) => ({ forsøk: s.forsøk, tid: s.tid && Math.round(s.tid), hint: Object.values(s.hint).reduce((a, b) => a + b, 0), ...(s.anklager && { anklager: s.anklager }), når });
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
// `gir` er bokstaven (eller tegnet) når alle svar gir det samme
const bokstav = i => status.svar[i] && (hus.oppgaver[i].gir || rens(status.svar[i])[[hus.oppgaver[i].hent].flat()[status.treff[i] || 0] - 1]);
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

// Noen hus har en synlig klokke
setInterval(() => {
  const k = $('#klokke');
  k.hidden = !hus.klokke || status.ferdig || !status.startet;
  if (k.hidden) return;
  tell();
  const sek = Math.floor(status.tid / 1000);
  k.textContent = `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}`;
}, 500);

function varighet(ms) {
  const sek = Math.max(1, Math.round(ms / 1000));
  const del = (n, en, flere) => n ? `${n} ${n === 1 ? en : flere}` : '';
  const deler = sek < 3600
    ? [del(Math.floor(sek / 60), 'minutt', 'minutter'), del(sek % 60, 'sekund', 'sekunder')]
    : [del(Math.floor(sek / 3600), 'time', 'timer'), del(Math.floor(sek % 3600 / 60), 'minutt', 'minutter')];
  return deler.filter(Boolean).join(' og ');
}
const antallHint = () => Object.values(status.hint).reduce((a, b) => a + b, 0);
// Tett på: fem poeng per motiv, ett mindre for hvert steg ut
const poeng = i => status.svar[i] ? 5 - Math.min(status.hint[i] || 0, 4) : 0;
const poengspill = () => hus.oppgaver.every(o => o.motiv);
const sumPoeng = () => hus.oppgaver.reduce((a, _, i) => a + poeng(i), 0);
function innsats() {
  const hint = antallHint();
  const medHint = hint ? `${hint} hint` : '';
  if (hus.mistenkte) return [`${antallLøst()} av ${hus.oppgaver.length} spor`, medHint, status.anklager && `${status.anklager} ${status.anklager === 1 ? 'feil anklage' : 'feil anklager'}`].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' og $1');
  if (poengspill()) return `${sumPoeng()} av ${hus.oppgaver.length * 5} poeng`;
  return medHint;
}
function resultat() {
  const hint = innsats();
  const tid = status.tid ? ` på ${varighet(status.tid)}` : '';
  const forsøk = status.forsøk > 1 ? ` på ${status.forsøk}. forsøk` : '';
  return `${tid} ${hint ? `med ${hint}` : 'uten hint'}${forsøk && tid ? ',' : ''}${forsøk}`;
}
// Raskeste fullførte tid overlever «Begynn på nytt», og det gjør antall forsøk også
function raskeste() {
  return Math.min(status.beste ?? Infinity, status.ferdig && status.tid ? status.tid : Infinity);
}

// Lenken ligger i selve teksten. Sendes den som eget felt, dropper mange apper teksten.
const navn = h => h.navn || `Julerebus nr. ${h.nr}`;
const delt = () => `Jeg løste ${navn(hus)}${resultat()}. Klarer du det bedre? https://jul.heimekontoret.no/#nr-${hus.nr}`;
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
  const sum = innsats();
  const data = await lagBilde({
    tittel: navn(hus),
    fest: hus.fest,
    vegg: hus.vegg,
    dør: hus.dør || '#d23b33',
    farger,
    merker: hus.oppgaver.map((o, i) => {
      if (!status.svar[i]) return null;
      if (poengspill()) return `${poeng(i)} p`;
      return status.hint[i] ? `${status.hint[i]} hint` : '';
    }),
    tid: status.tid ? varighet(status.tid) : 'Løst!',
    detaljer: `${sum || 'Uten hint'}, ${status.forsøk > 1 ? `${status.forsøk}. forsøk` : 'første forsøk'}`,
  });
  if (!data || dette !== hus || !status.ferdig) return;
  bilde = new File([data], `julerebus-nr-${hus.nr}.png`, { type: 'image/png' });
  URL.revokeObjectURL(bildeUrl);
  bildeUrl = URL.createObjectURL(bilde);
  $('#bilde').src = bildeUrl;
  $('#bilde').alt = `${navn(hus)} løst${resultat()}`;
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
  valgt = null;
  tell();
  document.documentElement.style.setProperty('--vegg', hus.vegg);
  document.documentElement.style.setProperty('--dør', hus.dør || '#d23b33');
  $('meta[name=theme-color]').content = hus.vegg;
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
  }).join('') + `<p>${gate.at(-1).fest ? 'Takk for at du var med!' : 'Flere hus kommer'}</p>`;
}

function vis() {
  const n = antallLøst();
  $('h1').textContent = status.ferdig && hus.fest ? 'Godt nyttår!' : navn(hus);
  vinduer.forEach((v, i) => {
    const b = bokstav(i);
    v.classList.toggle('løst', !!b);
    v.querySelector('.ting span').textContent = b || i + 1;
    v.classList.toggle('bildetegn', !!b && !!hus.mistenkte);
    const stengt = !b && låst(i);
    v.classList.toggle('stengt', stengt);
    v.setAttribute('aria-label', b ? `Vindu ${i + 1}, løst${hus.mistenkte ? '' : `. Bokstaven er ${b}`}` : `Vindu ${i + 1}, ${stengt ? 'stengt' : 'ikke løst'}`);
  });
  document.querySelectorAll('.pynt').forEach((p, i) => p.classList.toggle('på', i < n));
  dør.classList.toggle('åpen', status.ferdig);
  dør.setAttribute('aria-label', status.ferdig ? 'Døra er åpen' : hus.mistenkte ? 'Døra, pek ut tyven' : 'Døra, skriv inn løsningsordet');
  $('#nullstill').hidden = !n;
  $('#visresultat').hidden = !status.ferdig;
  if (status.ferdig) $('#status').textContent = `${hus.tekster?.ferdig || 'Døra er åpen!'}${status.tyv ? ` Det var ${status.tyv}.` : ''} Du løste rebusen${resultat()}.${status.beste ? ` Raskeste tid er ${varighet(raskeste())}.` : ''} ${hus.fest ? 'Takk for i år fra Heimekontoret!' : 'God jul fra Heimekontoret!'}`;
  else if (n === hus.oppgaver.length) $('#status').textContent = hus.tekster?.alle || 'Alle lysene er tent. Stokk om på bokstavene, og trykk på døra når du har ordet.';
  else if (n) $('#status').textContent = `${n} av ${hus.oppgaver.length} ${hus.tekster?.underveis || 'vinduer er løst. Bokstavene i vinduene blir ordet som åpner døra.'}`;
  else $('#status').textContent = hus.regler || 'Hvert vindu skjuler en rebus. Løs den, så tennes lyset og du får en bokstav. Bokstavene blir ordet som åpner døra.';
  $('#snøfall').hidden = !status.ferdig || !!hus.fest;
  if (status.ferdig) {
    if (!hus.fest) snø();
    klargjørBilde();
  }
  visGate();
}

// Dialogen
let aktiv = null;
let feil = false;
let zoomet = false;

const tegnBit = b => b.tekst
  ? `<div class="bit"><span class="bilde">${b.tekst}</span></div>`
  : `<div class="bit"><span class="bilde${b.flere ? ' flere' : ''}">${b.bilde}</span><span class="regel">${b.regel || ''}</span></div>`;

// Pakkeoppgavene regner ut hintene selv, og et hint setter også navnet på riktig pakke
const erPakker = i => i !== 'dør' && !!hus.oppgaver[i].folk;
let spill = null;
const låst = i => (hus.oppgaver[i].krever || []).some(k => !status.svar[k - 1]);
const erMotiv = i => i !== 'dør' && !!hus.oppgaver[i].motiv;
const hintTil = i => i === 'dør' ? hus.løsning?.hint || [] : erMotiv(i) ? ['', '', '', '', ...hus.oppgaver[i].hint] : erPakker(i) ? pakkehint(hus.oppgaver[i]).map(h => h.tekst) : hus.oppgaver[i].hint;

function visHint() {
  const sett = status.hint[aktiv] || 0;
  const hint = hintTil(aktiv);
  const linjer = hint.slice(0, sett).filter(Boolean);
  if (feil) linjer.unshift(erPakker(aktiv) ? 'Noen fikk feil pakke. Se på ledetrådene en gang til.' : erMotiv(aktiv) && zoomet ? 'Ikke riktig. Bildet zoomer ut ett hakk.' : 'Ikke riktig. Prøv igjen.');
  melding.textContent = linjer.join('\n');
  hintknapp.hidden = sett >= hint.length;
  hintknapp.textContent = erMotiv(aktiv) && sett < 4 ? (poengspill() ? 'Zoom ut (ett poeng mindre)' : 'Zoom ut (teller som et hint)') : linjer.length > (feil ? 1 : 0) ? 'Vis et hint til' : 'Vis et hint';
}

function åpne(i) {
  if (i === 'dør' && status.ferdig && hus.fest) return visFest();
  aktiv = i;
  feil = false;
  felt.value = '';
  const erDør = i === 'dør';
  const løst = erDør ? status.ferdig : status.svar[i];
  $('#tittel').textContent = erDør ? (løst ? (hus.fest ? 'Godt nyttår!' : 'God jul!') : hus.mistenkte ? 'Hvem var det?' : 'Løsningsordet') : `Vindu ${i + 1}${hus.oppgaver[i].type ? `: ${hus.oppgaver[i].type}` : ''}`;
  const pakker = erPakker(i);
  const o = erDør ? {} : hus.oppgaver[i];
  const krim = erDør && !!hus.mistenkte;
  const stengt = !erDør && !løst && låst(i);
  $('.ekstra').innerHTML = '';
  $('.biter').hidden = pakker || krim || stengt || !!o.motiv || !!o.scene;
  $('.pakkelek').hidden = !pakker;
  if (krim) visMistenkte();
  else if (stengt) $('.ekstra').innerHTML = `<p class="fortelling">${o.stengt}</p>`;
  else if (o.motiv) {
    $('.ekstra').innerHTML = `<svg class="motiv" role="img" aria-label="Et motiv sett tett på">${motiver[o.motiv].svg}</svg>`;
    zoom($('.motiv'), o.motiv, Math.min(status.hint[i] || 0, 4), true);
    if (løst) zoom($('.motiv'), o.motiv, 4, rolig);
  } else if (o.scene) {
    const funn = hus.oppgaver.map((p, j) => o.krever?.includes(j + 1) && p.funn ? `<li>${p.funn}</li>` : '').join('');
    $('.ekstra').innerHTML = `<p class="fortelling">${o.fortelling}</p>${scener[o.scene]()}${funn && !løst ? `<div class="funn"><h3>Dette har du funnet</h3><ul>${funn}</ul></div>` : ''}`;
  }
  if (pakker) visPakker(i, !!løst);
  else $('.biter').innerHTML = erDør
    ? hus.oppgaver.map((_, j) => `<span class="brikke bit">${bokstav(j) || '?'}</span>`).join('')
    : (hus.oppgaver[i].biter || []).map(tegnBit).join(hus.oppgaver[i].ord ? '' : '<span class="pluss">+</span>');
  $('.biter').classList.toggle('tittel', !erDør && !!hus.oppgaver[i].ord);
  skjema.hidden = !!løst || pakker || krim || stengt;
  felt.inputMode = /siffer\)/.test(o.spørsmål) ? 'numeric' : 'text';
  if (krim || stengt) {
    melding.textContent = krim && løst ? `Det var ${status.tyv}! ${hus.tekster.tyv}` : '';
    hintknapp.hidden = true;
  } else if (løst) {
    melding.textContent = o.spor ? `${løst}. ${o.spor}` : o.funn ? `Riktig! Du fant dette: ${o.funn}\nDu fikk også bokstaven ${bokstav(i)}.` : o.motiv ? `Riktig! ${poengspill() ? `${poeng(i)} poeng og bokstaven` : 'Du fikk bokstaven'} ${bokstav(i)}.` : erDør ? 'Du løste alle vinduene og fant ordet.' : pakker ? `${status.svar[i]} fikk stjernepakken og ga deg bokstaven ${bokstav(i)}.` : `${løst} ga deg bokstaven ${bokstav(i)}.`;
    hintknapp.hidden = true;
  } else {
    const { antall, ord } = erDør ? hus.løsning : hus.oppgaver[i];
    const n = ord ? `${ord.join(' + ')}` : antall;
    $('label').textContent = erDør ? `Stokk om på bokstavene (${n} bokstaver)` : o.spørsmål || `${hus.spørsmål || 'Hvilket ord er dette?'} (${n} bokstaver)`;
    visHint();
  }
  if (!løst && !stengt && !status.startet) {
    status.startet = true;
    tell();
    lagre();
  }
  if (!boks.open) boks.showModal();
  boks.scrollTop = 0;
  if (!skjema.hidden && matchMedia('(hover: hover)').matches) felt.focus();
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

// Krimgåten: man kan stryke ut folk underveis, og anklage når man tør
let valgt = null;
function visMistenkte() {
  const slutt = status.ferdig;
  const spor = hus.oppgaver.map((o, i) => status.svar[i] ? `<li>${o.spor.slice(12, -1)}</li>` : '').join('');
  $('.ekstra').innerHTML = `${spor ? `<p class="fortelling">Tyven hadde:</p><ul class="spor">${spor}</ul>` : '<p class="fortelling">Du har ingen spor ennå. Løs vinduene for å finne dem.</p>'}
    <div class="mistenkte">${hus.mistenkte.map(p => `<button data-navn="${p.navn}" aria-pressed="${valgt === p.navn}" class="${(slutt ? p.navn !== status.tyv : status.strøket.includes(p.navn)) ? 'strøket' : ''}" ${slutt ? 'disabled' : ''}>${ansikt(p)}<span>${p.navn}</span></button>`).join('')}</div>
    ${slutt ? '' : `<div class="valg"><button class="knapp stryk" ${valgt ? '' : 'disabled'}>${status.strøket.includes(valgt) ? 'Ta med igjen' : 'Stryk ut'}</button><button class="knapp anklag" ${valgt ? '' : 'disabled'}>${valgt ? `Anklag ${valgt}` : 'Velg en person'}</button></div>`}`;
  document.querySelectorAll('.mistenkte button').forEach(b => { b.onclick = () => { valgt = b.dataset.navn; melding.textContent = ''; visMistenkte(); $(`[data-navn="${valgt}"]`).focus(); }; });
  if (slutt) return;
  $('.stryk').onclick = () => {
    status.strøket = status.strøket.includes(valgt) ? status.strøket.filter(n => n !== valgt) : [...status.strøket, valgt];
    valgt = null;
    lagre();
    visMistenkte();
  };
  $('.anklag').onclick = async () => {
    const navn = valgt;
    valgt = null;
    if (!status.startet) { status.startet = true; tell(); }
    if (await hash(navn) === hus.fasit.at(-1)) {
      status.tyv = navn;
      riktig('dør');
      return;
    }
    status.anklager++;
    if (!status.strøket.includes(navn)) status.strøket.push(navn);
    lagre();
    visMistenkte();
    melding.textContent = `Nei, ${navn} har alibi. Tyven er fortsatt løs!`;
  };
}

function riktig(i, svar) {
  tell();
  if (i === 'dør') {
    status.ferdig = true;
    status.historikk.push(runde(status, new Date().toISOString()));
  } else status.svar[i] = svar;
  lagre();
  vis();
  // Spor, funn og motiv vises før vinduet lukkes
  if (i !== 'dør' && (hus.oppgaver[i].spor || hus.oppgaver[i].funn || erMotiv(i))) åpne(i);
  else boks.close();
  // La døra gli opp før himmelen fyller skjermen
  if (i === 'dør' && hus.fest) setTimeout(() => { if (status.ferdig && hus.fest) visFest(); }, rolig ? 0 : 1300);
}

skjema.onsubmit = async e => {
  e.preventDefault();
  const svar = rens(felt.value);
  if (!svar) return;
  const i = aktiv;
  const treff = [i === 'dør' ? hus.fasit.at(-1) : hus.fasit[i]].flat().indexOf(await hash(svar));
  if (treff < 0) {
    feil = true;
    zoomet = erMotiv(i) && (status.hint[i] || 0) < 4;
    if (zoomet) {
      status.hint[i] = (status.hint[i] || 0) + 1;
      zoom($('.motiv'), hus.oppgaver[i].motiv, status.hint[i], rolig);
      lagre();
    }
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
  if (erMotiv(aktiv)) zoom($('.motiv'), hus.oppgaver[aktiv].motiv, Math.min(status.hint[aktiv], 4), rolig);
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
$('#festresultat').onclick = () => { $('#fest').close(); $('#kort').showModal(); };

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

// Nyttårsrakettene fyller skjermen når døra går opp, og når man trykker på den igjen
function visFest() {
  const fest = $('#fest');
  if (fest.open) return;
  fest.showModal();
  const c = $('#raketter');
  const x = c.getContext('2d');
  const s = Math.min(devicePixelRatio, 2);
  const B = c.width = innerWidth * s, H = c.height = innerHeight * s;
  const palett = ['#ffc163', '#ff9f7a', '#f7a8c4', '#fff6d0', '#8fe0c0', '#a9b8ff', '#ff6b5e'];
  const tilfeldig = (a, b) => a + Math.random() * (b - a);
  const velg = () => palett[Math.floor(Math.random() * palett.length)];
  const størst = Math.min(B, H);
  const smell = (px, py) => {
    const farge = velg(), kjerne = velg(), kraft = størst * tilfeldig(0.75, 1.15);
    return Array.from({ length: 110 }, (_, i) => {
      const v = Math.random() * Math.PI * 2, f = kraft * Math.sqrt(Math.random());
      return { x: px, y: py, vx: Math.cos(v) * f, vy: Math.sin(v) * f, liv: tilfeldig(0.75, 1), farge: i % 3 ? farge : kjerne };
    });
  };
  x.lineCap = 'round';
  if (rolig) {
    // Uten bevegelse: raketter som står stille
    x.lineWidth = 2.5 * s;
    [[0.25, 0.18], [0.78, 0.26], [0.3, 0.8], [0.75, 0.74]].forEach(([a, b]) => smell(a * B, b * H).forEach(g => {
      x.strokeStyle = g.farge;
      x.beginPath();
      x.moveTo(a * B + g.vx * 0.13, b * H + g.vy * 0.13);
      x.lineTo(a * B + g.vx * 0.2, b * H + g.vy * 0.2);
      x.stroke();
    }));
    return;
  }
  let opp = [], gnister = [], antall = 0, neste = 0, før = performance.now();
  (function tegn(nå) {
    if (!fest.open) return;
    const dt = Math.max(0, Math.min(nå - før, 50)) / 1000;
    før = nå;
    if (nå > neste) {
      opp.push({ x: B * tilfeldig(0.12, 0.88), y: H, mål: H * (antall % 3 === 2 ? tilfeldig(0.62, 0.78) : tilfeldig(0.1, 0.32)) });
      neste = nå + (++antall < 24 ? tilfeldig(350, 650) : tilfeldig(900, 1700));
    }
    // Forrige bilde tones ned, så gnistene får haler
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = `rgb(0 0 0 / ${Math.min(1, dt * 9)})`;
    x.fillRect(0, 0, B, H);
    x.globalCompositeOperation = 'lighter';
    const strek = (g, fx, fy, bredde) => { x.lineWidth = bredde * s; x.beginPath(); x.moveTo(fx, fy); x.lineTo(g.x, g.y); x.stroke(); };
    opp = opp.filter(r => {
      const fy = r.y;
      r.y -= dt * H * 0.85;
      x.strokeStyle = '#ffc163';
      strek(r, r.x, fy, 3);
      if (r.y > r.mål) return true;
      gnister.push(...smell(r.x, r.y));
      return false;
    });
    gnister = gnister.filter(g => {
      const fx = g.x, fy = g.y, brems = Math.exp(-2.6 * dt);
      g.vx *= brems;
      g.vy = g.vy * brems + H * 0.12 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.liv -= dt * 0.55;
      if (g.liv <= 0) return false;
      x.globalAlpha = Math.min(1, g.liv * 1.8);
      x.strokeStyle = g.farge;
      strek(g, fx, fy, 2.4);
      return true;
    });
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    requestAnimationFrame(tegn);
  })(før);
}

addEventListener('hashchange', () => { flyttInn(); scrollTo(0, 0); });
flyttInn();
