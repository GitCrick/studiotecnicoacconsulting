/* Servizi, versione realistica: stesso modello 3D, con materiali fotografici stesi sulle facce.
   Quattro scene, una per voce. Cambiano col cursore, col focus, col tocco e scrollando. */
(function () {
  const sez = document.getElementById('servizi');
  const cv = document.getElementById('modello');
  if (!sez || !cv) return;
  const g = cv.getContext('2d');
  const voci = [...sez.querySelectorAll('.voce')];
  /* ---- materiali (img/modello) ---- */
  const M = {};
  // i materiali si scaricano dopo il resto della pagina, per non rallentare l'apertura
  const carica = () => {
  ['erba-su', 'vegetale-x', 'vegetale-y', 'argilla-su', 'argilla-x', 'argilla-y', 'ghiaia-su', 'ghiaia-x', 'ghiaia-y', 'roccia-su', 'roccia-x', 'roccia-y', 'cemento'].forEach((n) => {
      const i = new Image(); i.onload = () => { M[n] = i; if (Object.keys(M).length === 13) disegna(performance.now()); }; i.src = 'img/modello/' + n + '.webp';
    });
  };
  if (document.readyState === 'complete') carica(); else addEventListener('load', carica, { once: true });
  const TERRA = ['vegetale', 'argilla', 'ghiaia', 'roccia'];
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const largo = matchMedia('(min-width: 901px)');

  /* ---- misure del modello (x e y in pianta, z in alto) ---- */
  const L = 4.6;                                   // mezzo lato del blocco di terreno
  const Z = [0, -1.05, -2.55, -5, -7];             // prato e terreno vegetale, argilla e limo, sabbia e ghiaia, roccia                   // quote degli strati
  const COL = [[92, 66, 44], [150, 118, 78], [178, 160, 128], [112, 112, 114]];
  const N = 4, HP = 1.45, B0 = .34, E = 2.5;       // piani, altezza piano, platea, mezzo edificio
  const PIL = [-2.3, 0, 2.3];
  const ROSSO = [226, 35, 26], CHIARO = [238, 241, 250];

  /* ---- le quattro scene ---- */
  const SCENE = [
    { yaw: .62, pit: .46, zoom: 1.04, cz: 1.15, apri: 0, a0: 1, a1: 1, a2: 1, a3: 1, casa: 1, rinf: 1, pali: 0, sonda: 0, macchia: 0 },
    { yaw: .98, pit: .56, zoom: 1.02, cz: -.75, apri: 0, a0: .2, a1: .42, a2: 1, a3: 1, casa: .2, rinf: 0, pali: 0, sonda: 0, macchia: 1 },
    { yaw: .5, pit: .4, zoom: .86, cz: -3.7, apri: 1, a0: 1, a1: 1, a2: 1, a3: 1, casa: 0, rinf: 0, pali: 0, sonda: 1, macchia: 0 },
    { yaw: .8, pit: .3, zoom: .93, cz: -1.15, apri: 0, a0: .13, a1: .13, a2: .2, a3: .24, casa: .5, rinf: 0, pali: 1, sonda: 0, macchia: 0 },
  ];
  const ETI = [
    [['Rinforzo antisismico', 1, () => [2.3, 1.15, B0 + HP * 3.45], .93, .2], ['Telaio dell\'edificio', -1, () => [-2.3, 2.3, B0 + HP * 2.4], .06, .27]],
    [['Pozzo di estrazione', 1, () => [3.6, 1.2, .9], .93, .2], ['Terreno inquinato', -1, () => [1.7, 3.3, -2.3], .06, .9]],
    [['Sondaggio', 1, () => [3.1, 3.1, 1.7], .93, .2], ['Strati del terreno', -1, () => [-L, L, -4.3], .07, .86]],
    [['Platea', 1, () => [2.95, 0, .2], .93, .24], ['Pali', -1, () => [-2.3, 2.3, -4.6], .07, .86]],
  ];
  const S = { ...SCENE[0] }, V = {}, peso = [1, 0, 0, 0];
  for (const k in S) V[k] = 0;
  let G = 0, Gmeta = 0;                           // 0 = notte, 1 = giorno
  const mix = (a, b) => a.map((v, i) => v + (b[i] - v) * G);
  const rgba = (q) => 'rgba(' + q.slice(0, 3).map(Math.round).join(',') + ',' + q[3].toFixed(3) + ')';
  let scena = 0, t0 = 0, mx = 0, my = 0, rx = 0, ry = 0, W = 0, H = 0, dpr = 1, visibile = false, ultimo = 0, raf = 0;

  /* ---- proiezione ---- */
  let c = 1, s = 0, sp = 0, cp = 1, k = 1, ox = 0, oy = 0;
  const P = (x, y, z) => [ox + (x * c - y * s) * k, oy + ((x * s + y * c) * sp - (z - S.cz) * cp) * k];
  const prof = (x, y) => x * s + y * c;
  const rgb = (q, m, a = 1) => 'rgba(' + q.map((v) => Math.min(255, Math.round(v * m))).join(',') + ',' + a + ')';
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const dolce = (v) => { v = lim(v); return 1 - Math.pow(1 - v, 3); };
  function faccia(p, riemp, bordo, sp2 = 1) {
    g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
    g.closePath();
    if (riemp) { g.fillStyle = riemp; g.fill(); }
    if (bordo) { g.strokeStyle = bordo; g.lineWidth = sp2; g.stroke(); }
  }
  /* scatola; d0 e d1 spostano in x la base e la cima (oscillazione) */
  function scatola(x0, y0, z0, x1, y1, z1, q, a = 1, bordo, d0 = 0, d1 = 0) {
    const X = s > 0 ? x1 : x0, Y = c > 0 ? y1 : y0;
    faccia([P(X + d0, y0, z0), P(X + d0, y1, z0), P(X + d1, y1, z1), P(X + d1, y0, z1)], rgb(q, .78, a), bordo);
    faccia([P(x0 + d0, Y, z0), P(x1 + d0, Y, z0), P(x1 + d1, Y, z1), P(x0 + d1, Y, z1)], rgb(q, .6, a), bordo);
    faccia([P(x0 + d1, y0, z1), P(x1 + d1, y0, z1), P(x1 + d1, y1, z1), P(x0 + d1, y1, z1)], rgb(q, 1, a), bordo);
  }
  /* stende un materiale sul parallelogramma A-B-D; ombra da 0 a 1, luce la sfumatura lungo il lato */
  function stendi(n, A, B, D, ombra, a, sx = 0, sy = 0, sw = 0, sh = 0, luce) {
    const i = M[n]; if (!i || a < .01) return; sw = sw || i.width; sh = sh || i.height;
    const prima = g.globalAlpha; g.save(); g.globalAlpha = prima * a;
    g.transform((B[0] - A[0]) / sw, (B[1] - A[1]) / sw, (D[0] - A[0]) / sh, (D[1] - A[1]) / sh, A[0], A[1]);
    g.drawImage(i, sx, sy, sw, sh, 0, 0, sw, sh); g.restore();
    const q = [A, B, [B[0] + D[0] - A[0], B[1] + D[1] - A[1]], D];
    g.globalAlpha = prima * a;
    if (luce) { const l = g.createLinearGradient(A[0], A[1], B[0], B[1]); l.addColorStop(0, 'rgba(8,8,30,' + luce[0] + ')'); l.addColorStop(1, 'rgba(8,8,30,' + luce[1] + ')'); faccia(q, l); }
    else if (ombra > 0) faccia(q, 'rgba(8,8,30,' + ombra + ')'); else if (ombra < 0) faccia(q, 'rgba(255,255,255,' + -ombra + ')');
    g.globalAlpha = prima;
  }
  const RIS = 84, pez = (v, m) => { const q = Math.abs(v * 137.3) % 1; return Math.floor(q * Math.max(0, 403 - m)); };
  /* elemento in cemento: lastra o pilastro */
  function cemento(x0, y0, z0, x1, y1, z1, d0 = 0, d1 = 0, scuro = 0, pil = false) {
    const X = s > 0 ? x1 : x0, Y = c > 0 ? y1 : y0, lx = (x1 - x0) * RIS, ly = (y1 - y0) * RIS, h = Math.max(6, (z1 - z0) * RIS), o = pez(x0 + y0 * 3 + z0 * 7, Math.max(lx, ly, h));
    const f = (w) => Math.min(403, w);
    stendi('cemento', P(X + d1, y0, z1), P(X + d1, y1, z1), P(X + d0, y0, z0), .24 + scuro, 1, o, o, f(ly), f(h));
    stendi('cemento', P(x0 + d1, Y, z1), P(x1 + d1, Y, z1), P(x0 + d0, Y, z0), .5 + scuro, 1, o, o, f(lx), f(h));
    if (!pil) stendi('cemento', P(x0 + d1, y0, z1), P(x1 + d1, y0, z1), P(x0 + d1, y1, z1), scuro * 1.2 - .02, 1, 0, 0, f(lx), f(ly));
    if (pil) { // ombra sotto il solaio e alla base
      const lu = (p0, p1, f) => { const w = g.createLinearGradient(p1[0], p1[1], p0[0], p0[1]); w.addColorStop(0, 'rgba(8,8,30,.62)'); w.addColorStop(.34, 'rgba(8,8,30,.12)'); w.addColorStop(.8, 'rgba(8,8,30,0)'); w.addColorStop(1, 'rgba(8,8,30,.3)'); faccia(f, w); };
      lu(P(X + d0, y0, z0), P(X + d1, y0, z1), [P(X + d0, y0, z0), P(X + d0, y1, z0), P(X + d1, y1, z1), P(X + d1, y0, z1)]);
      lu(P(x0 + d0, Y, z0), P(x0 + d1, Y, z1), [P(x0 + d0, Y, z0), P(x1 + d0, Y, z0), P(x1 + d1, Y, z1), P(x0 + d1, Y, z1)]);
    } else { // spigolo illuminato
      const a = P(X + d1, y0, z1), b = P(X + d1, Y, z1), e = P(s > 0 ? x0 + d1 : x1 + d1, Y, z1); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = Math.max(.7, k * .014); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(e[0], e[1]); g.stroke();
    }
  }
  /* vetrata di una campata: vetro, riflesso, infissi; accesa = luce calda dentro */
  const ACCESE = [[1, 1, 1, 1], [1, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 0]];
  function vetrata(lato, C, u0, u1, z0, z1, d0, d1, accesa, terra) {
    const Q = lato === 'x' ? (u, z, d) => P(C + d, u, z) : (u, z, d) => P(u + d, C, z);
    const at = (u, t) => Q(u, z0 + (z1 - z0) * t, d0 + (d1 - d0) * t);
    const q = [at(u0, 0), at(u1, 0), at(u1, 1), at(u0, 1)];
    const v = g.createLinearGradient(q[3][0], q[3][1], q[0][0], q[0][1]);
    // tutte uguali: di notte riflettono il blu, di giorno il cielo caldo
    v.addColorStop(0, rgba(mix([150, 172, 236, .6], [255, 236, 212, .82])));
    v.addColorStop(.5, rgba(mix([62, 76, 150, .62], [244, 168, 118, .66])));
    v.addColorStop(1, rgba(mix([22, 26, 70, .78], [150, 86, 78, .72])));
    faccia(q, v);
    if (lato === 'y') faccia(q, 'rgba(8,8,30,.16)');
    const w = u1 - u0, rif = [at(u0 + w * .12, 0), at(u0 + w * .34, 0), at(u0 + w * .62, 1), at(u0 + w * .4, 1)];
    faccia(rif, 'rgba(255,255,255,' + (.12 + G * .1) + ')');
    g.strokeStyle = 'rgba(28,30,44,.9)'; g.lineWidth = Math.max(.8, k * .028); g.beginPath();
    const n = terra ? 4 : 3;
    for (let j = 1; j < n; j++) { const a = at(u0 + w * j / n, 0), b = at(u0 + w * j / n, 1); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
    if (!terra) { const a = at(u0, .74), b = at(u1, .74); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
    g.moveTo(q[0][0], q[0][1]); g.lineTo(q[1][0], q[1][1]); g.lineTo(q[2][0], q[2][1]); g.lineTo(q[3][0], q[3][1]); g.closePath(); g.stroke();
  }
  /* ombra morbida in pianta: quadrati sempre piu' larghi */
  function ombraPianta(m, z, n, passo, al, dx = 0) { for (let i = n; i > 0; i--) { const q = m + i * passo; faccia([P(-q + dx, -q, z), P(q + dx, -q, z), P(q + dx, q, z), P(-q + dx, q, z)], 'rgba(8,8,30,' + al + ')'); } }
  /* asta d'acciaio verniciato */
  function asta3(a, e, w) {
    const L2 = Math.hypot(e[0] - a[0], e[1] - a[1]); if (L2 < 2) return; const nx = -(e[1] - a[1]) / L2, ny = (e[0] - a[0]) / L2, v = ny > 0 ? -1 : 1;
    const st = (col, lw, o) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0] + nx * o * v, a[1] + ny * o * v); g.lineTo(e[0] + nx * o * v, e[1] + ny * o * v); g.stroke(); };
    st('rgba(10,8,25,.28)', w * 1.1, -w * .75); st('#8E120C', w, 0); st('#DB2219', w * .74, w * .08); st('rgba(255,150,135,.85)', Math.max(.6, w * .16), w * .22);
  }
  function tubo(x, y, za, zb, r, q, a = 1) {
    const p = P(x, y, za), o = P(x, y, zb), R = r * k, e = R * sp;
    const gr = g.createLinearGradient(p[0] - R, 0, p[0] + R, 0);
    gr.addColorStop(0, rgb(q, .42, a)); gr.addColorStop(.24, rgb(q, .95, a)); gr.addColorStop(.36, rgb(q.map((v) => v * .7 + 90), 1, a)); gr.addColorStop(.5, rgb(q, .95, a)); gr.addColorStop(1, rgb(q, .32, a));
    g.fillStyle = gr; g.beginPath(); g.ellipse(o[0], o[1], R, e, 0, 0, Math.PI); g.lineTo(p[0] - R, p[1]);
    g.ellipse(p[0], p[1], R, e, 0, Math.PI, 0, true); g.closePath(); g.fill();
    g.fillStyle = rgb(q, 1.2, a); g.beginPath(); g.ellipse(p[0], p[1], R, e, 0, 0, 7); g.fill();
  }

  /* ---- disegni degli strati (posizioni fisse, calcolate una volta) ---- */
  const caso = (() => { let n = 7; return () => (n = (n * 16807) % 2147483647) / 2147483647; })();
  const segni = [0, 1, 2].map((i) => {
    const alt = Z[i] - Z[i + 1], r = [], pu = i === 1 ? .95 : .78, pv = i === 1 ? .36 : .56;
    for (let v = pv * .62, riga = 0; v < alt - .14; v += pv, riga++) for (let u = (riga % 2) * pu * .5 + .3; u < 2 * L - .3; u += pu) r.push([u + (caso() - .5) * .24, v + (caso() - .5) * .1, .75 + caso() * .5]);
    return r;
  });
  function trama(i, z, a) {
    if (a < .03) return;
    g.lineWidth = Math.max(.8, k * .022); g.strokeStyle = i === 0 ? 'rgba(41,38,95,' + .5 * a + ')' : 'rgba(214,220,255,' + .42 * a + ')';
    g.beginPath();
    for (let f = 0; f < 2; f++) {
      const X = s > 0 ? L : -L, Y = c > 0 ? L : -L;
      const q = f ? (u, v) => P(u - L, Y, z - v) : (u, v) => P(X, u - L, z - v);
      for (const [u, v, m] of segni[i]) {
        if (i === 0) { const r = .11 * m, A = q(u - r, v + r), B = q(u + r * .3, v - r), C = q(u + r, v + r * .8); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.closePath(); }
        else if (i === 1) { const A = q(u - .26 * m, v), B = q(Math.min(2 * L, u + .26 * m), v); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); }
        else for (let n = 0; n <= 8; n++) { const t = n * Math.PI / 4, A = q(u + Math.cos(t) * .19 * m, v + Math.sin(t) * .12 * m); n ? g.lineTo(A[0], A[1]) : g.moveTo(A[0], A[1]); }
      }
    }
    g.stroke();
  }

  /* ---- macchia inquinata: ogni granello va verso un pozzo e risale ---- */
  const POZZI = [[3.6, 1.2], [1.2, 3.6]];
  const grani = Array.from({ length: 120 }, (_, i) => {
    const r = Math.pow(caso(), .6), t = caso() * 6.283, f = caso() * 2 - 1, w = POZZI[i % 2];
    return { x: 2.3 + Math.cos(t) * r * 1.9, y: 2.3 + Math.sin(t) * r * 1.9, z: -1.95 + f * 1.25 * Math.sqrt(1 - r * r * .7), w, via: .9 + caso() * 5.2, r: .07 + caso() * .1 };
  });

  const goccia = document.createElement('canvas'); goccia.width = goccia.height = 64;
  { const h = goccia.getContext('2d'), q = h.createRadialGradient(23, 20, 2, 32, 32, 31); q.addColorStop(0, '#FF9C8C'); q.addColorStop(.25, '#EC3A2C'); q.addColorStop(.75, '#A3140D'); q.addColorStop(1, '#5E0A08'); h.fillStyle = q; h.beginPath(); h.arc(32, 32, 31, 0, 7); h.fill(); }

  /* ---- oggetti verticali che attraversano gli strati ---- */
  const quota = (i) => -i * 1.05 * S.apri;         // di quanto scende lo strato i quando il blocco si apre
  function pezzi(i, za, zb, dentro) {              // parte dell'oggetto dentro lo strato, oppure nel vuoto sopra
    if (dentro) { const a = Math.min(za, Z[i]), b = Math.max(zb, Z[i + 1]); return a > b ? [a + quota(i), b + quota(i)] : null; }
    if (i === 0 || zb >= Z[i] || S.apri < .01) return null;
    return [Z[i] + quota(i - 1), Z[i] + quota(i)];
  }

  function disegna(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round';
    const te = fermo ? 60 : (t - t0) / 1000;
    const yaw = S.yaw + rx * .16 + (fermo ? 0 : Math.sin(t / 4200) * .05), pit = S.pit - ry * .07;
    c = Math.cos(yaw); s = Math.sin(yaw); sp = Math.sin(pit); cp = Math.cos(pit);
    k = Math.min(W / 15.4, H / 14.2) * S.zoom; ox = W * (.5 - .035 * S.sonda); oy = (H + (largo.matches ? 76 : 0)) / 2;
    const A = [S.a0, S.a1, S.a2, S.a3], vivo = 1 - Math.min(1, S.apri);

    // ombra morbida sotto il blocco
    const om = P(0, 0, Z[3] + quota(3) - .5), R = L * 1.75 * k, gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    gr.addColorStop(0, rgba(mix([5, 4, 24, .6], [110, 40, 20, .32]))); gr.addColorStop(1, rgba(mix([5, 4, 24, 0], [110, 40, 20, 0])));
    g.save(); g.translate(om[0], om[1]); g.scale(1, Math.max(.25, sp)); g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();

    const paloGiu = (n) => S.pali * dolce((te - .25 - n * .07) / 1.15);
    const puntaSonda = -S.sonda * 6.7 * dolce((te - .5) / 2.6);
    const paliOrd = []; PIL.forEach((x, i) => PIL.forEach((y, j) => paliOrd.push([x, y, i + j]))); paliOrd.sort((a, b) => prof(a[0], a[1]) - prof(b[0], b[1]));

    /* terreno: dal basso verso l'alto */
    for (let i = 3; i >= 0; i--) {
      const z1 = Z[i] + quota(i), z0 = Z[i + 1] + quota(i), a = A[i], vetro = 1 - a;
      const bordo = 'rgba(220,226,255,' + (.22 + vetro * .4) + ')';
      if (a < .98) { // facce dietro, visibili solo quando il terreno diventa di vetro
        const X = s > 0 ? -L : L, Y = c > 0 ? -L : L;
        faccia([P(X, -L, z0), P(X, L, z0), P(X, L, z1), P(X, -L, z1)], rgb([60, 74, 140], .5, a * .5), 'rgba(220,226,255,' + .2 * vetro + ')');
        faccia([P(-L, Y, z0), P(L, Y, z0), P(L, Y, z1), P(-L, Y, z1)], rgb([60, 74, 140], .4, a * .5), 'rgba(220,226,255,' + .2 * vetro + ')');
        if (S.pali > .02) for (const [x, y, n] of paliOrd) {
          const p = pezzi(i, 0, -5.7 * paloGiu(n), true);
          if (p) {
            tubo(x, y, p[0], p[1], .2, ROSSO, Math.min(1, S.pali * 1.4));
            if (!fermo && te > 1.5) { // il carico che scende nei pali
              const q = -5.7 * (((te * .42 + n * .13) % 1)), zc = Math.min(q + .5, 0);
              const b = pezzi(i, zc, q, true); if (b) tubo(x, y, b[0], b[1], .205, [255, 190, 180], S.pali * .85);
            }
          }
        }
        if (S.macchia > .02) {
          const ci = te % 8.5;
          for (const o of grani) {
            const via = fermo ? 0 : lim((ci - o.via) / 1.5), su = lim((via - .6) / .4), av = lim(via / .6), m = av * av * (3 - 2 * av);
            const x = o.x + (o.w[0] - o.x) * m, y = o.y + (o.w[1] - o.y) * m, z = o.z + su * (0.1 - o.z);
            if (via >= 1 || z > Z[i] || z <= Z[i + 1]) continue;
            const p = P(x, y, z), nasce = fermo ? 1 : lim(ci / .7);
            const rr = o.r * k * 1.15 * (1 - m * .45); g.globalAlpha = S.macchia * nasce * .94; g.drawImage(goccia, p[0] - rr, p[1] - rr, rr * 2, rr * 2); g.globalAlpha = 1;
          }
          for (const w of POZZI) { const p = pezzi(i, 0, -3 * dolce(te / .9), true); if (p) { g.globalAlpha = S.macchia; tubo(w[0], w[1], p[0], p[1], .13, [214, 220, 255], .62); g.globalAlpha = 1; } }
        }
      }
      const X = s > 0 ? L : -L, Y = c > 0 ? L : -L, n = TERRA[i], av = a < .98 ? a * .9 + .04 : 1;
      stendi(n + '-x', P(X, -L, z1), P(X, L, z1), P(X, -L, z0), 0, av, 0, 0, 0, 0, [.2, 0]);
      stendi(n + '-y', P(-L, Y, z1), P(L, Y, z1), P(-L, Y, z0), 0, av, 0, 0, 0, 0, [.4, .18]);
      stendi(i ? n + '-su' : 'erba-su', P(-L, -L, z1), P(L, -L, z1), P(-L, L, z1), 0, av);
      if (i > 0 && S.apri > .02) { const sh = (1 - Math.min(1, S.apri)) * .5; faccia([P(-L, -L, z1), P(L, -L, z1), P(L, L, z1), P(-L, L, z1)], 'rgba(8,8,30,' + (.2 + sh) * a + ')'); }
      { // spigoli: luce sopra, ombra sotto; nel vetro diventano linee chiare
        const A1 = P(X, s > 0 === c > 0 ? -L : -L, z1), B1 = P(X, Y, z1), C1 = P(-X, Y, z1), A2 = P(X, -Y, z1);
        g.lineWidth = Math.max(.8, k * .02); g.strokeStyle = 'rgba(225,230,255,' + (.34 + vetro * .4) + ')'; g.beginPath(); g.moveTo(A2[0], A2[1]); g.lineTo(B1[0], B1[1]); g.lineTo(C1[0], C1[1]); g.stroke();
        const b0 = P(X, Y, z0); g.strokeStyle = 'rgba(225,230,255,' + (.16 + vetro * .4) + ')'; g.beginPath(); g.moveTo(B1[0], B1[1]); g.lineTo(b0[0], b0[1]); g.stroke();
        if (vetro > .02) { const p = [P(-L, -L, z1), P(L, -L, z1), P(L, L, z1), P(-L, L, z1)]; faccia(p, null, 'rgba(225,230,255,' + .5 * vetro + ')'); const q = [P(X, -Y, z0), P(X, Y, z0), P(-X, Y, z0)]; g.beginPath(); g.moveTo(q[0][0], q[0][1]); g.lineTo(q[1][0], q[1][1]); g.lineTo(q[2][0], q[2][1]); g.stroke(); }
      }
      // la sonda si vede nel vuoto tra uno strato e l'altro
      if (S.sonda > .02 && i > 0) { const p = pezzi(i, 0, puntaSonda, false); if (p && puntaSonda < Z[i]) { const q = P(3.1, 3.1, p[1]); g.fillStyle = 'rgba(23,22,58,' + .5 * S.sonda + ')'; g.beginPath(); g.ellipse(q[0], q[1], .34 * k, .34 * k * sp, 0, 0, 7); g.fill(); tubo(3.1, 3.1, p[0], p[1], .17, ROSSO, S.sonda); } }
    }

    /* onde del terremoto sulla superficie */
    if (S.rinf > .05 && !fermo && te < 5.6) {
      g.save(); g.beginPath(); [P(-L, -L, 0), P(L, -L, 0), P(L, L, 0), P(-L, L, 0)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip();
      const o = P(0, 0, 0);
      for (let i = 0; i < 4; i++) { const f = ((te * .55 + i / 4) % 1), r = (2.4 + f * 5) * k; g.strokeStyle = rgb(ROSSO, 1, S.rinf * (1 - f) * .75 * lim(1 - (te - 3) / 2.5)); g.lineWidth = k * .06; g.beginPath(); g.ellipse(o[0], o[1], r, r * sp, 0, 0, 7); g.stroke(); }
      g.restore();
    }

    /* teste dei pozzi e macchina di sondaggio */
    if (S.macchia > .02) for (const w of POZZI) { g.globalAlpha = S.macchia; cemento(w[0] - .3, w[1] - .3, 0, w[0] + .3, w[1] + .3, .28); tubo(w[0], w[1], .95, .28, .13, ROSSO); g.globalAlpha = 1; }

    /* edificio */
    const casa = S.casa;
    if (casa > .02) {
      g.globalAlpha = casa;
if (casa > .3) { g.globalAlpha = casa * casa; ombraPianta(E + .45, 0, 7, .1, .075, -.12); g.globalAlpha = casa; }
      cemento(-E - .45, -E - .45, 0, E + .45, E + .45, B0); ombraPianta(E - 1.5, B0, 9, .19, .085);
      const osc = fermo ? 0 : S.rinf * (.5 * Math.exp(-te * .95)) * Math.sin(te * 5.2);
      const sposta = (f) => osc * Math.pow(f / N, 1.25) * 1.5;
      const colonne = []; PIL.forEach((x) => PIL.forEach((y) => colonne.push([x, y]))); colonne.sort((a, b) => prof(a[0], a[1]) - prof(b[0], b[1]));
      for (let f = 0; f < N; f++) {
        const z0 = B0 + f * HP, z1 = z0 + HP - .17, d0 = sposta(f), d1 = sposta(f + 1), r = .15;
        const dietro = colonne.filter(([x, y]) => (s > 0 ? x < 2.3 : x > -2.3) && (c > 0 ? y < 2.3 : y > -2.3)), fuori = colonne.filter((p) => !dietro.includes(p));
        for (const [x, y] of dietro) cemento(x - r, y - r, z0, x + r, y + r, z1, d0, d1, x === 0 && y === 0 ? .3 : 0, true);
        { // facciate in vetro tra i pilastri esterni
          const X = s > 0 ? 2.3 : -2.3, Y = c > 0 ? 2.3 : -2.3, ac = ACCESE[f];
          [[-2.15, -.15], [.15, 2.15]].forEach(([u0, u1], j) => { vetrata('x', X, u0, u1, z0, z1, d0, d1, f === 0 || ac[j], f === 0); vetrata('y', Y, u0, u1, z0, z1, d0, d1, f === 0 || ac[j + 2], f === 0); });
        }
        for (const [x, y] of fuori) cemento(x - r, y - r, z0, x + r, y + r, z1, d0, d1, 0, true);
        const b = S.rinf * dolce((te - .55 - f * .17) / .7); // controventi rossi: si disegnano dal basso
        if (b > .01) {
          g.strokeStyle = rgb(ROSSO, 1.05); g.lineWidth = Math.max(2, k * .105);
          const X = s > 0 ? 2.3 : -2.3, Y = c > 0 ? 2.3 : -2.3;
          const asta = (a, e) => { asta3(a, [a[0] + (e[0] - a[0]) * b, a[1] + (e[1] - a[1]) * b], Math.max(2.4, k * .115)); };
          for (const [u, v] of [[-2.3, 0], [0, 2.3]]) {
            const p = (f % 2) === (u < 0 ? 0 : 1);
            asta(P(X + d0, p ? u : v, z0), P(X + d1, p ? v : u, z1)); asta(P((p ? u : v) + d0, Y, z0), P((p ? v : u) + d1, Y, z1));
          }
        }
        cemento(-E, -E, z1, E, E, z1 + .17, d1, d1);
        if (f === N - 1) { // tetto: parapetto e locale tecnico
          const zt = z1 + .17, h = .3, t = .12, P4 = [[-E, -E, E, -E + t], [-E, E - t, E, E], [-E, -E, -E + t, E], [E - t, -E, E, E]];
          P4.sort((a, b) => prof((a[0] + a[2]) / 2, (a[1] + a[3]) / 2) - prof((b[0] + b[2]) / 2, (b[1] + b[3]) / 2));
          const vano = [-1.6, -1.7, .2, -.2]; let fatto = false;
          for (const [x0, y0, x2, y2] of P4) { if (!fatto && prof((x0 + x2) / 2, (y0 + y2) / 2) > -1) { cemento(vano[0], vano[1], zt, vano[2], vano[3], zt + .75, d1, d1); fatto = true; } cemento(x0, y0, zt, x2, y2, zt + h, d1, d1); }
        }
        if (f < N - 1) { for (let i = 8; i > 0; i--) { const m = E - 1.5 + i * .17, z = z1 + .17; faccia([P(-m + d1, -m, z), P(m + d1, -m, z), P(m + d1, m, z), P(-m + d1, m, z)], 'rgba(8,8,30,.1)'); } }
      }
      g.globalAlpha = 1;
    }

    if (S.sonda > .02) { // cavalletto e asta
      g.globalAlpha = S.sonda; const u = P(3.1, 3.1, 2.7); g.strokeStyle = rgb(CHIARO, 1); g.lineWidth = Math.max(1.6, k * .075);
      for (const [x, y] of [[2.1, 2.5], [3.7, 2.3], [3.3, 4.1]]) { const p = P(x, y, 0), w = Math.max(2, k * .085); g.strokeStyle = '#4A4F66'; g.lineWidth = w; g.beginPath(); g.moveTo(u[0], u[1]); g.lineTo(p[0], p[1]); g.stroke(); g.strokeStyle = '#E4E8F5'; g.lineWidth = w * .4; g.beginPath(); g.moveTo(u[0] - w * .12, u[1]); g.lineTo(p[0] - w * .12, p[1]); g.stroke(); }
      tubo(3.1, 3.1, 2.5 - dolce((te - .5) / 2.6) * 1.1, 0, .17, ROSSO); g.globalAlpha = 1;
      // campione estratto: gli stessi strati, in una carota accanto al blocco
      const cx = W * (W < 560 ? .92 : .925), cw = Math.max(9, k * .36), y0 = H * .34, al = H * .4, tot = -Z[3];
      let y = y0;
      for (let i = 0; i < 4; i++) {
        const h = al * (Z[i] - Z[i + 1]) / tot, q = S.sonda * dolce((te - 1 - i * .65) / .8); if (q < .01) { y += h + 5; continue; }
        const gg = g.createLinearGradient(cx - cw, 0, cx + cw, 0); gg.addColorStop(0, rgb(COL[i], .6)); gg.addColorStop(.4, rgb(COL[i], 1.12)); gg.addColorStop(1, rgb(COL[i], .55));
        const yy = y + (1 - q) * 26, m = M[TERRA[i] + '-x']; g.globalAlpha = q; g.save(); g.beginPath(); g.roundRect(cx - cw, yy, cw * 2, h, i === 0 ? [cw * .4, cw * .4, 0, 0] : i === 3 ? [0, 0, cw * .4, cw * .4] : 0); g.clip();
        if (m) g.drawImage(m, 120, 0, m.height * cw * 2 / h, m.height, cx - cw, yy, cw * 2, h);
        const lu = g.createLinearGradient(cx - cw, 0, cx + cw, 0); lu.addColorStop(0, 'rgba(5,5,25,.75)'); lu.addColorStop(.3, 'rgba(255,255,255,.14)'); lu.addColorStop(.5, 'rgba(5,5,25,0)'); lu.addColorStop(1, 'rgba(5,5,25,.8)'); g.fillStyle = lu; g.fillRect(cx - cw, yy, cw * 2, h); g.restore(); g.globalAlpha = 1; y += h + 5;
      }
    }

    g.globalCompositeOperation = 'source-atop';
    { const q = g.createRadialGradient(W * .3, H * .12, 0, W * .3, H * .12, Math.max(W, H) * .95); q.addColorStop(0, rgba(mix([255, 246, 228, .16], [255, 240, 214, .3]))); q.addColorStop(.45, rgba(mix([255, 246, 228, .03], [255, 214, 170, .1]))); q.addColorStop(1, rgba(mix([6, 5, 28, .3], [120, 50, 30, .12]))); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    g.globalCompositeOperation = 'source-over';

    /* etichette */
    const cor = W < 560 ? 13 : Math.min(19, Math.max(15, W / 48)); g.font = '500 ' + cor + 'px Archivo, sans-serif'; g.textBaseline = 'alphabetic';
    ETI.forEach((lista, i) => {
      const a = peso[i] * dolce((te - .55) / .6); if (i !== scena && peso[i] < .02 || a < .02) return;
      for (const [testo, lato, punto, fx, fy0] of lista) {
        const tel = W < 560, fy = tel ? (fy0 < .5 ? .08 : .95) : fy0; // sul telefono le scritte stanno ai bordi
        if (tel && i === 0 && lato < 0) continue;
        const q = punto(); if (i === 2 && lato < 0) q[2] += quota(2); const p = P(q[0], q[1], q[2]), x = W * fx, y = H * fy, w = g.measureText(testo).width;
        const tinta = mix([255, 255, 255, 1], [23, 22, 58, 1]); g.globalAlpha = a; g.strokeStyle = rgba([...tinta.slice(0, 3), .6]); g.lineWidth = 1;
        const xf = lato > 0 ? x - w : x + w; // la linea parte dal bordo interno della scritta
        g.beginPath(); g.moveTo(lato > 0 ? x : x, y + 9); g.lineTo(xf, y + 9); g.lineTo(p[0], p[1]); g.stroke();
        g.fillStyle = rgba(tinta); g.beginPath(); g.arc(p[0], p[1], 3.5, 0, 7); g.fill();
        g.textAlign = lato > 0 ? 'right' : 'left'; g.fillStyle = rgba(tinta); g.fillText(testo, x, y); g.globalAlpha = 1;
      }
    });
  }

  /* ---- movimento: molla morbida, si puo' interrompere in ogni momento ---- */
  function avanza(dt) {
    const m = SCENE[scena], n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
    for (let i = 0; i < n; i++) for (const q in S) { const f = q[0] === 'a' && q !== 'apri' ? 7.5 : 5.6; V[q] += ((m[q] - S[q]) * f * f - V[q] * 2 * f) * h; S[q] += V[q] * h; }
    for (let i = 0; i < 4; i++) peso[i] += ((i === scena ? 1 : 0) - peso[i]) * (1 - Math.exp(-dt * 9));
    for (const q of ['a0', 'a1', 'a2', 'a3', 'casa', 'rinf', 'pali', 'sonda', 'macchia', 'apri']) if (S[q] < 0) S[q] = 0; else if (S[q] > 1) S[q] = 1;
    G += (Gmeta - G) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(Gmeta - G) < .002) G = Gmeta;
    rx += (mx - rx) * (1 - Math.exp(-dt * 5)); ry += (my - ry) * (1 - Math.exp(-dt * 5));
  }
  function giro(t) { raf = 0; if (!visibile) return; avanza(Math.min(.05, (t - ultimo) / 1000 || 0)); ultimo = t; disegna(t); raf = requestAnimationFrame(giro); }
  function parti() { if (!raf && visibile && !fermo) { ultimo = performance.now(); raf = requestAnimationFrame(giro); } }

  let prossimo = () => {};
  function scegli(i) {
    voci.forEach((v, j) => v.setAttribute('aria-pressed', j === i));
    if (i === scena) return;
    scena = i; t0 = performance.now(); prossimo();
    if (fermo) { Object.assign(S, SCENE[i]); for (let j = 0; j < 4; j++) peso[j] = j === i ? 1 : 0; disegna(t0); }
  }
  function misura() {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(largo.matches ? 2 : 1.75, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (W) disegna(performance.now());
  }

  /* ---- giorno / notte: parte dall'ora di chi guarda, poi decide il tasto ---- */
  const vista = cv.parentElement, ora = new Date().getHours();
  const tasto = document.createElement('button');
  tasto.type = 'button'; tasto.className = 'giorno-notte';
  tasto.innerHTML = '<span class="gn-pill" aria-hidden="true"></span><span class="gn-v" data-v="0"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M14.5 12.6A6.5 6.5 0 0 1 7.4 3.5a6.5 6.5 0 1 0 7.1 9.1z"/></svg>Notte</span><span class="gn-v" data-v="1"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.8v2.4M10 15.8v2.4M1.8 10h2.4M15.8 10h2.4M4.2 4.2l1.7 1.7M14.1 14.1l1.7 1.7M4.2 15.8l1.7-1.7M14.1 5.9l1.7-1.7"/></svg>Giorno</span>';
  vista.append(tasto);
  function imposta(giorno, subito) {
    Gmeta = giorno ? 1 : 0; if (subito || fermo) G = Gmeta;
    vista.classList.toggle('giorno', giorno); tasto.setAttribute('aria-label', giorno ? 'Passa alla notte' : 'Passa al giorno');
    tasto.dataset.v = giorno ? 1 : 0; ultimo = performance.now(); parti(); if (fermo) disegna(performance.now());
  }
  tasto.addEventListener('click', () => imposta(!Gmeta));
  imposta(ora >= 7 && ora < 19, true);

  /* ---- comandi: vince l'ultimo gesto, cursore o scroll ---- */
  let attesa = 0, daScroll = -1;
  voci.forEach((v, i) => {
    v.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(attesa); attesa = setTimeout(() => scegli(i), 50); } });
    v.addEventListener('pointerleave', () => clearTimeout(attesa));
    v.addEventListener('focus', () => scegli(i)); v.addEventListener('click', () => scegli(i));
  });
  addEventListener('scroll', () => {
    if (!largo.matches || !visibile) return;
    const corsa = sez.offsetHeight - innerHeight; if (corsa < 40) return;
    const i = Math.min(3, Math.floor(lim((scrollY - sez.offsetTop) / corsa) * 4));
    if (i !== daScroll) { if (daScroll !== -1 || i) scegli(i); daScroll = i; }
  }, { passive: true });
  /* telefono: le scene scorrono da sole finché non si tocca una voce, e il modello gira scorrendo la pagina */
  let tocco = false, giro2 = 0;
  const TEMPI = [3800, 5000, 4200, 3400];            // quanto resta ogni scena: appena finisce l'animazione si passa alla dopo
  const ferma = () => { tocco = true; clearTimeout(giro2); sez.classList.add('scelto'); };
  prossimo = () => {                                  // giro automatico, finché la persona non sceglie lei
    clearTimeout(giro2); if (tocco || fermo) return;
    sez.style.setProperty('--passo', TEMPI[scena] + 'ms');
    giro2 = setTimeout(() => { if (visibile && !document.hidden && !tocco) scegli((scena + 1) % 4); else prossimo(); }, TEMPI[scena]);
  };
  voci.forEach((v) => {
    v.addEventListener('click', ferma);
    v.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ferma(); });
  });
  if (!fermo) {
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !tocco) { // ricomincia la scena quando torna sullo schermo
      const v = voci[scena]; v.setAttribute('aria-pressed', 'false'); void v.offsetWidth; v.setAttribute('aria-pressed', 'true'); prossimo(); } }, { threshold: .35 }).observe(cv);
  }
  if (!largo.matches && !fermo) {
    addEventListener('scroll', () => {
      if (!visibile || largo.matches) return;
      const r = cv.getBoundingClientRect(); mx = lim(((r.top + r.height / 2) / innerHeight - .5) * 2.4, -1, 1); my = -mx * .35;
    }, { passive: true });
  }
  sez.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
  new ResizeObserver(misura).observe(cv);
  new IntersectionObserver(([e]) => { const era = visibile; visibile = e.isIntersecting; if (visibile && !era) t0 = performance.now(); parti(); }, { threshold: .05 }).observe(cv);
  if (document.fonts) document.fonts.ready.then(() => disegna(performance.now()));
  misura();
})();
