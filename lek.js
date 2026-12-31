// Egne oppgavetyper: krim (mistenkte), tett på (motiv) og hytta (scene).

// Ansiktene i krimgåten. Hver egenskap kan være med i et spor.
const ansikt = p => {
  const { hud = '#f2c6a0', hår = '#7a4a24', genser = '#2f6fb0', langt } = p;
  return `<svg viewBox="0 0 100 116" aria-hidden="true">
  ${langt ? `<path fill="${hår}" d="M22 50c0-42 56-42 56 0v38H22z"/>` : ''}
  <path fill="${genser}" d="M8 116c0-24 14-32 32-34h20c18 2 32 10 32 34z"/>
  ${p.striper ? '<path stroke="#fff" stroke-width="6" fill="none" d="M15 97h70M9 111h82"/>' : ''}
  <path fill="${hud}" d="M41 70h18v14q-9 8-18 0z"/>
  <circle cx="24" cy="52" r="6" fill="${hud}"/><circle cx="76" cy="52" r="6" fill="${hud}"/>
  <path fill="${hud}" d="M26 46c0-32 48-32 48 0 0 20-8 34-24 34S26 66 26 46z"/>
  <path fill="${hår}" d="M24 46c-2-36 54-36 52 0-6-3-9-9-10-15-10 6-26 7-34 4-1 5-4 9-8 11z"/>
  ${p.skjegg ? `<path fill="${hår}" d="M26 50c4 8 10 10 16 8q8-4 16 0c6 2 12 0 16-8 1 24-9 36-24 36S25 74 26 50z"/>` : ''}
  <circle cx="40" cy="49" r="3" fill="#161f5c"/><circle cx="60" cy="49" r="3" fill="#161f5c"/>
  <path d="M43 66q7 6 14 0" fill="none" stroke="#8c2f2a" stroke-width="3" stroke-linecap="round"/>
  ${p.fregner ? '<g fill="#a4562a"><circle cx="32" cy="57" r="1.700"/><circle cx="37" cy="59" r="1.700"/><circle cx="33" cy="62" r="1.700"/><circle cx="68" cy="57" r="1.700"/><circle cx="63" cy="59" r="1.700"/><circle cx="67" cy="62" r="1.700"/></g>' : ''}
  ${p.briller ? '<g fill="#fff" fill-opacity=".35" stroke="#161f5c" stroke-width="3"><circle cx="39" cy="49" r="9"/><circle cx="61" cy="49" r="9"/><path d="M48 48h4"/></g>' : ''}
  ${p.ørering ? '<g fill="none" stroke="#e0a100" stroke-width="3"><circle cx="22" cy="63" r="5"/><circle cx="78" cy="63" r="5"/></g>' : ''}
  ${p.lue ? '<path fill="#d23b33" d="M24 34C26 4 74 4 76 34z"/><path fill="#f3f5ff" d="M20 30h60v11H20z"/><circle cx="50" cy="9" r="7" fill="#f3f5ff"/>' : ''}
  ${p.skjerf ? '<path fill="#1f8a5c" d="M30 78q20 12 40 0v13q-20 11-40 0z"/><path fill="#1f8a5c" d="M56 88h13v26H56z"/><path stroke="#f3f5ff" stroke-width="3" d="M56 104h13"/>' : ''}
  ${p.sløyfe ? '<path fill="#161f5c" d="M50 90 32 80v20zM50 90l18-10v20z"/><circle cx="50" cy="90" r="4.500" fill="#ffc163"/>' : ''}
  </svg>`;
};

