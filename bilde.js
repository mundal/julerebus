// Tegner resultatet som et bilde (1080 × 1350) til deling. Bokstavene er med vilje utelatt.
async function lagBilde({ tittel, fest, vegg, dør, farger, merker, tid, detaljer }) {
  await Promise.all([600, 800].map(v => document.fonts.load(`${v} 80px "Schibsted Grotesk"`)));
  const B = 1080, H = 1350, M = 80, bakke = 1180;
  const c = document.createElement('canvas');
  c.width = B;
  c.height = H;
  const x = c.getContext('2d');
  const NATT = '#161f5c', KARM = '#f3f5ff', GUL = '#ffc163';
  const flate = (farge, ...p) => {
    x.fillStyle = farge;
    x.beginPath();
    p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b));
    x.fill();
  };
  const skygge = (styrke, ...p) => { x.globalAlpha = styrke; flate(NATT, ...p); x.globalAlpha = 1; };
  const sti = (d, farge, px, py, s) => {
    x.save();
    x.translate(px, py);
    x.scale(s, s);
    x.fillStyle = farge;
    x.fill(new Path2D(d));
    x.restore();
  };
  const prikk = (px, py, r, farge) => { x.fillStyle = farge; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
  // Krymper teksten til den får plass i bredden
  const skriv = (tekst, px, py, str, vekt, maks) => {
    do { x.font = `${vekt} ${str}px "Schibsted Grotesk", sans-serif`; str -= 2; } while (x.measureText(tekst).width > maks);
    x.fillText(tekst, px, py);
  };

  // Vegg og snø
  x.fillStyle = vegg;
  x.fillRect(0, 0, B, H);
  x.globalAlpha = 0.16;
  x.fillStyle = NATT;
  for (let y = 56; y < bakke; y += 60) x.fillRect(0, y, B, 4);
  x.globalAlpha = 1;
  x.fillStyle = '#e8edfa';
  x.fillRect(0, bakke, B, H - bakke);

  // Tekst
  x.fillStyle = '#fff';
  x.letterSpacing = '-2px';
  skriv(tittel, M, 142, 88, 800, B - 2 * M);
  x.letterSpacing = '-1px';
  x.fillStyle = GUL;
  skriv(tid, M, 236, 66, 800, B - 2 * M);
  x.letterSpacing = '0px';
  x.fillStyle = '#fff';
  skriv(detaljer, M, 296, 40, 600, B - 2 * M);

  // Vinduer: stjerne når rebusen ble løst uten hint, mørkt når den ikke ble løst (null)
  const g = 26, rader = Math.ceil(merker.length / 4), topp = 344;
  const b = (B - 2 * M - 3 * g) / 4;
  const h = (846 - topp - (rader - 1) * g) / rader;
  merker.forEach((n, i) => {
    const vx = M + (i % 4) * (b + g), vy = topp + Math.floor(i / 4) * (h + g);
    skygge(0.45, [vx, vy + 8], [vx + b, vy + 8], [vx + b, vy + h + 8], [vx, vy + h + 8]);
    x.fillStyle = KARM;
    x.fillRect(vx, vy, b, h);
    const l = vx + 12, r = vx + b - 12, t = vy + 12, u = vy + h - 12, d = 22;
    const skyv = (1.5 - i % 4) * 9;
    const il = l + d + skyv, ir = r - d + skyv, it = t + 14, iu = u - 34;
    flate(n === null ? '#31429f' : farger[i % farger.length], [l, t], [r, t], [r, u], [l, u]);
    skygge(0.16, [l, t], [il, it], [il, iu], [l, u]);
    skygge(0.16, [r, t], [ir, it], [ir, iu], [r, u]);
    skygge(0.36, [l, u], [il, iu], [ir, iu], [r, u]);
    const mx = (il + ir) / 2, my = (it + iu) / 2;
    if (n === null) return;
    if (n) {
      x.fillStyle = NATT;
      x.textAlign = 'center';
      skriv(n, mx, my + 16, 52, 800, ir - il - 10);
      x.textAlign = 'left';
    } else {
      flate(NATT, ...Array.from({ length: 10 }, (_, k) => {
        const v = -Math.PI / 2 + k * Math.PI / 5, R = k % 2 ? 20 : 48;
        return [mx + Math.cos(v) * R, my + 4 + Math.sin(v) * R];
      }));
    }
  });

  // Åpen dør med juletre
  const dx = 450, dy = 886, db = 184;
  x.fillStyle = KARM;
  x.fillRect(dx - 12, dy - 12, db + 24, bakke - dy + 12);
  x.fillStyle = GUL;
  x.fillRect(dx, dy, db, bakke - dy);
  x.fillStyle = '#9c6a35';
  x.fillRect(dx, bakke - 42, db, 42);
  const s = 1.9, tx = dx - 4, ty = bakke - 142 * s;
  sti('M52 128h10v14H52z', '#7c4f28', tx, ty, s);
  sti('M57 44 74 76H66l16 28H72l16 28H26l16-28H32l16-28H40z', '#1f6b4f', tx, ty, s);
  sti('M57 34l3 7 7 .5-5.500 4.500 2 7-6.500-4-6.500 4 2-7-5.500-4.500 7-.5z', '#d23b33', tx, ty, s);
  [[57, 70], [48, 96], [67, 112]].forEach(([a, e]) => prikk(tx + a * s, ty + e * s, 5, '#ffe2a0'));
  flate(dør, [dx, dy], [dx - 84, dy - 26], [dx - 84, bakke + 28], [dx, bakke]);
  skygge(0.22, [dx - 14, dy + 158], [dx - 70, dy + 162], [dx - 70, bakke - 2], [dx - 14, bakke - 22]);
  x.strokeStyle = '#1f6b4f';
  x.lineWidth = 13;
  x.beginPath();
  x.ellipse(dx - 42, dy + 76, 19, 40, 0, 0, 7);
  x.stroke();

  // Graner
  [[M + 20, 1.75], [B - M - 195, 1.75]].forEach(([gx, k]) => {
    const gy = bakke - 122 * k;
    sti('M50 6 76 48H64l22 36H70l24 38H6l24-38H14l22-36H24z', '#1a2568', gx, gy, k);
    [[50, 30], [40, 62], [62, 76], [34, 102]].forEach(([a, e]) => prikk(gx + a * k, gy + e * k, 7, GUL));
  });

  // Raketter på nyttårsaften
  if (fest) [[900, 150, 92, GUL], [765, 268, 50, '#f7a8c4'], [1010, 292, 52, '#8fe0c0'], [300, 960, 66, '#f7a8c4'], [800, 950, 66, '#8fe0c0']].forEach(([px, py, r, farge]) => {
    for (let k = 0; k < 24; k++) {
      const v = k * Math.PI / 12, u = k % 2 ? 1 : 0.65;
      [0.4, 0.7, 1].forEach((d, j) => prikk(px + Math.cos(v) * r * d * u, py + Math.sin(v) * r * d * u, 2 + j * 1.4, k % 2 ? farge : '#fff'));
    }
  });

  // Snøfnugg på faste plasser, utenom teksten
  for (let i = 0; i < (fest ? 0 : 70); i++) {
    const px = (i * 397 + 60) % B, py = (i * 211 + 30) % bakke;
    if (py > 60 && py < 320 && px < 900) continue;
    prikk(px, py, 2.5 + i % 4, 'rgb(255 255 255 / .9)');
  }

  x.fillStyle = NATT;
  x.textAlign = 'center';
  skriv(fest ? 'Takk for i år, og godt nyttår!' : 'Klarer du det bedre?', B / 2, 1252, 40, 600, B - 2 * M);
  skriv('jul.heimekontoret.no', B / 2, 1314, 54, 800, B - 2 * M);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
