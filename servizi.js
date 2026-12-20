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
    const nuovi = {};
    const nomi = ['erba-su', 'vegetale-x', 'vegetale-y', 'argilla-su', 'argilla-x', 'argilla-y', 'ghiaia-su', 'ghiaia-x', 'ghiaia-y', 'roccia-su', 'roccia-x', 'roccia-y'];
    let pronti = 0;
    // ImageBitmap: le immagini si aprono in sottofondo e restano aperte, così disegnarle non blocca la pagina
    // (sul telefono lento il primo disegno passa da ~270 ms a ~45 ms). Senza ImageBitmap: immagine normale.
    const vecchio = (src, fatto) => { const i = new Image(); i.onload = () => fatto(i); i.src = src; };
    const apri = (src, fatto) => {
      if (!window.createImageBitmap) return vecchio(src, fatto);
      fetch(src).then((r) => r.blob()).then((b) => createImageBitmap(b)).then(fatto, () => vecchio(src, fatto));
    };
    nomi.forEach((n) => apri('img/modello/' + n + '.webp', (i) => { nuovi[n] = i; if (++pronti === nomi.length) { Object.assign(M, nuovi); ridisegna(); } }));
    if (!M.cemento) apri('img/modello/cemento.webp', (c) => { M.cemento = c; ridisegna(); });
  };
  /* il primo disegno con i materiali pesa (sul telefono ~0,2 s): se il modello non si vede, si fa a pagina ferma,
     dopo l'apertura col logo e il titolo che sale; se si vede, subito */
  let rinvio = false;
  const ridisegna = () => {
    if (visibile) { disegna(performance.now()); return; }
    if (rinvio) return; rinvio = true;
    const ora = () => { rinvio = false; if (!visibile) disegna(performance.now()); };
    const libero = () => ('requestIdleCallback' in window ? requestIdleCallback(ora, { timeout: 2000 }) : setTimeout(ora, 200));
    if (document.getElementById('intro')) addEventListener('intro-fine', () => setTimeout(libero, 800), { once: true }); else libero();
  };
  if (document.readyState === 'complete') carica(); else addEventListener('load', carica, { once: true });
  const TERRA = ['vegetale', 'argilla', 'ghiaia', 'roccia'];
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const largo = matchMedia('(min-width: 901px)');

  /* ---- misure del modello (x e y in pianta, z in alto) ---- */
  const L = 4.6;                                   // mezzo lato del blocco di terreno
  const Z = [0, -.6, -2.62, -4.8, -7];             // prato e terreno vegetale, argilla e limo, sabbia e ghiaia, roccia (terreno 4)             // prato e terreno vegetale, argilla e limo, sabbia e ghiaia, roccia                   // quote degli strati
  const COL = [[92, 66, 44], [150, 118, 78], [178, 160, 128], [112, 112, 114]];
  // piani, altezza piano, mezza larghezza in x e y, file di pilastri in x e y
  let N = 4, HP = 1.45, EX = 2.5, EY = 2.5, PX = [-2.3, 0, 2.3], PY = [-2.3, 0, 2.3];
  let PCX = 2.3, PCY = 2.3, E = 2.5;                 // pilastri esterni; E = lato più lungo (per ombre e inquadrature)
  const B0 = .34;                                    // spessore della platea
  /* tipi di edificio: nel sito si usa 'studio' (gli altri restano come riserva) */
  const TIPI = {
    vetri: { N: 4, HP: 1.45, EX: 2.5, EY: 2.5, PX: [-2.3, 0, 2.3], PY: [-2.3, 0, 2.3] },
    palazzina: { N: 4, HP: 1.45, EX: 2.5, EY: 2.5, PX: [-2.3, 0, 2.3], PY: [-2.3, 0, 2.3] },
    villa: { N: 2, HP: 1.7, EX: 2.5, EY: 2.5, PX: [-2.3, 0, 2.3], PY: [-2.3, 0, 2.3] },
    torre: { N: 8, HP: 1.08, EX: 1.95, EY: 1.95, PX: [-1.8, 0, 1.8], PY: [-1.8, 0, 1.8] },
    // il palazzo dello studio in Via Salvator Rosa: rettangolare, 5 livelli, intonaco giallo, balconi grigi, tetto a padiglione
    studio: { N: 5, HP: 1.1, EX: 1.8, EY: 3.45, PX: [-1.65, 0, 1.65], PY: [-3.3, -1.1, 1.1, 3.3] }, // lato lungo in y: così di fronte c'è il lato corto con l'ingresso, come nella foto
  };
  let tipo = 'vetri';
  const ROSSO = [226, 35, 26], CHIARO = [238, 241, 250];

  /* ---- le quattro scene ---- */
  const SCENE = [
    { yaw: .62, pit: .46, zoom: 1.04, cz: 1.15, apri: 0, a0: 1, a1: 1, a2: 1, a3: 1, casa: 1, rinf: 1, pali: 0, sonda: 0, macchia: 0, onde: 0 },
    { yaw: .98, pit: .56, zoom: 1.02, cz: -.75, apri: 0, a0: .2, a1: .42, a2: 1, a3: 1, casa: .2, rinf: 0, pali: 0, sonda: 0, macchia: 1, onde: 0 },
    { yaw: .5, pit: .42, zoom: 1.08, cz: -2.7, apri: 0, a0: 1, a1: 1, a2: 1, a3: 1, casa: 0, rinf: 0, pali: 0, sonda: 0, macchia: 0, onde: 1 },
    { yaw: .8, pit: .3, zoom: .93, cz: -1.15, apri: 0, a0: .13, a1: .13, a2: .2, a3: .24, casa: .5, rinf: 0, pali: 1, sonda: 0, macchia: 0, onde: 0 },
  ];
  const ETI = [
    [['Rinforzo antisismico', 1, () => [PCX, (PY[1] + PY[2]) / 2, B0 + HP * (N - 1.5)], .93, .2], ['Telaio dell\'edificio', -1, () => [-PCX, PCY, B0 + HP * Math.max(1.4, N - 1.6)], .06, .27]],
    [['Impianto di trattamento', 1, () => [IMP[0], IMP[1], .95], .93, .2], ['Terreno inquinato', -1, () => [MC[0], MC[1], -1.9], .06, .9]],
    [['Indagine sismica', 1, () => [SX, SY, .5], .93, .2], ['Strati del terreno', -1, () => [-L * .45, L, Z[2]], .07, .86]],
    [['Platea', 1, () => [2.95, 0, .2], .93, .24], ['Pali', -1, () => [-PCX, PCY, -4.6], .07, .86]],
  ];
  const S = { ...SCENE[0] }, V = {}, peso = [1, 0, 0, 0];
  for (const k in S) V[k] = 0;
  let G = 0, Gmeta = 0;                           // 0 = notte, 1 = giorno
  const mix = (a, b) => a.map((v, i) => v + (b[i] - v) * G);
  const rgba = (q) => 'rgba(' + q.slice(0, 3).map(Math.round).join(',') + ',' + q[3].toFixed(3) + ')';
  let scena = 0, t0 = 0, mx = 0, my = 0, rx = 0, ry = 0, W = 0, H = 0, dpr = 1, visibile = false, ultimo = 0, raf = 0;

  /* ---- proiezione ---- */
  let c = 1, s = 0, sp = 0, cp = 1, k = 1, ox = 0, oy = 0, alza = 0;  // alza: l'edificio che scende dall'alto (fondazioni)
  const P = (x, y, z) => [ox + (x * c - y * s) * k, oy + ((x * s + y * c) * sp - (z + alza - S.cz) * cp) * k];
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
  let intonaco = false;
  /* stende un materiale sul parallelogramma A-B-D; ombra da 0 a 1, luce la sfumatura lungo il lato */
  function stendi(n, A, B, D, ombra, a, sx = 0, sy = 0, sw = 0, sh = 0, luce) {
    const i = M[n]; if (!i || a < .01) return; sw = sw || i.width; sh = sh || i.height;
    const prima = g.globalAlpha; g.save(); g.globalAlpha = prima * a;
    g.transform((B[0] - A[0]) / sw, (B[1] - A[1]) / sw, (D[0] - A[0]) / sh, (D[1] - A[1]) / sh, A[0], A[1]);
    g.drawImage(i, sx, sy, sw, sh, 0, 0, sw, sh); g.restore();
    const q = [A, B, [B[0] + D[0] - A[0], B[1] + D[1] - A[1]], D];
    g.globalAlpha = prima * a;
    if (intonaco && n === 'cemento') faccia(q, 'rgba(228,180,94,.86)'); // palazzo dello studio: pilastri e solai intonacati di giallo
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
  /* facciata di una campata secondo il tipo di edificio */
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  function quad(lato, C, u0, u1, za, zb, d0, d1, z0, z1, fuori = 0) {   // rettangolo sulla facciata, con l'oscillazione del piano
    const d = (z) => d0 + (d1 - d0) * (z - z0) / (z1 - z0);
    return lato === 'x' ? [P(C + fuori + d(za), u0, za), P(C + fuori + d(za), u1, za), P(C + fuori + d(zb), u1, zb), P(C + fuori + d(zb), u0, zb)]
      : [P(u0 + d(za), C + fuori, za), P(u1 + d(za), C + fuori, za), P(u1 + d(zb), C + fuori, zb), P(u0 + d(zb), C + fuori, zb)];
  }
  function finestra(lato, C, a, b, za, zb, d0, d1, z0, z1, persiane, tapparella = false) {
    const v = quad(lato, C, a, b, za, zb, d0, d1, z0, z1), gr = g.createLinearGradient(v[3][0], v[3][1], v[0][0], v[0][1]);
    gr.addColorStop(0, rgba(mix([150, 172, 236, .95], [255, 228, 200, .95]))); gr.addColorStop(1, rgba(mix([24, 28, 70, .95], [140, 84, 74, .95])));
    faccia(v, gr, 'rgba(250,250,248,.95)', Math.max(1, k * .035));
    const m = (b - a) / 2, mz = (za + zb) / 2, l = quad(lato, C, a + m, a + m, za, zb, d0, d1, z0, z1), o = quad(lato, C, a, b, mz, mz, d0, d1, z0, z1);
    g.strokeStyle = 'rgba(250,250,248,.9)'; g.lineWidth = Math.max(.8, k * .022); g.beginPath(); g.moveTo(l[0][0], l[0][1]); g.lineTo(l[3][0], l[3][1]); g.stroke();
    if (persiane) for (const [p0, p1] of [[a - (b - a) * .48, a - .02], [b + .02, b + (b - a) * .48]]) {
      faccia(quad(lato, C, p0, p1, za, zb, d0, d1, z0, z1, .02), 'rgb(58,86,66)', 'rgba(30,44,34,.6)', 1);
      g.strokeStyle = 'rgba(28,40,30,.5)'; g.lineWidth = 1; g.beginPath();
      for (let t = .12; t < 1; t += .12) { const q = quad(lato, C, p0, p1, za + (zb - za) * t, za + (zb - za) * t, d0, d1, z0, z1, .02); g.moveTo(q[0][0], q[0][1]); g.lineTo(q[1][0], q[1][1]); }
      g.stroke();
    }
    if (tapparella) { // tapparella marrone abbassata per un terzo, con le stecche
      const tz = zb - (zb - za) * .34, t = quad(lato, C, a, b, tz, zb, d0, d1, z0, z1, .005);
      faccia(t, 'rgb(122,88,62)', 'rgba(60,40,26,.7)', 1);
      g.strokeStyle = 'rgba(70,48,32,.55)'; g.lineWidth = 1; g.beginPath();
      for (let q2 = tz + .045; q2 < zb; q2 += .045) { const l2 = quad(lato, C, a, b, q2, q2, d0, d1, z0, z1, .005); g.moveTo(l2[0][0], l2[0][1]); g.lineTo(l2[1][0], l2[1][1]); }
      g.stroke();
    }
    const so = quad(lato, C, a - .06, b + .06, za - .07, za, d0, d1, z0, z1, .05); faccia(so, 'rgb(236,232,224)', 'rgba(60,60,70,.35)', 1);
  }
  /* balcone del palazzo dello studio: soletta grigia, parapetto pieno da un lato, ringhiera dall'altro e sui fianchi */
  function balconeStudio(lato, C, a, b, za, sgn, d0, d1, z0, z1, pieno, verso, out0) {
    const out = sgn * out0, hp = .44, dz = (z) => d0 + (d1 - d0) * (z - z0) / (z1 - z0);
    const pt = (u, o, z) => lato === 'x' ? P(C + o + dz(z), u, z) : P(u + dz(z), C + o, z);
    // soletta: sopra, bordo davanti
    faccia([pt(a, 0, za), pt(a, out, za), pt(b, out, za), pt(b, 0, za)], 'rgb(198,194,186)', 'rgba(60,60,70,.35)', 1);
    faccia([pt(a, out, za - .1), pt(b, out, za - .1), pt(b, out, za), pt(a, out, za)], 'rgb(150,146,140)');
    // fianco visibile: ringhiera
    const fianco = lato === 'x' ? (c > 0 ? b : a) : (s > 0 ? b : a), lato2 = fianco === a ? b : a;
    const ringhiera = (pA, pB, n) => { g.beginPath(); const t1 = pA(hp), t2 = pB(hp); g.moveTo(t1[0], t1[1]); g.lineTo(t2[0], t2[1]); for (let i = 0; i <= n; i++) { const q0 = [pA(0), pB(0)], q1 = [pA(hp), pB(hp)]; const x0 = q0[0][0] + (q0[1][0] - q0[0][0]) * i / n, y0 = q0[0][1] + (q0[1][1] - q0[0][1]) * i / n, x1 = q1[0][0] + (q1[1][0] - q1[0][0]) * i / n, y1 = q1[0][1] + (q1[1][1] - q1[0][1]) * i / n; g.moveTo(x0, y0); g.lineTo(x1, y1); } g.stroke(); };
    g.strokeStyle = 'rgba(36,36,44,.9)'; g.lineWidth = Math.max(1, k * .022);
    ringhiera((z) => pt(lato2, 0, za + z), (z) => pt(lato2, out, za + z), 4);
    ringhiera((z) => pt(fianco, 0, za + z), (z) => pt(fianco, out, za + z), 4);
    // fronte: pannello pieno grigio da un lato (o al centro al piano rialzato) e ringhiera nel resto
    const m1 = pieno === 'centro' ? a + (b - a) * .3 : (pieno === 'spigolo') === (verso > 0) ? a + (b - a) * .5 : a, m2 = pieno === 'centro' ? a + (b - a) * .7 : (pieno === 'spigolo') === (verso > 0) ? b : a + (b - a) * .5;
    const tratti = [[a, m1], [m2, b]].filter(([p, q]) => q - p > .02);
    g.strokeStyle = 'rgba(36,36,44,.9)';
    for (const [p, q] of tratti) ringhiera((z) => pt(p, out, za + z), (z) => pt(q, out, za + z), Math.max(2, Math.round((q - p) / .1)));
    faccia([pt(m1, out, za), pt(m2, out, za), pt(m2, out, za + hp), pt(m1, out, za + hp)], rgb([182, 178, 170], lato === 'y' ? .9 : 1), 'rgba(60,60,70,.45)', 1);
    faccia([pt(m1, out, za + hp), pt(m2, out, za + hp), pt(m2, out * .94, za + hp + .03), pt(m1, out * .94, za + hp + .03)], 'rgb(214,210,202)');
  }
  function facciata(lato, C, u0, u1, z0, z1, d0, d1, f, j, campate = 2) {
    const ombra = lato === 'y' ? .14 : 0, w = u1 - u0, h = z1 - z0, sgn = C > 0 ? 1 : -1;
    if (tipo === 'vetri') { vetrata(lato, C, u0, u1, z0, z1, d0, d1, true, f === 0); return; }
    if (tipo === 'torre') {
      vetrata(lato, C, u0, u1, z0, z1, d0, d1, f % 3 !== 1 || j % 2 === 0, false);
      g.strokeStyle = 'rgba(232,236,244,.85)'; g.lineWidth = Math.max(1.2, k * .05); g.beginPath();
      for (let t = 1; t < 4; t++) { const q = quad(lato, C, u0 + w * t / 4, u0 + w * t / 4, z0, z1, d0, d1, z0, z1, sgn * .08); g.moveTo(q[0][0], q[0][1]); g.lineTo(q[3][0], q[3][1]); }
      g.stroke(); return;
    }
    if (tipo === 'villa' && f === 0) { vetrata(lato, C, u0, u1, z0, z1, d0, d1, true, true); return; }
    if (tipo === 'studio') { // palazzo di Via Salvator Rosa, ripreso dalle foto
      faccia(quad(lato, C, u0 - .16, u1 + .16, z0, z1 + .17, d0, d1, z0, z1), rgb([226, 178, 92], 1 - ombra));
      if (f === 0) faccia(quad(lato, C, u0 - .16, u1 + .16, z0, z0 + h * .12, d0, d1, z0, z1), rgb([176, 150, 110], 1 - ombra));
      // posizione della campata rispetto allo spigolo che si vede (0 = vicino allo spigolo)
      const spigolo = lato === 'x' ? (c > 0 ? PCY : -PCY) : (s > 0 ? PCX : -PCX), assi = lato === 'x' ? PY : PX;
      const cen = (u0 + u1) / 2, ordine = assi.slice(1).map((b2, i) => (assi[i] + b2) / 2).sort((p, q) => Math.abs(p - spigolo) - Math.abs(q - spigolo)).indexOf(assi.slice(1).map((b2, i) => (assi[i] + b2) / 2).find((m) => Math.abs(m - cen) < .01));
      const corto = lato === 'x' ? EY < EX : EX < EY, balcone = corto ? ordine === 0 : ordine !== 1;
      const versoSpigolo = Math.sign(spigolo - cen) || 1;          // da che parte sta lo spigolo, lungo la facciata
      if (balcone) {
        // porta-finestra verso l'interno della campata, balcone davanti
        const pf0 = versoSpigolo > 0 ? u0 + w * .22 : u1 - w * .22 - w * .22, pf1 = pf0 + w * .22;
        finestra(lato, C, pf0, pf1, z0 + h * .06, z1 - h * .1, d0, d1, z0, z1, false, true);
        const fa = versoSpigolo > 0 ? u1 - w * .26 : u0 + w * .1, fb = fa + w * .16;
        if (!corto) finestra(lato, C, fa, fb, z0 + h * .34, z1 - h * .16, d0, d1, z0, z1, false, true);
        const pieno = f === 0 && corto ? 'centro' : ((f + ordine) % 2 === 0 ? 'spigolo' : 'dentro');
        balconeStudio(lato, C, u0 + w * .08, u1 - w * .08, z0 + (f === 0 ? h * .12 : .02), sgn, d0, d1, z0, z1, pieno, versoSpigolo, f === 0 ? .34 : .5);
      } else if (corto) { // lato corto senza balcone: finestra grande e finestrella
        const grande = versoSpigolo > 0 ? [u0 + w * .08, u0 + w * .44] : [u1 - w * .44, u1 - w * .08], piccola = versoSpigolo > 0 ? [u0 + w * .62, u0 + w * .78] : [u1 - w * .78, u1 - w * .62];
        finestra(lato, C, grande[0], grande[1], z0 + h * .26, z1 - h * .14, d0, d1, z0, z1, false, true);
        finestra(lato, C, piccola[0], piccola[1], z0 + h * .36, z1 - h * .2, d0, d1, z0, z1, false, true);
      } else { // lato lungo, campata centrale: tromba delle scale grigia, finestre a metà piano, portone in basso
        faccia(quad(lato, C, u0 + w * .12, u1 - w * .12, z0, z1 + .17, d0, d1, z0, z1, .005), rgb([170, 168, 162], 1 - ombra), 'rgba(70,70,76,.3)', 1);
        const m = (u0 + u1) / 2;
        if (f === 0) { // portone a due ante e pensilina
          const pa = m - w * .2, pb = m + w * .2, v = quad(lato, C, pa, pb, z0 + h * .12, z0 + h * .8, d0, d1, z0, z1, .01);
          faccia(v, 'rgb(74,56,44)', 'rgba(30,20,14,.8)', 1.2);
          const vv = quad(lato, C, pa + .05, pb - .05, z0 + h * .45, z0 + h * .76, d0, d1, z0, z1, .012); faccia(vv, 'rgba(150,172,214,.75)');
          const mm = quad(lato, C, m, m, z0 + h * .12, z0 + h * .8, d0, d1, z0, z1, .012); g.strokeStyle = 'rgba(30,20,14,.9)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(mm[0][0], mm[0][1]); g.lineTo(mm[3][0], mm[3][1]); g.stroke();
          const zp = z0 + h * .86, o2 = sgn * .45, a2 = m - w * .3, b2 = m + w * .3;
          const pt = (u, o, z) => lato === 'x' ? P(C + o + d0, u, z) : P(u + d0, C + o, z);
          faccia([pt(a2, 0, zp), pt(a2, o2, zp), pt(b2, o2, zp), pt(b2, 0, zp)], 'rgb(206,202,196)', 'rgba(60,60,70,.45)', 1);
          faccia([pt(a2, o2, zp - .07), pt(b2, o2, zp - .07), pt(b2, o2, zp), pt(a2, o2, zp)], 'rgb(150,146,140)');
        } else { // finestra larga a 4 ante, a metà rampa
          const fa = m - w * .3, fb = m + w * .3, za = z0 + h * .36, zb = z1 - h * .04, v = quad(lato, C, fa, fb, za, zb, d0, d1, z0, z1, .008);
          const gr = g.createLinearGradient(v[3][0], v[3][1], v[0][0], v[0][1]); gr.addColorStop(0, rgba(mix([150, 172, 236, .95], [255, 228, 200, .95]))); gr.addColorStop(1, rgba(mix([24, 28, 70, .95], [140, 84, 74, .95])));
          faccia(v, gr, 'rgba(60,62,70,.95)', Math.max(1.2, k * .035));
          g.strokeStyle = 'rgba(60,62,70,.95)'; g.lineWidth = Math.max(1, k * .028); g.beginPath();
          for (let t = 1; t < 4; t++) { const q = quad(lato, C, fa + (fb - fa) * t / 4, fa + (fb - fa) * t / 4, za, zb, d0, d1, z0, z1, .008); g.moveTo(q[0][0], q[0][1]); g.lineTo(q[3][0], q[3][1]); }
          g.stroke();
        }
      }
      return;
    }
    // muro: intonaco caldo (palazzina) o doghe di legno (villa, piano alto)
    const legno = tipo === 'villa', base = legno ? [142, 98, 62] : (f === 0 ? [214, 204, 190] : [238, 224, 202]);
    faccia(quad(lato, C, u0, u1, z0, z1, d0, d1, z0, z1), rgb(base, 1 - ombra), 'rgba(80,70,60,.25)', 1);
    if (legno) {
      g.strokeStyle = 'rgba(60,38,20,.45)'; g.lineWidth = 1; g.beginPath();
      for (let u = u0 + .11; u < u1; u += .11) { const q = quad(lato, C, u, u, z0, z1, d0, d1, z0, z1); g.moveTo(q[0][0], q[0][1]); g.lineTo(q[3][0], q[3][1]); }
      g.stroke();
      if (j % 2 === 0) finestra(lato, C, u0 + w * .12, u1 - w * .12, z0 + h * .3, z1 - h * .14, d0, d1, z0, z1, false);
      return;
    }
    if (f === 0) { // piano terra: zoccolo e portone o vetrina
      faccia(quad(lato, C, u0, u1, z0, z0 + h * .12, d0, d1, z0, z1), rgb([150, 142, 132], 1 - ombra));
      finestra(lato, C, u0 + w * .22, u1 - w * .22, z0 + h * .12, z1 - h * .2, d0, d1, z0, z1, false); return;
    }
    finestra(lato, C, u0 + w * .34, u1 - w * .34, z0 + h * .22, z1 - h * .16, d0, d1, z0, z1, true);
    if (j === 1 || j === 2) { // balcone: lastra che sporge e ringhiera
      const za = z0 + .02, out = sgn * .42, a = u0 + w * .18, b = u1 - w * .18;
      const piano = lato === 'x' ? [P(C + d0, a, za), P(C + out + d0, a, za), P(C + out + d0, b, za), P(C + d0, b, za)] : [P(a + d0, C, za), P(a + d0, C + out, za), P(b + d0, C + out, za), P(b + d0, C, za)];
      faccia(piano, 'rgb(232,228,220)', 'rgba(60,60,70,.4)', 1);
      faccia(quad(lato, C, a, b, za - .1, za, d0, d1, z0, z1, out), 'rgb(196,190,182)');
      g.strokeStyle = 'rgba(40,40,48,.85)'; g.lineWidth = Math.max(1, k * .025); g.beginPath();
      const top = quad(lato, C, a, b, za + .5, za + .5, d0, d1, z0, z1, out); g.moveTo(top[0][0], top[0][1]); g.lineTo(top[1][0], top[1][1]);
      for (let u = a; u <= b + .001; u += (b - a) / 8) { const q = quad(lato, C, u, u, za, za + .5, d0, d1, z0, z1, out); g.moveTo(q[0][0], q[0][1]); g.lineTo(q[3][0], q[3][1]); }
      g.stroke();
    }
  }
  /* tetto secondo il tipo; ritorna true se va disegnato quello standard */
  function tetto(zt, d) {
    if (tipo === 'palazzina' || tipo === 'studio') { // tetto a padiglione in coppi
      const lungoX = EX >= EY, L = Math.max(EX, EY) + .3, Sx = Math.min(EX, EY) + .3, a = tipo === 'studio' ? L - Sx : (L - Sx) + Sx * .25, hz = tipo === 'studio' ? Sx * .42 : Math.min(1.15, Sx * .7);
      const ex = EX + .3, ey = EY + .3;
      if (tipo === 'studio') { intonaco = false; cemento(-ex, -ey, zt - .05, ex, ey, zt + .2, d, d); zt += .2; } // cornicione grigio sporgente
      const cima = zt + hz;
      // punti in coordinate (lungo il colmo, di traverso), poi in x e y
      const W3 = (al, tr, su) => (lungoX ? [al, tr] : [tr, al]).concat(su ? cima : zt);
      const P3 = (p) => P(p[0] + d, p[1], p[2]);
      const visT = lungoX ? c > 0 : s > 0, visL = lungoX ? s > 0 : c > 0;   // falda che guarda verso chi osserva
      const falde = [
        { v: visT, p: [W3(-L, Sx), W3(L, Sx), W3(a, 0, 1), W3(-a, 0, 1)], m: .78 }, { v: !visT, p: [W3(-L, -Sx), W3(L, -Sx), W3(a, 0, 1), W3(-a, 0, 1)], m: .78 },
        { v: visL, p: [W3(L, -Sx), W3(L, Sx), W3(a, 0, 1)], m: .92 }, { v: !visL, p: [W3(-L, -Sx), W3(-L, Sx), W3(-a, 0, 1)], m: .92 }];
      faccia([P(-ex + d, -ey, zt), P(ex + d, -ey, zt), P(ex + d, ey, zt), P(-ex + d, ey, zt)], 'rgb(120,60,44)');
      const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
      // prima le falde dietro (si intravedono perché il modello è guardato un po' dall'alto), poi quelle davanti: tetto chiuso
      for (const fl of [...falde.filter((q) => !q.v), ...falde.filter((q) => q.v)]) if (fl.v || tipo === 'studio') {
        const pts = fl.p.map(P3); faccia(pts, rgb(tipo === 'studio' ? [198, 96, 66] : [182, 92, 62], fl.m), 'rgba(90,40,28,.5)', 1);
        g.strokeStyle = 'rgba(110,48,32,.45)'; g.lineWidth = Math.max(1, k * .03); g.beginPath();
        for (let t = .1; t < 1; t += .1) {
          const A = P3(lerp(fl.p[0], fl.p.length === 4 ? fl.p[3] : fl.p[2], t)), B = P3(lerp(fl.p[1], fl.p[2], t));
          g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]);
        }
        g.stroke();
      }
      return false;
    }
    if (tipo === 'villa') { // tetto verde con parapetto sottile
      stendi('erba-su', P(-EX + .15 + d, -EY + .15, zt + .02), P(EX - .15 + d, -EY + .15, zt + .02), P(-EX + .15 + d, EY - .15, zt + .02), 0, 1);
      const t = .1, h = .18; for (const [x0, y0, x2, y2] of [[-EX, -EY, EX, -EY + t], [-EX, -EY, -EX + t, EY], [EX - t, -EY, EX, EY], [-EX, EY - t, EX, EY]].sort((p, q) => prof((p[0] + p[2]) / 2, (p[1] + p[3]) / 2) - prof((q[0] + q[2]) / 2, (q[1] + q[3]) / 2))) cemento(x0, y0, zt, x2, y2, zt + h, d, d);
      return false;
    }
    return true;
  }
  /* ombra morbida in pianta: quadrati sempre piu' larghi */
  function ombraPianta(m, z, n, passo, al, dx = 0, rett = false) { // rett: segue la pianta rettangolare dell'edificio
    for (let i = n; i > 0; i--) { const q = m + i * passo, qx = rett ? Math.max(.1, q - (E - EX)) : q, qy = rett ? Math.max(.1, q - (E - EY)) : q; faccia([P(-qx + dx, -qy, z), P(qx + dx, -qy, z), P(qx + dx, qy, z), P(-qx + dx, qy, z)], 'rgba(8,8,30,' + al + ')'); }
  }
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
  // tutto sul lato libero accanto al palazzo dello studio
  const POZZI = [[3.9, -2.2], [3.9, 2.6]], MC = [3, .2];   // MC: centro della macchia
  const grani = Array.from({ length: 120 }, (_, i) => {
    const r = Math.pow(caso(), .6), t = caso() * 6.283, f = caso() * 2 - 1, w = POZZI[0]; // tutto verso il pozzo che estrae
    return { x: MC[0] + Math.cos(t) * r * 1.45, y: MC[1] + Math.sin(t) * r * 1.9, z: -1.95 + f * 1.25 * Math.sqrt(1 - r * r * .7), w, via: .9 + caso() * 5.2, r: .07 + caso() * .1 };
  });

  const pallina = (a, b, c2, d) => { const v = document.createElement('canvas'); v.width = v.height = 64; const h = v.getContext('2d'), q = h.createRadialGradient(23, 20, 2, 32, 32, 31); q.addColorStop(0, a); q.addColorStop(.25, b); q.addColorStop(.75, c2); q.addColorStop(1, d); h.fillStyle = q; h.beginPath(); h.arc(32, 32, 31, 0, 7); h.fill(); return v; };
  const goccia = pallina('#FF9C8C', '#EC3A2C', '#A3140D', '#5E0A08'), pulita = pallina('#D8F1FF', '#5DB8FF', '#1F6FD6', '#0B3C86');
  /* pompa e trattamento: il pozzo 1 estrae, l'impianto pulisce, il pozzo 2 rimette acqua pulita */
  const IMP = [3.75, .2], TUBI = [POZZI[0], [3.9, -.4], [3.9, .8], POZZI[1]];
  const GOCCE = 14;
  function gocciaPompa(u) { // posizione e colore di una goccia nel giro, u da 0 a 1
    const [w1, w2] = POZZI, zp = .82;
    if (u < .28) return [w1[0], w1[1], -2.6 + u / .28 * 2.6, 0];
    if (u < .36) return [w1[0], w1[1], (u - .28) / .08 * zp, 0];
    if (u < .5) { const v = (u - .36) / .14, q = TUBI[1]; return [w1[0] + (q[0] - w1[0]) * v, w1[1] + (q[1] - w1[1]) * v, zp, 0]; }
    if (u < .6) return null;                                   // dentro l'impianto
    if (u < .74) { const v = (u - .6) / .14, q = TUBI[2]; return [q[0] + (w2[0] - q[0]) * v, q[1] + (w2[1] - q[1]) * v, zp, 1]; }
    if (u < .82) return [w2[0], w2[1], zp - (u - .74) / .08 * zp, 1];
    return [w2[0], w2[1], -(u - .82) / .18 * 2.6, 1];
  }
  const ripulito = (te) => 1 - .62 * dolce((te - .5) / 4.6);   // la macchia si stringe mentre si pompa
  /* indagine sismica: punto del colpo e geofoni in fila sul prato */
  const SX = 1.7, SY = 1.7, GEO = [-3.7, -2.4, -1.1, .2, 3.2, 4.1];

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
    k = Math.min(W / 15.4, H / 14.2) * S.zoom * (largo.matches ? 1 : 1.1); ox = W * (.5 - .035 * S.sonda); oy = (H + (largo.matches ? 76 : 0)) / 2;
    const A = [S.a0, S.a1, S.a2, S.a3], vivo = 1 - Math.min(1, S.apri);

    // ombra morbida sotto il blocco
    const om = P(0, 0, Z[3] + quota(3) - .5), R = L * 1.75 * k, gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    gr.addColorStop(0, rgba(mix([5, 4, 24, .6], [110, 40, 20, .32]))); gr.addColorStop(1, rgba(mix([5, 4, 24, 0], [110, 40, 20, 0])));
    g.save(); g.translate(om[0], om[1]); g.scale(1, Math.max(.25, sp)); g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();

    /* fondazioni, tutto in sequenza: tre colpi di battipalo, getto della platea, l'edificio si posa, il carico scende nei pali */
    const T1 = .2, T2 = 1.9, nc = 3, fc = fermo ? 1 : lim((te - T1) / (T2 - T1)), kc = Math.min(nc - 1, Math.floor(fc * nc)), uc = fc * nc - kc;
    const affondo = fermo || te > T2 ? 1 : te < T1 ? 0 : (kc + dolce(uc * 3.2)) / nc, colpo = !fermo && te > T1 && te < T2 ? lim(1 - uc / .55) : 0;
    const paloGiu = () => S.pali * affondo;
    const getto = fermo ? 1 : dolce((te - 2.05) / .85), posa = fermo ? 1 : lim((te - 2.95) / .95);
    if (S.pali > .02 && colpo > .75) ox += Math.sin(te * 95) * k * .035 * S.pali;   // il terreno trema un attimo a ogni colpo
    const puntaSonda = -S.sonda * 6.7 * dolce((te - .5) / 2.6);
    const paliOrd = []; PX.forEach((x, i) => PY.forEach((y, j) => paliOrd.push([x, y, i + j]))); paliOrd.sort((a, b) => prof(a[0], a[1]) - prof(b[0], b[1]));

    /* terreno: dal basso verso l'alto */
    for (let i = 3; i >= 0; i--) {
      const z1 = Z[i] + quota(i), z0 = Z[i + 1] + quota(i), a = A[i], vetro = 1 - a;
      if (a < .98) { // facce dietro, visibili solo quando il terreno diventa di vetro
        const X = s > 0 ? -L : L, Y = c > 0 ? -L : L;
        faccia([P(X, -L, z0), P(X, L, z0), P(X, L, z1), P(X, -L, z1)], rgb([60, 74, 140], .5, a * .5));
        faccia([P(-L, Y, z0), P(L, Y, z0), P(L, Y, z1), P(-L, Y, z1)], rgb([60, 74, 140], .4, a * .5));
        if (S.pali > .02) for (const [x, y, n] of paliOrd) {
          const p = pezzi(i, 0, -5.7 * paloGiu(n), true);
          if (p) {
            tubo(x, y, p[0], p[1], .2, ROSSO, Math.min(1, S.pali * 1.4));
            if (!fermo && te > 4) { // il carico che scende nei pali
              const q = -5.7 * ((((te - 4) * .42 + n * .13) % 1)), zc = Math.min(q + .5, 0);
              const b = pezzi(i, zc, q, true); if (b) tubo(x, y, b[0], b[1], .205, [255, 190, 180], S.pali * .85);
            }
          }
        }
        if (S.macchia > .02) {
          const ci = te % 8.5;
          for (const o of grani) {
            const via = fermo ? 0 : lim((ci - o.via) / 1.5), su = lim((via - .6) / .4), av = lim(via / .6), m = av * av * (3 - 2 * av);
            const rid = ripulito(te), gx = MC[0] + (o.x - MC[0]) * rid, gy = MC[1] + (o.y - MC[1]) * rid, gz = -1.95 + (o.z + 1.95) * rid;
            const x = gx + (o.w[0] - gx) * m, y = gy + (o.w[1] - gy) * m, z = gz + su * (0.1 - gz);
            if (via >= 1 || z > Z[i] || z <= Z[i + 1]) continue;
            const p = P(x, y, z), nasce = fermo ? 1 : lim(ci / .7);
            const rr = o.r * k * 1.15 * (1 - m * .45); g.globalAlpha = S.macchia * nasce * .94; g.drawImage(goccia, p[0] - rr, p[1] - rr, rr * 2, rr * 2); g.globalAlpha = 1;
          }
          for (const w of POZZI) { const p = pezzi(i, 0, -3 * dolce(te / .9), true); if (p) { g.globalAlpha = S.macchia; tubo(w[0], w[1], p[0], p[1], .13, [214, 220, 255], .62); g.globalAlpha = 1; } }
          if (!fermo && te > .9) for (let n = 0; n < GOCCE; n++) { // gocce nei tubi sotto terra: rosse salgono, azzurre scendono
            const q = gocciaPompa((te * .2 + n / GOCCE) % 1); if (!q || q[2] > Z[i] || q[2] <= Z[i + 1] || q[2] > 0) continue;
            const p = P(q[0], q[1], q[2]), rr = .1 * k; g.globalAlpha = S.macchia * lim((te - .9) / .5); g.drawImage(q[3] ? pulita : goccia, p[0] - rr, p[1] - rr, rr * 2, rr * 2); g.globalAlpha = 1;
          }
        }
      }
      const X = s > 0 ? L : -L, Y = c > 0 ? L : -L, n = TERRA[i], av = a < .98 ? a * .9 + .04 : 1;
      stendi(n + '-x', P(X, -L, z1), P(X, L, z1), P(X, -L, z0), 0, av, 0, 0, 0, 0, [.2, 0]);
      stendi(n + '-y', P(-L, Y, z1), P(L, Y, z1), P(-L, Y, z0), 0, av, 0, 0, 0, 0, [.4, .18]);
      stendi(i ? n + '-su' : 'erba-su', P(-L, -L, z1), P(L, -L, z1), P(-L, L, z1), 0, av);
      if (i > 0 && S.apri > .02) { const sh = (1 - Math.min(1, S.apri)) * .5; faccia([P(-L, -L, z1), P(L, -L, z1), P(L, L, z1), P(-L, L, z1)], 'rgba(8,8,30,' + (.2 + sh) * a + ')'); }
      if (S.pali > .02) { // contorni degli strati: solo nelle fondazioni, linee sottili di luce che sfumano verso il basso
        const lu = S.pali, col = mix([196, 210, 255, 1], [255, 246, 232, 1]).slice(0, 3).map(Math.round).join(','), A2 = P(X, -Y, z1), B1 = P(X, Y, z1), C1 = P(-X, Y, z1), b0 = P(X, Y, z0);
        g.lineWidth = Math.max(.7, k * .016);
        g.strokeStyle = 'rgba(' + col + ',' + (.55 * lu) + ')'; g.beginPath(); g.moveTo(A2[0], A2[1]); g.lineTo(B1[0], B1[1]); g.lineTo(C1[0], C1[1]); g.stroke();
        if (vetro > .02) { faccia([P(-L, -L, z1), P(L, -L, z1), P(L, L, z1), P(-L, L, z1)], null, 'rgba(' + col + ',' + (.22 * vetro * lu) + ')', Math.max(.7, k * .014)); }
        const sf = g.createLinearGradient(B1[0], B1[1], b0[0], b0[1]); sf.addColorStop(0, 'rgba(' + col + ',' + (.6 * lu) + ')'); sf.addColorStop(1, 'rgba(' + col + ',0)');
        g.strokeStyle = sf; g.beginPath(); g.moveTo(B1[0], B1[1]); g.lineTo(b0[0], b0[1]); g.stroke();
        g.fillStyle = 'rgba(' + col + ',' + (.9 * lu) + ')'; g.beginPath(); g.arc(B1[0], B1[1], Math.max(1.6, k * .045), 0, 7); g.fill(); // punto luminoso sullo spigolo
        if (i === 3) { const q0 = P(X, -Y, z0), q2 = P(-X, Y, z0); g.strokeStyle = 'rgba(' + col + ',' + (.28 * lu) + ')'; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(b0[0], b0[1]); g.lineTo(q2[0], q2[1]); g.stroke(); } // fondo del blocco
      }
      // la sonda si vede nel vuoto tra uno strato e l'altro
      if (S.sonda > .02 && i > 0) { const p = pezzi(i, 0, puntaSonda, false); if (p && puntaSonda < Z[i]) { const q = P(3.1, 3.1, p[1]); g.fillStyle = 'rgba(23,22,58,' + .5 * S.sonda + ')'; g.beginPath(); g.ellipse(q[0], q[1], .34 * k, .34 * k * sp, 0, 0, 7); g.fill(); tubo(3.1, 3.1, p[0], p[1], .17, ROSSO, S.sonda); } }
    }

    /* indagine sismica: un colpo sul prato, le onde scendono, ogni confine tra strati si accende
       dal punto sotto il colpo verso i lati e rimanda un'onda ai geofoni */
    if (S.onde > .02) {
      const tw = fermo ? 1.6 : te % 4.4, rr = Math.max(0, tw - .16) * 2.9, X = s > 0 ? L : -L, Y = c > 0 ? L : -L;
      const PAL = { onda: [236, 240, 255], confine: [174, 187, 255], eco: [255, 92, 72] }; // colori del sito: bianco, azzurro, rosso
      const facce = [[(u, z) => P(X, u, z), SY], [(u, z) => P(u, Y, z), SX]];
      const arco = (Q, cu, cz, r, su, th0 = 0) => { g.beginPath(); for (let n = 0; n <= 30; n++) { const th = th0 + (Math.PI - 2 * th0) * n / 30, u = cu + r * Math.cos(th), z = su ? cz + r * Math.sin(th) : cz - r * Math.sin(th); const p = Q(lim(u, -L, L), z); n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } };
      // linea di luce: alone largo e tenue, poi un filo brillante al centro
      const luce = (col, a, w) => { if (a < .01) return; g.lineCap = 'round'; g.strokeStyle = rgb(col, 1, a * .16); g.lineWidth = w * 5.5; g.stroke(); g.strokeStyle = rgb(col, 1, a * .34); g.lineWidth = w * 2.4; g.stroke(); g.strokeStyle = rgb(col.map((v) => v * .4 + 153), 1, a); g.lineWidth = w; g.stroke(); };
      const w0 = Math.max(1.2, k * .045);
      for (const [Q, cu] of facce) {
        g.save(); g.beginPath(); [Q(-L, 0), Q(L, 0), Q(L, Z[4]), Q(-L, Z[4])].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip();
        // fronte dell'onda che scende, con una seconda onda più debole dietro
        for (let n = 0; n < 2; n++) { const r = rr - n * .7; if (r <= .05) continue; arco(Q, cu, 0, r, false); luce(PAL.onda, S.onde * lim(1 - r / 9) * (n ? .45 : 1), w0 * (n ? .8 : 1)); }
        for (let j = 1; j < 4; j++) {
          const d = -Z[j]; if (rr < d) continue;
          // il confine si accende dove l'onda lo tocca: dal punto sotto il colpo verso i lati
          const sp2 = Math.sqrt(rr * rr - d * d), fl = S.onde * lim(1 - (rr - d) / 3.2);
          if (fl > .01) {
            const u0 = lim(cu - sp2, -L, L), u1 = lim(cu + sp2, -L, L), a0 = Q(u0, Z[j]), a1 = Q(u1, Z[j]);
            const fascia = g.createLinearGradient(a0[0], a0[1], a1[0], a1[1]);
            fascia.addColorStop(0, rgb(PAL.confine, 1, 0)); fascia.addColorStop(.5, rgb(PAL.confine, 1, 1)); fascia.addColorStop(1, rgb(PAL.confine, 1, 0));
            g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]);
            g.strokeStyle = rgb(PAL.confine, 1, fl * .26); g.lineWidth = w0 * 7; g.stroke();
            g.globalAlpha = fl; g.strokeStyle = fascia; g.lineWidth = w0 * 2; g.stroke(); g.globalAlpha = 1;
            // due scintille nei punti dove il fronte incrocia il confine
            for (const u of [cu - sp2, cu + sp2]) { if (u < -L || u > L) continue; const p = Q(u, Z[j]), R = k * .32; const gl = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], R); gl.addColorStop(0, rgb([255, 255, 255], 1, fl)); gl.addColorStop(.3, rgb(PAL.confine, 1, fl * .7)); gl.addColorStop(1, rgb(PAL.confine, 1, 0)); g.fillStyle = gl; g.beginPath(); g.arc(p[0], p[1], R, 0, 7); g.fill(); }
          }
          // onda rimandata verso l'alto
          const ra = S.onde * .9 * lim(1 - (rr - d) / (d + 4)); if (ra > .01 && rr < 2 * d + 5) { arco(Q, cu, 2 * Z[j], rr, true, Math.asin(Math.min(1, d / rr))); luce(PAL.eco, ra, w0 * .8); }
        }
        g.restore();
      }
      // cerchi di luce sul prato attorno al colpo
      g.save(); g.beginPath(); [P(-L, -L, 0), P(L, -L, 0), P(L, L, 0), P(-L, L, 0)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip();
      { const o = P(SX, SY, 0); for (let n = 0; n < 2; n++) { const r = (rr * .9 - n * .6); if (r <= 0) continue; g.beginPath(); g.ellipse(o[0], o[1], r * k, r * k * sp, 0, 0, 7); luce(PAL.onda, S.onde * lim(1 - r / 5.5) * (n ? .45 : .85), w0 * .8); } }
      g.restore();
      g.globalAlpha = S.onde;
      // cavo e geofoni: si accendono quando arriva l'onda rimbalzata
      { const a = P(GEO[0], SY, .02), b = P(GEO[GEO.length - 1], SY, .02); g.strokeStyle = 'rgba(30,32,48,.75)'; g.lineWidth = Math.max(1, k * .025); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      for (const x of GEO) {
        const acceso = [1, 2, 3].reduce((m, j) => { const d = Math.hypot(x - SX, 2 * Z[j]); return Math.max(m, rr > d ? lim(1 - (rr - d) / .9) : 0); }, 0);
        const b = P(x, SY, 0), t2 = P(x, SY, .32); g.strokeStyle = '#2A2D3E'; g.lineWidth = Math.max(1.5, k * .05); g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(t2[0], t2[1]); g.stroke();
        if (acceso > .01) { const gl = g.createRadialGradient(t2[0], t2[1], 0, t2[0], t2[1], k * .6); gl.addColorStop(0, rgb(PAL.eco, 1.1, .9 * acceso)); gl.addColorStop(1, rgb(PAL.eco, 1, 0)); g.fillStyle = gl; g.beginPath(); g.arc(t2[0], t2[1], k * .6, 0, 7); g.fill(); }
        g.fillStyle = acceso > .3 ? rgb(PAL.eco, 1.15) : rgb(ROSSO, 1); g.beginPath(); g.arc(t2[0], t2[1], Math.max(2.4, k * .09), 0, 7); g.fill();
      }
      // piastra e massa battente: cade, colpisce, a fine giro risale
      cemento(SX - .32, SY - .32, 0, SX + .32, SY + .32, .07);
      const zm = .07 + (tw < .16 ? 1.5 * (1 - Math.pow(tw / .16, 2)) : 1.5 * dolce((tw - 3.5) / .8));
      tubo(SX, SY, zm + .42, zm, .24, [62, 66, 84]);
      g.globalAlpha = 1;
    }

    /* onde del terremoto sulla superficie */
    if (S.rinf > .05 && !fermo && te < 5.6) {
      g.save(); g.beginPath(); [P(-L, -L, 0), P(L, -L, 0), P(L, L, 0), P(-L, L, 0)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip();
      const o = P(0, 0, 0);
      for (let i = 0; i < 4; i++) { const f = ((te * .55 + i / 4) % 1), r = (2.4 + f * 5) * k; g.strokeStyle = rgb(ROSSO, 1, S.rinf * (1 - f) * .75 * lim(1 - (te - 3) / 2.5)); g.lineWidth = k * .06; g.beginPath(); g.ellipse(o[0], o[1], r, r * sp, 0, 0, 7); g.stroke(); }
      g.restore();
    }

    /* teste dei pozzi e macchina di sondaggio */
    if (S.macchia > .02) {
      g.globalAlpha = S.macchia;
      for (const w of POZZI) { cemento(w[0] - .3, w[1] - .3, 0, w[0] + .3, w[1] + .3, .28); tubo(w[0], w[1], .95, .28, .13, ROSSO); }
      // tubazioni in superficie: dal pozzo all'impianto e dall'impianto all'altro pozzo
      const linea = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => { const p = P(q[0], q[1], .82); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); };
      for (const tr of [[TUBI[0], TUBI[1]], [TUBI[2], TUBI[3]]]) { linea(tr, Math.max(3, k * .13), 'rgba(40,44,62,.9)'); linea(tr, Math.max(1.5, k * .07), 'rgb(214,218,228)'); }
      // impianto: basamento e due serbatoi (acqua sporca e acqua pulita)
      cemento(IMP[0] - .55, IMP[1] - .55, 0, IMP[0] + .55, IMP[1] + .55, .14);
      const serb = [[IMP[0], IMP[1] - .26, [190, 120, 110]], [IMP[0], IMP[1] + .26, [150, 196, 240]]].sort((a, b) => prof(a[0], a[1]) - prof(b[0], b[1]));
      for (const [x, y, q] of serb) tubo(x, y, .9, .14, .25, q);
      if (!fermo && te > .9) for (let n = 0; n < GOCCE; n++) {
        const q = gocciaPompa((te * .2 + n / GOCCE) % 1); if (!q || q[2] <= 0) continue;
        const p = P(q[0], q[1], q[2]), rr = .1 * k; g.globalAlpha = S.macchia * lim((te - .9) / .5); g.drawImage(q[3] ? pulita : goccia, p[0] - rr, p[1] - rr, rr * 2, rr * 2);
      }
      g.globalAlpha = 1;
    }

    /* anelli sul prato a ogni colpo del battipalo */
    if (S.pali > .02 && colpo > .01) {
      g.strokeStyle = 'rgba(255,255,255,' + (.8 * colpo * S.pali).toFixed(3) + ')'; g.lineWidth = Math.max(1, k * .04);
      for (const [x, y] of paliOrd) { const o = P(x, y, 0), r = (.25 + (1 - colpo) * .9) * k; g.beginPath(); g.ellipse(o[0], o[1], r, r * sp, 0, 0, 7); g.stroke(); }
    }

    /* edificio */
    const casa = S.casa, fond = S.pali, fs = lim(fond * 3);
    const sl = 1 - fs * (1 - getto), vista = 1 - fs * (1 - lim(posa / .35)); // platea che si allarga dal centro, edificio che compare
    if (casa > .02) {
      g.globalAlpha = casa * vista;
if (casa * vista > .3) { g.globalAlpha = casa * casa * vista; ombraPianta(E + .45, 0, 7, .1, .075, -.12, true); }
      if (sl > .03) { g.globalAlpha = Math.max(casa, fond * .92); const ax = (EX + .45) * sl, ay = (EY + .45) * sl; cemento(-ax, -ay, 0, ax, ay, B0); }
      g.globalAlpha = casa * vista; alza = fond * (1 - dolce(posa)) * 3.4;
      if (vista > .02) ombraPianta(E - 1.5, B0, 9, .19, .085, 0, true);
      const osc = fermo ? 0 : S.rinf * (.5 * Math.exp(-te * .95)) * Math.sin(te * 5.2);
      const sposta = (f) => osc * Math.pow(f / N, 1.25) * 1.5;
      const colonne = []; PX.forEach((x) => PY.forEach((y) => colonne.push([x, y]))); colonne.sort((a, b) => prof(a[0], a[1]) - prof(b[0], b[1]));
      intonaco = tipo === 'studio';
      for (let f = 0; f < N; f++) {
        const z0 = B0 + f * HP, z1 = z0 + HP - .17, d0 = sposta(f), d1 = sposta(f + 1), r = .15;
        const dietro = colonne.filter(([x, y]) => (s > 0 ? x < PCX : x > -PCX) && (c > 0 ? y < PCY : y > -PCY)), fuori = colonne.filter((p) => !dietro.includes(p));
        const pilastri = tipo !== 'studio';           // nel palazzo dello studio i pilastri stanno dentro il muro
        if (pilastri) for (const [x, y] of dietro) cemento(x - r, y - r, z0, x + r, y + r, z1, d0, d1, x === 0 && y === 0 ? .3 : 0, true);
        { // facciate tra i pilastri esterni: cambiano col tipo di edificio
          const X = s > 0 ? PCX : -PCX, Y = c > 0 ? PCY : -PCY;
          PY.slice(1).forEach((b, j) => facciata('x', X, PY[j] + .15, b - .15, z0, z1, d0, d1, f, j, PY.length - 1));
          PX.slice(1).forEach((b, j) => facciata('y', Y, PX[j] + .15, b - .15, z0, z1, d0, d1, f, j + 10, PX.length - 1));
        }
        if (pilastri) for (const [x, y] of fuori) cemento(x - r, y - r, z0, x + r, y + r, z1, d0, d1, 0, true);
        const b = S.rinf * dolce((te - .55 - f * .17) / .7); // controventi rossi: si disegnano dal basso
        if (b > .01) {
          g.strokeStyle = rgb(ROSSO, 1.05); g.lineWidth = Math.max(2, k * .105);
          const X = s > 0 ? PCX : -PCX, Y = c > 0 ? PCY : -PCY;
          const asta = (a, e) => { asta3(a, [a[0] + (e[0] - a[0]) * b, a[1] + (e[1] - a[1]) * b], Math.max(2.4, k * .115)); };
          PY.slice(1).forEach((v, j) => { const u = PY[j], p = (f + j) % 2 === 0; asta(P(X + d0, p ? u : v, z0), P(X + d1, p ? v : u, z1)); });
          PX.slice(1).forEach((v, j) => { const u = PX[j], p = (f + j) % 2 === 1; asta(P((p ? u : v) + d0, Y, z0), P((p ? v : u) + d1, Y, z1)); });
        }
        if (tipo !== 'studio') cemento(-EX, -EY, z1, EX, EY, z1 + .17, d1, d1); // nello studio la facciata è liscia: i solai non si vedono
        if (f === N - 1 && tetto(z1 + .17, d1)) { // tetto standard: parapetto e locale tecnico
          const zt = z1 + .17, h = .3, t = .12, P4 = [[-EX, -EY, EX, -EY + t], [-EX, EY - t, EX, EY], [-EX, -EY, -EX + t, EY], [EX - t, -EY, EX, EY]];
          P4.sort((a, b) => prof((a[0] + a[2]) / 2, (a[1] + a[3]) / 2) - prof((b[0] + b[2]) / 2, (b[1] + b[3]) / 2));
          const vano = [-EX * .64, -EY * .68, EX * .08, -EY * .08]; let fatto = false;
          for (const [x0, y0, x2, y2] of P4) { if (!fatto && prof((x0 + x2) / 2, (y0 + y2) / 2) > -1) { cemento(vano[0], vano[1], zt, vano[2], vano[3], zt + .75, d1, d1); fatto = true; } cemento(x0, y0, zt, x2, y2, zt + h, d1, d1); }
        }
        if (f < N - 1 && tipo !== 'studio') { for (let i = 8; i > 0; i--) { const mx = EX - 1.5 + i * .17, my = EY - 1.5 + i * .17, z = z1 + .17; if (my > 0) faccia([P(-mx + d1, -my, z), P(mx + d1, -my, z), P(mx + d1, my, z), P(-mx + d1, my, z)], 'rgba(8,8,30,.1)'); } }
      }
      intonaco = false; g.globalAlpha = 1; alza = 0;
      // l'edificio si posa: un'onda di polvere attorno alla platea
      const at = te - 3.9; if (fond > .5 && !fermo && at > 0 && at < .7) { const o = P(0, 0, 0), r = (E + .6 + at * 2.2) * k; g.strokeStyle = 'rgba(255,255,255,' + (.7 * (1 - at / .7) * fond).toFixed(3) + ')'; g.lineWidth = Math.max(1, k * .05); g.beginPath(); g.ellipse(o[0], o[1], r * 1.2, r * 1.2 * sp, 0, 0, 7); g.stroke(); }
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
        // scritta su una pastiglia (leggibile anche sopra il modello)
        const tinta = mix([255, 255, 255, 1], [23, 22, 58, 1]), fondo = mix([23, 22, 58, .62], [255, 250, 244, .84]);
        const px = cor * .62, py = cor * .42, bx0 = lato > 0 ? x - w - px : x - px, bx1 = bx0 + w + 2 * px, by0 = y - cor * .82 - py, by1 = y + cor * .22 + py, my = (by0 + by1) / 2;
        const ex = (bx0 + bx1) / 2, ey = p[1] > my ? by1 : by0; // la linea parte dal centro del lato sotto o sopra, verso il punto
        g.globalAlpha = a; g.strokeStyle = rgba([...tinta.slice(0, 3), .7]); g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(ex, ey); g.lineTo(p[0], p[1]); g.stroke();
        g.fillStyle = rgba(fondo); g.beginPath(); g.roundRect(bx0, by0, bx1 - bx0, by1 - by0, (by1 - by0) / 2); g.fill();
        g.strokeStyle = rgba([...tinta.slice(0, 3), .18]); g.lineWidth = 1; g.stroke();
        // punto: anello chiaro e centro pieno, si vede su ogni materiale
        g.fillStyle = rgba(fondo); g.beginPath(); g.arc(p[0], p[1], 5.5, 0, 7); g.fill();
        g.fillStyle = rgba(tinta); g.beginPath(); g.arc(p[0], p[1], 3, 0, 7); g.fill();
        g.textAlign = lato > 0 ? 'right' : 'left'; g.fillStyle = rgba(tinta); g.fillText(testo, x, y); g.globalAlpha = 1;
      }
    });
  }

  /* ---- movimento: molla morbida, si puo' interrompere in ogni momento ---- */
  function avanza(dt) {
    const m = SCENE[scena], n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
    for (let i = 0; i < n; i++) for (const q in S) { const f = q[0] === 'a' && q !== 'apri' ? 7.5 : 5.6; V[q] += ((m[q] - S[q]) * f * f - V[q] * 2 * f) * h; S[q] += V[q] * h; }
    for (let i = 0; i < 4; i++) peso[i] += ((i === scena ? 1 : 0) - peso[i]) * (1 - Math.exp(-dt * 9));
    for (const q of ['a0', 'a1', 'a2', 'a3', 'casa', 'rinf', 'pali', 'sonda', 'macchia', 'apri', 'onde']) if (S[q] < 0) S[q] = 0; else if (S[q] > 1) S[q] = 1;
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

  /* ---- edificio: il palazzo dello studio in Via Salvator Rosa ---- */
  const BASE = SCENE.map((q) => ({ zoom: q.zoom, cz: q.cz }));
  function usaTipo(t) {
    tipo = t; ({ N, HP, EX, EY, PX, PY } = TIPI[t]); PCX = PX[PX.length - 1]; PCY = PY[PY.length - 1]; E = Math.max(EX, EY);
    const alto = N * HP, f = Math.min(1, 7.6 / (alto + 1.8));
    [0, 3].forEach((i) => { SCENE[i].zoom = BASE[i].zoom * f; SCENE[i].cz = BASE[i].cz + (alto - 5.8) * (i ? .35 : .5); });
    S.zoom = SCENE[scena].zoom; S.cz = SCENE[scena].cz; disegna(performance.now());
  }
  usaTipo('studio');

  /* ---- comandi: vince l'ultimo gesto, cursore o scroll ---- */
  let attesa = 0, daScroll = -1;
  voci.forEach((v, i) => {
    v.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(attesa); attesa = setTimeout(() => scegli(i), 50); } });
    v.addEventListener('pointerleave', () => clearTimeout(attesa));
    v.addEventListener('focus', () => scegli(i)); v.addEventListener('click', () => { if (i !== scena) tic(); scegli(i); });
  });
  addEventListener('scroll', () => {
    if (!visibile) return;                            // su PC e su telefono: scorrendo la sezione si passa da un servizio all'altro
    const corsa = sez.offsetHeight - innerHeight; if (corsa < 40) return;
    const i = Math.min(3, Math.floor(lim((scrollY - sez.offsetTop) / corsa) * 4));
    if (i !== daScroll) { if (daScroll !== -1 || i) { if (i !== scena) tic(); scegli(i); } daScroll = i; }
  }, { passive: true });
  /* telefono: le scene scorrono da sole finché non si tocca una voce, e il modello gira scorrendo la pagina */
  let tocco = false, giro2 = 0;
  const TEMPI = [3800, 5600, 4400, 6000];            // quanto resta ogni scena: appena finisce l'animazione si passa alla dopo
  const ferma = () => { tocco = true; clearTimeout(giro2); sez.classList.add('scelto'); };
  prossimo = () => {                                  // giro automatico, finché la persona non sceglie lei
    clearTimeout(giro2); if (tocco || fermo || !largo.matches) return;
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
  /* telefono: niente giro a tempo, comandano scroll e tocco; il modellino gira appena mentre si scorre */
  if (!largo.matches) sez.classList.add('scelto');
  if (!fermo) addEventListener('scroll', () => {
    if (largo.matches || !visibile) return;
    const r = sez.getBoundingClientRect(), p = lim(-r.top / Math.max(1, r.height - innerHeight)); mx = (p - .5) * 1.6; my = -mx * .3;
  }, { passive: true });
  sez.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
  new ResizeObserver(misura).observe(cv);
  new IntersectionObserver(([e]) => { const era = visibile; visibile = e.isIntersecting; if (visibile && !era) t0 = performance.now(); parti(); }, { threshold: .05 }).observe(cv);
  if (document.fonts) document.fonts.ready.then(() => disegna(performance.now()));
  misura();
})();