// Motivene i «tett på»: tegning på 200 × 200 og punktet man starter helt inntil
const motiver = {
  vott: { x: 101, y: 118, svg: `<path fill="#c8352e" d="M58 142V70c0-44 74-44 74 0v18l16-14c14-10 28 6 18 18l-34 38v12z"/><path fill="#fff" d="M95 48l9 9-9 9-9-9zM95 78l9 9-9 9-9-9zM72 63l8 8-8 8-8-8zM118 63l8 8-8 8-8-8zM72 93l8 8-8 8-8-8zM118 93l8 8-8 8-8-8zM95 108l9 9-9 9-9-9z"/><path fill="#fff" d="M52 138h86v36H52z"/><path stroke="#c8352e" stroke-width="5" d="M64 138v36M78 138v36M92 138v36M106 138v36M120 138v36"/>` },
  klementin: { x: 74, y: 124, svg: `<circle cx="100" cy="112" r="68" fill="#f58a1f"/><path fill="#fff" opacity=".22" d="M52 96c6-22 24-34 44-36-16 8-28 22-32 40z"/><g fill="#d96f0c">${Array.from({ length: 46 }, (_, i) => { const r = 9 * Math.sqrt(i), v = i * 2.4; return `<circle cx="${(100 + r * Math.cos(v)).toFixed(1)}" cy="${(112 + r * Math.sin(v)).toFixed(1)}" r="1.600"/>`; }).join('')}</g><path fill="#3a7d2c" d="M100 50c10-28 42-34 60-24-10 20-34 32-60 24z"/><path stroke="#275c1e" stroke-width="2" fill="none" d="M100 50c18-4 36-12 52-22"/><path fill="#5b4a1f" d="M96 40h7v16h-7z"/>` },
  pepperkake: { x: 118, y: 66, svg: `<path fill="#a8632c" d="M100 178C40 134 18 104 24 70c6-36 56-42 76-8 20-34 70-28 76 8 6 34-16 64-76 108z"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" d="M100 160C56 126 36 100 40 74c5-24 40-30 60 8 20-38 55-32 60-8 4 26-16 52-60 86z"/><g fill="#fff"><circle cx="76" cy="100" r="5"/><circle cx="100" cy="112" r="5"/><circle cx="124" cy="100" r="5"/><circle cx="100" cy="134" r="5"/></g>` },
  julekule: { x: 76, y: 86, svg: `<path stroke="#7a6a3a" stroke-width="3" d="M100 0v26"/><circle cx="100" cy="116" r="66" fill="#c8352e"/><path fill="#8f1f22" opacity=".55" d="M160 89a66 66 0 0 1-104 76c50 14 96-20 104-76z"/><path fill="#ffc163" d="M36 104q64 24 128 0l2 14q-66 24-132 0z"/><ellipse cx="74" cy="80" rx="11" ry="17" fill="#fff" opacity=".8" transform="rotate(35 74 80)"/><path fill="#d9a62e" d="M86 34h28v20H86z"/><circle cx="100" cy="28" r="7" fill="none" stroke="#d9a62e" stroke-width="4"/>` },
  skøyte: { x: 105, y: 62, svg: `<path fill="#fff" stroke="#8593c9" stroke-width="4" stroke-linejoin="round" d="M58 22h56l4 66c20 8 48 12 52 34v14H56c-6-40 2-70 2-114z"/><path stroke="#161f5c" stroke-width="4" stroke-linecap="round" d="M88 36l26 8M90 50l25 8M92 64l25 8M94 78l25 8M114 36l-24 14M115 50l-23 14M117 64l-23 14"/><path fill="#6a3b20" d="M54 134h118v10H54z"/><path fill="#9aa5bd" d="M70 144h10v18H70zM142 144h10v18h-10z"/><path fill="#b9c3d8" d="M40 160h138c10 0 12-8 10-14 10 10 4 24-10 24H40z"/>` },
  gulrot: { x: 88, y: 104, svg: `<path fill="#3f8f35" d="M128 66c-6-26 4-44 14-54 4 16 4 26 0 38 10-14 24-22 40-22-6 16-18 26-32 32 12-2 24 0 34 8-18 10-36 10-52 2z"/><path fill="#ee7a1a" d="M122 58c22-2 36 16 28 36C134 134 70 170 18 184 32 132 84 64 122 58z"/><path fill="none" stroke="#c45c0b" stroke-width="4" stroke-linecap="round" d="M96 78l18 14M78 102l22 16M60 124l16 12M118 112l12 8M46 148l10 8"/>` },
  stjerne: { x: 116, y: 88, svg: `<path fill="#d9a62e" d="M98 0h4v24h-4z"/><path fill="#ffc21a" d="M100 14l24 56 60 6-46 40 14 60-52-32-52 32 14-60-46-40 60-6z"/><path fill="#e59f00" d="M100 14v88l24-32zM184 76l-84 26 38 14zM152 176l-52-74v42zM48 176l52-74-38 14zM16 76l84 26-24-32z"/><g fill="#fff6d0"><circle cx="100" cy="102" r="9"/><circle cx="100" cy="66" r="5"/><circle cx="136" cy="90" r="5"/><circle cx="122" cy="132" r="5"/><circle cx="78" cy="132" r="5"/><circle cx="64" cy="90" r="5"/></g>` },
  stjerneskudd: { x: 112, y: 70, svg: `<path stroke="#6d6f7c" stroke-width="4" stroke-linecap="round" d="M96 78 58 186"/><path stroke="#3d3f4a" stroke-width="8" stroke-linecap="round" d="M96 78 80 124"/><g stroke-linecap="round">${Array.from({ length: 28 }, (_, i) => { const v = i * Math.PI / 14, r = [62, 36, 50, 28][i % 4]; return `<path stroke="${i % 2 ? '#ffc21a' : '#f58a1f'}" stroke-width="3" d="M${(98 + 10 * Math.cos(v)).toFixed(1)} ${(72 + 10 * Math.sin(v)).toFixed(1)}L${(98 + r * Math.cos(v)).toFixed(1)} ${(72 + r * Math.sin(v)).toFixed(1)}"/><circle cx="${(98 + (r + 6) * Math.cos(v)).toFixed(1)}" cy="${(72 + (r + 6) * Math.sin(v)).toFixed(1)}" r="2.200" fill="#ffc21a"/>`; }).join('')}</g><circle cx="98" cy="72" r="13" fill="#fff6d0"/>` },
  glass: { x: 103, y: 68, svg: `<path fill="#fff" opacity=".75" d="M76 14h48c4 44 2 84-24 92-26-8-28-48-24-92z"/><path fill="#f6cf5a" d="M75 38h50c1 34-3 60-25 67-22-7-26-33-25-67z"/><path fill="#fff6d0" d="M75 38h50v5H75z"/><g fill="#fff6d0"><circle cx="92" cy="62" r="2.500"/><circle cx="104" cy="54" r="2"/><circle cx="110" cy="70" r="3"/><circle cx="97" cy="78" r="2"/><circle cx="103" cy="90" r="2.500"/><circle cx="86" cy="52" r="2"/><circle cx="116" cy="56" r="2"/></g><path fill="none" stroke="#8593c9" stroke-width="3" d="M76 14h48c4 44 2 84-24 92-26-8-28-48-24-92z"/><path stroke="#8593c9" stroke-width="5" d="M100 106v66"/><path fill="#c9d2f2" stroke="#8593c9" stroke-width="3" d="M66 182c0-10 68-10 68 0z"/>` },
  lys: { x: 96, y: 107, svg: `<path fill="#f3e4c0" d="M76 78h48v88H76z"/><path fill="#fff7e2" d="M76 78h48v10c0 8-8 8-8 0-2-6-8-4-8 4v18c0 8-10 8-10 0V92c0-6-8-6-8 0v8c0 8-14 6-14-4z"/><path fill="#dcc795" opacity=".6" d="M114 98h10v68h-10z"/><path stroke="#161f5c" stroke-width="3" d="M100 80V64"/><path fill="#ff9d2e" d="M100 14c18 22 20 34 16 44-6 14-26 14-32 0-4-10 2-22 16-44z"/><path fill="#ffe27a" d="M100 36c9 12 10 18 7 24-3 7-11 7-14 0-3-6 0-12 7-24z"/><path fill="#c8352e" d="M44 162h112c0 16-16 24-32 24H76c-16 0-32-8-32-24z"/><circle cx="164" cy="168" r="11" fill="none" stroke="#c8352e" stroke-width="7"/>` },
};
const utsnitt = [36, 58, 88, 130, 200];
function zoom(svg, m, trinn, straks) {
  const { x, y } = motiver[m];
  const mål = utsnitt[trinn];
  const plass = b => {
    const k = (a, s) => Math.min(Math.max(a - s / 2, 0), 200 - s);
    svg.setAttribute('viewBox', `${k(x, b)} ${k(y, b)} ${b} ${b}`);
  };
  const fra = +svg.dataset.b || mål;
  svg.dataset.b = mål;
  if (straks || fra === mål) return plass(mål);
  const start = performance.now();
  (function steg(nå) {
    if (+svg.dataset.b !== mål) return;
    const t = Math.min(Math.max((nå - start) / 700, 0), 1);
    plass(fra + (mål - fra) * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(steg);
  })(start);
}

// Tingene man undersøker på hytta
const rekke = (...l) => l.map(t => `<p class="linje">${t}</p>`).join('');
const scener = {
  klokke: () => `<svg class="stor" viewBox="0 0 200 200" role="img" aria-label="En veggklokke. Den lille viseren står mellom 7 og 8, og den store på 8."><circle cx="100" cy="100" r="92" fill="#fff" stroke="#6a3b20" stroke-width="12"/>${Array.from({ length: 12 }, (_, i) => { const v = (i + 1) * Math.PI / 6; return `<text x="${(100 + 70 * Math.sin(v)).toFixed(1)}" y="${(107 - 70 * Math.cos(v)).toFixed(1)}" text-anchor="middle" font-size="19" font-weight="700" fill="#161f5c">${i + 1}</text>`; }).join('')}<path stroke="#161f5c" stroke-width="8" stroke-linecap="round" d="M100 100V62" transform="rotate(230 100 100)"/><path stroke="#161f5c" stroke-width="5" stroke-linecap="round" d="M100 100V46" transform="rotate(240 100 100)"/><circle cx="100" cy="100" r="7" fill="#d23b33"/></svg>`,
  dyr: () => `<p class="linje brett">🦊 🦌 🦉 🦌<br>🦊 🦊 🦌 🦊</p><p class="lås">🦊 🦌 🦉</p>`,
  kopper: () => rekke('☕ + ☕ = 10', '☕ + 🍪 = 8', '🍪 + 🕯️ = 7', '☕ + 🍪 + 🕯️ = ?'),
  bøker: () => `<div class="hylle">${[['blå', '#2f5fc4', 7], ['rød', '#c8352e', 2], ['oransje', '#e07b16', 9], ['grønn', '#2f7d45', 6]].map(([n, f, t]) => `<span><b style="background:${f}">${t}</b>${n}</span>`).join('')}</div>`,
  rute: () => '<p class="dugg"><span>SE UNDER<br>MATTA</span></p>',
  brev: () => '<p class="linje brett">16 &nbsp; 5 &nbsp; 9 &nbsp; 19</p>',
  kart: () => `<div class="kart">${['🏠', '', '🌲', '', '⛄', '', '🦌', '', '', '', '🌲', '', '⛷️', '', '🎁', '⛄', '', '🛷', '', '🌲', '🎄', '', '', '🦌', ''].map(t => `<span>${t}</span>`).join('')}</div>`,
  safe: () => '<p class="lås">🍪 🦉 📘 ☕</p>',
};
