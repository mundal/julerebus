// Pakkeoppgaver: hvem får hvilken pakke? Brukes av hus der oppgavene har `folk` i stedet for `biter`.
//
// folk      navnene. Den som får pakken med stjerne, gir bokstaven (forbokstaven sin)
// pakker    [farge, størrelse, sløyfe] fra venstre mot høyre
// stjerne   plassen til pakken med stjerne, talt fra 0
// tråder    ledetrådene, som [type, ...]. Typene står under
const PAKKEFARGE = { rød: '#d23b33', grønn: '#3d9a6b', blå: '#3a55d1', gul: '#ffc163', rosa: '#f7a8c4', lilla: '#8a5bc7', hvit: '#f3f5ff' };
const bestemt = { rød: 'røde', grønn: 'grønne', blå: 'blå', gul: 'gule', rosa: 'rosa', lilla: 'lilla' };

// Hver type har en tekst og en test. h(navn) er plassen, k(navn) er pakken
const TRÅD = {
  str: [(a, s) => `${a} får en ${s} pakke.`, ({ k }, a, s) => k(a)[1] === s],
  ikkeStr: [(a, s) => `${a} får ikke en ${s} pakke.`, ({ k }, a, s) => k(a)[1] !== s],
  ikkeFarge: [(a, f) => `${a} får ikke den ${bestemt[f]} pakken.`, ({ k }, a, f) => k(a)[0] !== f],
  sløyfe: [(a, f) => `${a} får en pakke med ${f} sløyfe.`, ({ k }, a, f) => k(a)[2] === f],
  ikkeSløyfe: [(a, f) => `${a} får ikke en pakke med ${f} sløyfe.`, ({ k }, a, f) => k(a)[2] !== f],
  likSløyfe: [(a, b) => `${a} og ${b} har sløyfe i samme farge.`, ({ k }, a, b) => k(a)[2] === k(b)[2]],
  ulikSløyfe: [(a, b) => `${a} og ${b} har sløyfer i hver sin farge.`, ({ k }, a, b) => k(a)[2] !== k(b)[2]],
  likStr: [(a, b) => `Pakkene til ${a} og ${b} har samme størrelse.`, ({ k }, a, b) => k(a)[1] === k(b)[1]],
  ved: [(a, b) => `Pakkene til ${a} og ${b} ligger ved siden av hverandre.`, ({ h }, a, b) => Math.abs(h(a) - h(b)) === 1],
  ikkeVed: [(a, b) => `Pakkene til ${a} og ${b} ligger ikke ved siden av hverandre.`, ({ h }, a, b) => Math.abs(h(a) - h(b)) !== 1],
  venstre: [(a, b) => `Pakken til ${a} ligger et sted til venstre for pakken til ${b}.`, ({ h }, a, b) => h(a) < h(b)],
  ende: [a => `Pakken til ${a} ligger ytterst på en av sidene.`, ({ h, n }, a) => h(a) === 0 || h(a) === n - 1],
  ikkeEnde: [a => `Pakken til ${a} har en pakke på hver side.`, ({ h, n }, a) => h(a) > 0 && h(a) < n - 1],
  vedFarge: [(a, f) => `Pakken til ${a} ligger rett ved siden av den ${bestemt[f]} pakken.`, ({ h, p }, a, f) => Math.abs(h(a) - p.findIndex(x => x[0] === f)) === 1],
  mellom: [(a, b, c) => `Pakken til ${a} ligger et sted mellom pakkene til ${b} og ${c}.`, ({ h }, a, b, c) => (h(a) - h(b)) * (h(a) - h(c)) < 0],
};
const trådtekst = ([type, ...a]) => TRÅD[type][0](...a);
const trådStemmer = (o, plass, [type, ...a]) => {
  const h = n => plass.indexOf(n);
  return TRÅD[type][1]({ h, k: n => o.pakker[h(n)], p: o.pakker, n: plass.length }, ...a);
};
function* rekkefølger(a, n = 0) {
  if (n === a.length) yield [...a];
  for (let i = n; i < a.length; i++) {
    [a[n], a[i]] = [a[i], a[n]];
    yield* rekkefølger(a, n + 1);
    [a[n], a[i]] = [a[i], a[n]];
  }
}
// Fasiten ligger ikke i koden, den regnes ut fra ledetrådene
const pakkeløsninger = o => [...rekkefølger([...o.folk])].filter(p => o.tråder.every(t => trådStemmer(o, p, t)));

