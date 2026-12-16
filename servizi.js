/* Servizi: modello 3D del terreno con l'edificio, disegnato su canvas senza librerie.
   Quattro scene, una per voce. Cambiano col cursore, col focus, col tocco e scrollando. */
(function () {
  const sez = document.getElementById('servizi');
  const cv = document.getElementById('modello');
  if (!sez || !cv) return;
  const g = cv.getContext('2d');
  const voci = [...sez.querySelectorAll('.voce')];
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const largo = matchMedia('(min-width: 901px)');

  /* ---- misure del modello (x e y in pianta, z in alto) ---- */
  const L = 4.6;                                   // mezzo lato del blocco di terreno
  const Z = [0, -1.7, -4.3, -7];                   // quote degli strati
  const COL = [[174, 187, 255], [94, 102, 220], [58, 54, 150]];
  const N = 4, HP = 1.45, B0 = .34, E = 2.5;       // piani, altezza piano, platea, mezzo edificio
  const PIL = [-2.3, 0, 2.3];
  const ROSSO = [226, 35, 26], CHIARO = [238, 241, 250];

  /* ---- le quattro scene ---- */
  const SCENE = [
    { yaw: .62, pit: .46, zoom: 1.04, cz: 1.15, apri: 0, a0: 1, a1: 1, a2: 1, casa: 1, rinf: 1, pali: 0, sonda: 0, macchia: 0 },
    { yaw: .98, pit: .56, zoom: 1.02, cz: -.75, apri: 0, a0: .2, a1: .42, a2: 1, casa: .2, rinf: 0, pali: 0, sonda: 0, macchia: 1 },
    { yaw: .5, pit: .4, zoom: .86, cz: -3.7, apri: 1, a0: 1, a1: 1, a2: 1, casa: 0, rinf: 0, pali: 0, sonda: 1, macchia: 0 },
    { yaw: .8, pit: .3, zoom: .93, cz: -1.15, apri: 0, a0: .13, a1: .13, a2: .2, casa: .5, rinf: 0, pali: 1, sonda: 0, macchia: 0 },
  ];
  const ETI = [
    [['Rinforzo antisismico', 1, () => [2.3, 1.15, B0 + HP * 3.45], .93, .2], ['Telaio dell\'edificio', -1, () => [-2.3, 2.3, B0 + HP * 2.4], .06, .27]],
    [['Pozzo di estrazione', 1, () => [3.6, 1.2, .9], .93, .2], ['Terreno inquinato', -1, () => [1.7, 3.3, -2.3], .06, .9]],
    [['Sondaggio', 1, () => [3.1, 3.1, 1.7], .93, .2], ['Strati del terreno', -1, () => [-L, L, -4.3], .07, .86]],
    [['Platea', 1, () => [2.95, 0, .2], .93, .24], ['Pali', -1, () => [-2.3, 2.3, -4.6], .07, .86]],
  ];
  const S = { ...SCENE[0] }, V = {}, peso = [1, 0, 0, 0];
  for (const k in S) V[k] = 0;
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
  function tubo(x, y, za, zb, r, q, a = 1) {
    const p = P(x, y, za), o = P(x, y, zb), R = r * k, e = R * sp;
    const gr = g.createLinearGradient(p[0] - R, 0, p[0] + R, 0);
    gr.addColorStop(0, rgb(q, .62, a)); gr.addColorStop(.4, rgb(q, 1.1, a)); gr.addColorStop(1, rgb(q, .55, a));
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

  /* ---- oggetti verticali che attraversano gli strati ---- */
  const quota = (i) => -i * 1.25 * S.apri;         // di quanto scende lo strato i quando il blocco si apre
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
    const A = [S.a0, S.a1, S.a2], vivo = 1 - Math.min(1, S.apri);

    // ombra morbida sotto il blocco
    const om = P(0, 0, Z[3] + quota(2) - .5), R = L * 1.75 * k, gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    gr.addColorStop(0, 'rgba(5,4,24,.6)'); gr.addColorStop(1, 'rgba(5,4,24,0)');
    g.save(); g.translate(om[0], om[1]); g.scale(1, Math.max(.25, sp)); g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();

    const paloGiu = (n) => S.pali * dolce((te - .25 - n * .07) / 1.15);
    const puntaSonda = -S.sonda * 6.7 * dolce((te - .5) / 2.6);
    const paliOrd = []; PIL.forEach((x, i) => PIL.forEach((y, j) => paliOrd.push([x, y, i + j]))); paliOrd.sort((a, b) => prof(a[0], a[1]) - prof(b[0], b[1]));

    /* terreno: dal basso verso l'alto */
    for (let i = 2; i >= 0; i--) {
      const z1 = Z[i] + quota(i), z0 = Z[i + 1] + quota(i), a = A[i], vetro = 1 - a;
      const bordo = 'rgba(220,226,255,' + (.22 + vetro * .4) + ')';
      if (a < .98) { // facce dietro, visibili solo quando il terreno diventa di vetro
        const X = s > 0 ? -L : L, Y = c > 0 ? -L : L;
        faccia([P(X, -L, z0), P(X, L, z0), P(X, L, z1), P(X, -L, z1)], rgb(COL[i], .5, a * .5), 'rgba(220,226,255,' + .2 * vetro + ')');
        faccia([P(-L, Y, z0), P(L, Y, z0), P(L, Y, z1), P(-L, Y, z1)], rgb(COL[i], .4, a * .5), 'rgba(220,226,255,' + .2 * vetro + ')');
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
            g.fillStyle = rgb(ROSSO, 1.08, S.macchia * nasce * (su > 0 ? .95 : .82)); g.beginPath(); g.arc(p[0], p[1], o.r * k * (1 - m * .45), 0, 7); g.fill();
          }
          for (const w of POZZI) { const p = pezzi(i, 0, -3 * dolce(te / .9), true); if (p) { g.globalAlpha = S.macchia; tubo(w[0], w[1], p[0], p[1], .13, [214, 220, 255], .62); g.globalAlpha = 1; } }
        }
      }
      scatola(-L, -L, z0, L, L, z1, COL[i], a, bordo);
      trama(i, z1, Math.max(a, .3) * (a < .98 ? .75 : 1));
      // la sonda si vede nel vuoto tra uno strato e l'altro
      if (S.sonda > .02 && i > 0) { const p = pezzi(i, 0, puntaSonda, false); if (p && puntaSonda < Z[i]) { const q = P(3.1, 3.1, p[1]); g.fillStyle = 'rgba(23,22,58,' + .5 * S.sonda + ')'; g.beginPath(); g.ellipse(q[0], q[1], .34 * k, .34 * k * sp, 0, 0, 7); g.fill(); tubo(3.1, 3.1, p[0], p[1], .17, ROSSO, S.sonda); } }
    }

    /* onde del terremoto sulla superficie */
    if (S.rinf > .05 && !fermo) {
      g.save(); g.beginPath(); [P(-L, -L, 0), P(L, -L, 0), P(L, L, 0), P(-L, L, 0)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip();
      const o = P(0, 0, 0);
      for (let i = 0; i < 4; i++) { const f = ((te * .55 + i / 4) % 1), r = (2.4 + f * 5) * k; g.strokeStyle = rgb(ROSSO, 1, S.rinf * (1 - f) * .75); g.lineWidth = k * .06; g.beginPath(); g.ellipse(o[0], o[1], r, r * sp, 0, 0, 7); g.stroke(); }
      g.restore();
    }

    /* teste dei pozzi e macchina di sondaggio */
    if (S.macchia > .02) for (const w of POZZI) { g.globalAlpha = S.macchia; scatola(w[0] - .3, w[1] - .3, 0, w[0] + .3, w[1] + .3, .28, CHIARO); tubo(w[0], w[1], .95, .28, .13, ROSSO); g.globalAlpha = 1; }

    /* edificio */
    const casa = S.casa;
    if (casa > .02) {
      g.globalAlpha = casa;
      const pl = S.pali; scatola(-E - .45, -E - .45, 0, E + .45, E + .45, B0, [CHIARO[0] + (ROSSO[0] - CHIARO[0]) * pl * .0, CHIARO[1], CHIARO[2]], 1, 'rgba(41,38,95,.35)');
      const osc = fermo ? 0 : S.rinf * (.5 * Math.exp(-te * .95) + .035) * Math.sin(te * 5.2);
      const sposta = (f) => osc * Math.pow(f / N, 1.25) * 1.5;
      const colonne = []; PIL.forEach((x) => PIL.forEach((y) => colonne.push([x, y]))); colonne.sort((a, b) => prof(a[0], a[1]) - prof(b[0], b[1]));
      for (let f = 0; f < N; f++) {
        const z0 = B0 + f * HP, z1 = z0 + HP - .17, d0 = sposta(f), d1 = sposta(f + 1), r = .15;
        for (const [x, y] of colonne) scatola(x - r, y - r, z0, x + r, y + r, z1, CHIARO, 1, null, d0, d1);
        const b = S.rinf * dolce((te - .55 - f * .17) / .7); // controventi rossi: si disegnano dal basso
        if (b > .01) {
          g.strokeStyle = rgb(ROSSO, 1.05); g.lineWidth = Math.max(2, k * .105);
          const X = s > 0 ? 2.3 : -2.3, Y = c > 0 ? 2.3 : -2.3;
          const asta = (a, e) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (e[0] - a[0]) * b, a[1] + (e[1] - a[1]) * b); g.stroke(); };
          for (const [u, v] of [[-2.3, 0], [0, 2.3]]) {
            const p = (f % 2) === (u < 0 ? 0 : 1);
            asta(P(X + d0, p ? u : v, z0), P(X + d1, p ? v : u, z1)); asta(P((p ? u : v) + d0, Y, z0), P((p ? v : u) + d1, Y, z1));
          }
        }
        scatola(-E, -E, z1, E, E, z1 + .17, CHIARO, 1, 'rgba(41,38,95,.28)', d1, d1);
      }
      g.globalAlpha = 1;
    }

    if (S.sonda > .02) { // cavalletto e asta
      g.globalAlpha = S.sonda; const u = P(3.1, 3.1, 2.7); g.strokeStyle = rgb(CHIARO, 1); g.lineWidth = Math.max(1.6, k * .075);
      for (const [x, y] of [[2.1, 2.5], [3.7, 2.3], [3.3, 4.1]]) { const p = P(x, y, 0); g.beginPath(); g.moveTo(u[0], u[1]); g.lineTo(p[0], p[1]); g.stroke(); }
      tubo(3.1, 3.1, 2.5 - dolce((te - .5) / 2.6) * 1.1, 0, .17, ROSSO); g.globalAlpha = 1;
      // campione estratto: gli stessi strati, in una carota accanto al blocco
      const cx = W * (W < 560 ? .92 : .925), cw = Math.max(9, k * .36), y0 = H * .34, al = H * .4, tot = -Z[3];
      let y = y0;
      for (let i = 0; i < 3; i++) {
        const h = al * (Z[i] - Z[i + 1]) / tot, q = S.sonda * dolce((te - 1 - i * .65) / .8); if (q < .01) { y += h + 5; continue; }
        const gg = g.createLinearGradient(cx - cw, 0, cx + cw, 0); gg.addColorStop(0, rgb(COL[i], .6)); gg.addColorStop(.4, rgb(COL[i], 1.12)); gg.addColorStop(1, rgb(COL[i], .55));
        g.globalAlpha = q; g.fillStyle = gg; g.beginPath(); g.roundRect(cx - cw, y + (1 - q) * 26, cw * 2, h, i === 0 ? [cw * .5, cw * .5, 0, 0] : i === 2 ? [0, 0, cw * .5, cw * .5] : 0); g.fill(); g.globalAlpha = 1; y += h + 5;
      }
    }

    /* etichette */
    const cor = W < 560 ? 13 : Math.min(19, Math.max(15, W / 48)); g.font = '500 ' + cor + 'px Archivo, sans-serif'; g.textBaseline = 'alphabetic';
    ETI.forEach((lista, i) => {
      const a = peso[i] * dolce((te - .55) / .6); if (i !== scena && peso[i] < .02 || a < .02) return;
      for (const [testo, lato, punto, fx, fy0] of lista) {
        const tel = W < 560, fy = tel ? (fy0 < .5 ? .08 : .95) : fy0; // sul telefono le scritte stanno ai bordi
        if (tel && i === 0 && lato < 0) continue;
        const q = punto(); if (i === 2 && lato < 0) q[2] += quota(2); const p = P(q[0], q[1], q[2]), x = W * fx, y = H * fy, w = g.measureText(testo).width;
        g.globalAlpha = a; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1;
        const xf = lato > 0 ? x - w : x + w; // la linea parte dal bordo interno della scritta
        g.beginPath(); g.moveTo(lato > 0 ? x : x, y + 9); g.lineTo(xf, y + 9); g.lineTo(p[0], p[1]); g.stroke();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0], p[1], 3.5, 0, 7); g.fill();
        g.textAlign = lato > 0 ? 'right' : 'left'; g.fillText(testo, x, y); g.globalAlpha = 1;
      }
    });
  }

  /* ---- movimento: molla morbida, si puo' interrompere in ogni momento ---- */
  function avanza(dt) {
    const m = SCENE[scena], n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
    for (let i = 0; i < n; i++) for (const q in S) { const f = q[0] === 'a' && q !== 'apri' ? 7.5 : 5.6; V[q] += ((m[q] - S[q]) * f * f - V[q] * 2 * f) * h; S[q] += V[q] * h; }
    for (let i = 0; i < 4; i++) peso[i] += ((i === scena ? 1 : 0) - peso[i]) * (1 - Math.exp(-dt * 9));
    for (const q of ['a0', 'a1', 'a2', 'casa', 'rinf', 'pali', 'sonda', 'macchia', 'apri']) if (S[q] < 0) S[q] = 0; else if (S[q] > 1) S[q] = 1;
    rx += (mx - rx) * (1 - Math.exp(-dt * 5)); ry += (my - ry) * (1 - Math.exp(-dt * 5));
  }
  function giro(t) { raf = 0; if (!visibile) return; avanza(Math.min(.05, (t - ultimo) / 1000 || 0)); ultimo = t; disegna(t); raf = requestAnimationFrame(giro); }
  function parti() { if (!raf && visibile && !fermo) { ultimo = performance.now(); raf = requestAnimationFrame(giro); } }

  function scegli(i) {
    voci.forEach((v, j) => v.setAttribute('aria-pressed', j === i));
    if (i === scena) return;
    scena = i; t0 = performance.now();
    if (fermo) { Object.assign(S, SCENE[i]); for (let j = 0; j < 4; j++) peso[j] = j === i ? 1 : 0; disegna(t0); }
  }
  function misura() {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(largo.matches ? 2 : 1.75, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (W) disegna(performance.now());
  }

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
  sez.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
  new ResizeObserver(misura).observe(cv);
  new IntersectionObserver(([e]) => { const era = visibile; visibile = e.isIntersecting; if (visibile && !era) t0 = performance.now(); parti(); }, { threshold: .05 }).observe(cv);
  if (document.fonts) document.fonts.ready.then(() => disegna(performance.now()));
  misura();
})();
