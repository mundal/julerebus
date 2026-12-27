// Tegninger til krimgåten (se nr. 6)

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