// To hint: hvert av dem plasserer én person, men aldri den som får stjernepakken
function pakkehint(o) {
  const [fasit] = pakkeløsninger(o);
  return o.folk.filter(n => fasit[o.stjerne] !== n).slice(0, o.folk.length > 3 ? 2 : 1)
    .map(navn => ({ navn, plass: fasit.indexOf(navn), tekst: `${navn} skal ha den ${bestemt[o.pakker[fasit.indexOf(navn)][0]]} pakken.` }));
}

function tegnPakke([farge, str, sløyfe], stjerne) {
  const [b, h] = { stor: [94, 84], liten: [64, 52], høy: [58, 122] }[str];
  const x = 50 - b / 2, y = 24, s = PAKKEFARGE[sløyfe];
  const st = Array.from({ length: 10 }, (_, k) => {
    const v = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 9 : 21;
    return `${50 + Math.cos(v) * r} ${y + h * .42 + 6 + Math.sin(v) * r}`;
  }).join('L');
  return `<svg viewBox="0 0 100 ${h + 26}" aria-hidden="true"><path fill="${PAKKEFARGE[farge]}" d="M${x} ${y}h${b}v${h}h${-b}z"/><path fill="#161f5c" opacity=".16" d="M${50 + b / 2 - 12} ${y}h12v${h}h-12z"/><path fill="${s}" d="M44 ${y}h12v${h}H44zM${x} ${y + h * .42}h${b}v12h${-b}z"/><path fill="${s}" d="M50 ${y}C30 ${y - 2} 22 ${y - 22} 34 ${y - 23}c10-1 15 13 16 23 1-10 6-24 16-23 12 1 4 21-16 23z"/>${stjerne ? `<path fill="#ffe27a" stroke="#161f5c" stroke-width="4" stroke-linejoin="round" d="M${st}z"/>` : ''}</svg>`;
}

// Tegner spillet i `rot`. `plass` endres direkte, og `endret` kalles hver gang noe flyttes
function pakkespill(rot, o, plass, { låst, endret, løst, feil }) {
  let navn = null, pakke = null;
  rot.innerHTML = `<div class="pakker">${o.pakker.map((p, i) => `<button type="button" class="pakke">${tegnPakke(p, i === o.stjerne)}<span class="farge">${p[0]}</span><span class="lapp"></span></button>`).join('')}</div>
    <div class="navnelapper" role="group" aria-label="Navn"></div>
    <ul class="tråder">${o.tråder.map(t => `<li><button type="button" aria-pressed="false">${trådtekst(t)}</button></li>`).join('')}</ul>
    <button type="button" class="knapp">Del ut pakkene</button>`;
  const lapper = rot.querySelector('.navnelapper');
  const sjekk = rot.querySelector(':scope > .knapp');
  const knapper = [...rot.querySelectorAll('.pakke')];
  const sett = (n, i) => {
    const gammel = plass.indexOf(n);
    if (gammel >= 0) plass[gammel] = null;
    plass[i] = n;
    navn = pakke = null;
    endret();
    vis();
  };
  function vis() {
    knapper.forEach((b, i) => {
      const [farge, str, sløyfe] = o.pakker[i];
      b.classList.toggle('har', !!plass[i]);
      b.classList.toggle('valgt', pakke === i);
      b.classList.toggle('kan', !!navn);
      b.querySelector('.lapp').textContent = plass[i] || '';
      b.setAttribute('aria-label', `${str} ${farge} pakke med ${sløyfe} sløyfe${i === o.stjerne ? ' og stjerne' : ''}${plass[i] ? `, til ${plass[i]}` : ''}`);
      b.disabled = låst;
    });
    lapper.innerHTML = '';
    o.folk.filter(n => !plass.includes(n)).forEach(n => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = n;
      b.setAttribute('aria-pressed', navn === n);
      b.onclick = () => {
        if (pakke !== null) return sett(n, pakke);
        navn = navn === n ? null : n;
        vis();
      };
      lapper.append(b);
    });
    lapper.hidden = låst;
    sjekk.hidden = låst;
    sjekk.disabled = plass.some(n => !n);
  }
  knapper.forEach((b, i) => {
    b.onclick = () => {
      if (navn) return sett(navn, i);
      if (plass[i]) {
        navn = plass[i];
        plass[i] = null;
        pakke = null;
        endret();
      } else pakke = pakke === i ? null : i;
      vis();
    };
  });
  rot.querySelectorAll('.tråder button').forEach(b => {
    b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  });
  sjekk.onclick = () => o.tråder.every(t => trådStemmer(o, plass, t)) ? løst(plass[o.stjerne]) : feil();
  vis();
  return { plasser: sett };
}
