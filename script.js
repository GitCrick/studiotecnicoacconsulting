/* AC Consulting */

/* Ricarica della pagina (F5): si riparte sempre dall'inizio, con l'apertura e la prima schermata.
   Il browser da solo tornerebbe all'ultima sezione vista (o a quella scritta dopo il # nell'indirizzo).
   Un link aperto da fuori con #dove, invece, porta ancora alla sezione giusta. */
/* 'manual' lo mette già lo script in cima a index.html. Uscendo dalla pagina torna 'auto': così, se si rientra col tasto
   indietro (es. dopo la pagina privacy), il browser riporta al punto lasciato. */
if ('scrollRestoration' in history) addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
addEventListener('pageshow', (e) => { if (e.persisted && 'scrollRestoration' in history) history.scrollRestoration = 'manual'; });
(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  if (!nav || nav.type !== 'reload') return;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  scrollTo(0, 0);
})();

/* ===== Tic al tocco (solo telefono) =====
   Android: vibrazione corta. iPhone (iOS 18+): un interruttore nascosto dà un piccolo "tic".
   Funziona solo dopo un tocco della persona; se la vibrazione è spenta non succede nulla. */
const tic = (() => {
  if (!matchMedia('(hover: none)').matches) return () => {};
  // vibra solo dopo il primo tocco della persona (prima il browser lo blocca e scrive un errore)
  const toccato = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  if (navigator.vibrate) return () => { if (toccato()) try { navigator.vibrate(8); } catch (e) {} };
  let l = null;
  return () => {
    if (!l) {
      l = document.createElement('label');
      l.setAttribute('aria-hidden', 'true');
      l.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
      const i = document.createElement('input');
      i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1;
      l.appendChild(i); document.body.appendChild(l);
    }
    l.click();
  };
})();

/* ===== Dati da cambiare ===== */
const CONFIG = {
  studio: {
    name: 'AC Consulting, Ing. Antonio Casaretti',
    address: 'Via Salvator Rosa 10, 82100 Benevento',
    // Edificio dello studio (indicato da Cristian sulla mappa, lato strada).
    // Per il punto preciso: Google Maps, tasto destro sul portone, copia i numeri.
    lat: 41.1274394,
    lng: 14.7898453,
  },
  // Chiave gratis di OpenRouteService. Vuota = server di prova OSRM (solo per le anteprime).
  orsKey: '',
  // Stile della mappa: 'colori', 'chiara', 'topo', 'grigia'
  mapStyle: 'colori',
  // Tasti per provare gli stili: true solo in anteprima, false nel sito finito
  showStylePicker: false,
  phone: '+393936306036',
  whatsapp: '393936306036',
  email: 'acconsulting63@gmail.com',
};

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== Scroll morbido ===== */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.09, anchors: { offset: -75 } });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

/* ===== Apertura (scelta dal committente: "Disegno" su azzurro): il contorno del logo si traccia, entra il colore,
   un lampo di luce lo attraversa, poi salgono gli strati (azzurro, blu, rosso, come nei tasti) e scoprono il sito ===== */
(() => {
  const box = document.getElementById('intro'), root = document.documentElement;
  if (!box) return;
  if (!root.classList.contains('intro-on') || !Element.prototype.animate) { root.classList.remove('intro-on'); box.remove(); return; }
  box.classList.add('parte');
  root.style.setProperty('--slogan-via', '5.6s'); // i colori dello slogan partono quando il sito è già scoperto
  if (lenis) lenis.stop();
  const OUT = 'cubic-bezier(.22, 1, .36, 1)', INOUT = 'cubic-bezier(.76, 0, .24, 1)', IN = 'cubic-bezier(.5, 0, .75, 0)', MORBIDO = 'cubic-bezier(.65, 0, .35, 1)';
  const $i = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
  const logo = $i('.intro-logo'), C = $i('.ia-c'), R = $$('.ia-rosso'), lettere = $$('.intro-nome span'), strati = $$('.intro-strati b');
  const A = (el, k, o) => el.animate(k, { fill: 'both', ...o });
  let chiuso = false;
  const fine = () => { if (chiuso) return; chiuso = true; root.classList.remove('intro-on'); box.remove(); if (lenis) lenis.start(); dispatchEvent(new Event('intro-fine')); };

  A($i('.intro-luce'), [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 1400, easing: OUT });
  // il contorno si traccia in blu, poi entra il colore e il bordo torna scuro
  const cs = getComputedStyle(box), traccia = cs.getPropertyValue('--nome').trim(), bordo = cs.getPropertyValue('--bordo').trim();
  [C, ...R].forEach((p, i) => {
    p.style.strokeDasharray = 1;
    A(p, [{ strokeDashoffset: 1, fillOpacity: 0, stroke: traccia }, { strokeDashoffset: 0, fillOpacity: 0, stroke: traccia, offset: .7 }, { strokeDashoffset: 0, fillOpacity: 1, stroke: bordo }], { duration: 1150, delay: i ? 180 : 0, easing: 'cubic-bezier(.45, 0, .2, 1)' });
  });
  // lampo di luce sul logo finito, nome che sale lettera per lettera, riga rossa sotto
  A($i('.ia-lampo'), [{ transform: 'skewX(-20deg) translateX(0)' }, { transform: 'skewX(-20deg) translateX(330px)' }], { duration: 900, delay: 1000, easing: MORBIDO });
  lettere.forEach((l, i) => A(l, [{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 600, delay: 560 + i * 30, easing: OUT }));
  A($i('.intro-sotto'), [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 560, delay: 1060, easing: MORBIDO });
  // uscita: il logo sale, salgono gli strati, poi escono dall'alto e scoprono il sito
  const T = 1750;
  A(logo, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-28px)', opacity: 0 }], { duration: 360, delay: T, easing: IN });
  strati.forEach((s, i) => A(s, [{ transform: 'translateY(110%)' }, { transform: 'translateY(-18%)' }], { duration: 440, delay: T + 40 + i * 70, easing: OUT }));
  setTimeout(() => box.classList.add('coperto'), T + 600);
  Promise.all(strati.map((s, i) => A(s, [{ transform: 'translateY(-18%)' }, { transform: 'translateY(-118%)' }], { duration: 900, delay: T + 620 + (2 - i) * 90, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'forwards' }).finished)).then(fine);
  // il sito non arriva di colpo: il video si assesta piano, poi salgono il titolo, la riga sotto e la barra
  const sito = (sel, k, o) => { const el = document.querySelector(sel); if (el) A(el, k, o).finished.then((x) => x.cancel()); };
  sito('.hero-sfondo', [{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 1800, delay: T + 700, easing: OUT });
  sito('.hero h1', [{ transform: 'translateY(48px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: T + 1000, easing: OUT });
  sito('.hero-sotto', [{ transform: 'translateY(32px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: T + 1110, easing: OUT });
  sito('.nav', [{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: T + 1150, easing: 'ease-out' });
  setTimeout(fine, 6000); // sicurezza: se qualcosa si blocca, il sito si apre comunque
})();

/* Video dell'apertura: parte dopo la foto, si ferma quando non si vede.
   Con le animazioni disattivate o il risparmio dati resta la foto. */
(() => {
  const v = document.getElementById('hero-video');
  if (!v || reduce || (navigator.connection && navigator.connection.saveData)) return;
  const tel = matchMedia('(max-width: 900px)');
  let visible = true;
  const play = () => { if (visible && !document.hidden) v.play().catch(() => {}); };
  const load = () => { v.classList.remove('va'); v.src = tel.matches ? v.dataset.tel : v.dataset.pc; play(); };
  v.addEventListener('playing', () => v.classList.add('va'));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) play(); else v.pause(); }).observe(v);
  document.addEventListener('visibilitychange', () => { if (document.hidden) v.pause(); else play(); });
  tel.addEventListener('change', load);
  if (document.readyState === 'complete') load(); else addEventListener('load', load, { once: true });
})();

/* ===== Titoli delle sezioni: quando arrivano sullo schermo le lettere passano da sfocate a nitide,
   una dopo l'altra (28 ms di distanza, in tutto al massimo 600 ms) ===== */
(() => {
  const titoli = [...document.querySelectorAll('main h2:not(.lt)')];   // "I miei lavori" ha la sua entrata
  if (reduce || !('IntersectionObserver' in window)) return;
  titoli.forEach((h) => {
    const testo = h.textContent.trim(), n = testo.replace(/\s/g, '').length, passo = Math.min(28, 600 / n);
    let k = 0;
    h.setAttribute('aria-label', testo);
    h.innerHTML = '<span aria-hidden="true">' + testo.split(' ').map((p) => '<span class="tc-p">' + [...p].map((c) => '<span class="tc-l" style="--d:' + Math.round(k++ * passo) + 'ms">' + c + '</span>').join('') + '</span>').join(' ') + '</span>';
  });
  // parte quando il titolo sale sopra il 62% dello schermo (lo stai guardando); si riarma quando esce del tutto dallo schermo,
  // così riparte ogni volta che ci torni, scendendo o salendo
  const io = new IntersectionObserver((v) => v.forEach((e) => { if (e.isIntersecting) e.target.classList.add('tc-via'); }), { threshold: 0, rootMargin: '0px 0px -38% 0px' });
  const fuori = new IntersectionObserver((v) => v.forEach((e) => { if (!e.isIntersecting) e.target.classList.remove('tc-via'); }), { threshold: 0 });
  titoli.forEach((h) => { io.observe(h); fuori.observe(h); });
})();

/* ===== "I miei lavori": le due parole giganti salgono da sotto una maschera, una dopo l'altra (una volta sola) ===== */
(() => {
  const h = document.querySelector('h2.lt'), tutti = document.querySelectorAll('.lt');   // il titolo e il suo velo sopra le foto
  if (!h || reduce || !('IntersectionObserver' in window)) return;
  tutti.forEach((t) => t.classList.add('lt-attesa'));
  // parte quando la sezione arriva a metà schermo; quando la sezione esce dallo schermo si riarma
  const io = new IntersectionObserver((v) => { if (v[0].isIntersecting) tutti.forEach((t) => t.classList.add('lt-su')); }, { threshold: 0, rootMargin: '0px 0px -45% 0px' });
  const fuori = new IntersectionObserver((v) => { if (!v[0].isIntersecting) tutti.forEach((t) => t.classList.remove('lt-su')); }, { threshold: 0 });
  io.observe(h); fuori.observe(h);
})();

/* ===== Barra: trasparente sulla foto, bianca appena si scende ===== */
(function () {
  const nav = document.getElementById('nav');
  const hero = document.querySelector('.hero');
  const set = () => nav.classList.toggle('piena', scrollY > hero.offsetHeight - nav.offsetHeight - 8);
  addEventListener('scroll', set, { passive: true });
  addEventListener('resize', set);
  set();
})();

/* ===== Pastiglia di vetro che segue il mouse sulle voci ===== */
(function () {
  const pill = document.querySelector('.nav-pill');
  if (!pill || !matchMedia('(hover: hover)').matches) return;
  const menu = pill.parentElement;
  const off = () => pill.classList.remove('on');
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('pointerenter', () => {
    if (a.classList.contains('nav-contatti')) { off(); return; }
    const nuova = !pill.classList.contains('on');
    if (nuova) pill.classList.add('ferma'); // la prima volta nasce sul posto, senza scivolare
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    if (nuova) { void pill.offsetWidth; pill.classList.remove('ferma'); }
    pill.classList.add('on');
  }));
  menu.addEventListener('pointerleave', off);
})();

/* ===== Clic sul menu: gli strati salgono, la scritta gira, poi tutto esce dall'alto ===== */
(function () {
  if (reduce || !Element.prototype.animate) return;
  const COLORI = ['#AEBBFF', '#5157CF', '#E2231A'];
  const OUT = 'cubic-bezier(.22, 1, .36, 1)', INOUT = 'cubic-bezier(.76, 0, .24, 1)', IN = 'cubic-bezier(.5, 0, .75, 0)';
  const attive = new WeakMap();
  function strati(a) {
    if (attive.has(a)) attive.get(a)();
    const v = a.classList.contains('nav-contatti') || a.classList.contains('tasto') || a.classList.contains('btn-vetro') ? 1 : 0.72; // le voci sono più veloci del tasto
    const box = document.createElement('span');
    box.className = 'strati';
    const anim = [];
    COLORI.forEach((c, i) => {
      const s = document.createElement('b');
      s.style.background = c;
      box.append(s);
      anim.push(s.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(-22%)' }], { duration: 760 * v, delay: i * 110 * v, easing: OUT, fill: 'both' }));
      anim.push(s.animate([{ transform: 'translateY(-22%)' }, { transform: 'translateY(-112%)' }], { duration: 760 * v, delay: (1080 + (2 - i) * 70) * v, easing: INOUT, fill: 'forwards' }));
    });
    a.append(box);
    anim.push(a.querySelector('.nav-t > span').animate([
      { transform: 'none', easing: IN },
      { transform: 'translateY(-115%)', color: '#fff', offset: .2 },
      { transform: 'translateY(115%)', color: '#fff', offset: .2001 },
      { transform: 'translateY(115%)', color: '#fff', offset: .28, easing: OUT },
      { transform: 'none', color: '#fff', offset: .7 },
      { transform: 'none', color: '#fff', offset: .9 },
      { transform: 'none' },
    ], { duration: 1600 * v }));
    const fine = () => { attive.delete(a); anim.forEach((x) => x.cancel()); box.remove(); };
    attive.set(a, fine);
    Promise.all(anim.map((x) => x.finished)).then(fine, () => {});
  }
  document.querySelectorAll('.nav nav a, .tasto, .btn-vetro').forEach((a) => a.addEventListener('click', () => { tic(); strati(a); }));
})();

/* ===== Gallerie =====
   Una riga per galleria. "foto" = [larghezza, altezza] di ogni immagine, in ordine.
   "vere" = descrizioni delle prime foto che sono vere: su quelle non compare "Foto di esempio".
   I file si chiamano <nome>-1.webp, <nome>-2.webp… più la miniatura <nome>-1-mini.webp */
const GALLERY_DIR = 'img/esempio/gallerie/';
const GALLERIES = {
  'bonifiche': { titolo: 'Bonifiche', descrizione: 'Scavo e movimento terra', foto: [[1600, 1067], [1600, 1067], [1600, 900], [800, 1200], [1600, 1067]] },
  'indagini': { titolo: 'Indagini geologiche', descrizione: 'Trivella e strati di terreno', foto: [[860, 1200], [1600, 1067], [1600, 1065], [960, 1200], [1600, 1067]] },
  'fondazioni': { titolo: 'Fondazioni', descrizione: 'Armature e getti di fondazione', foto: [[1600, 982], [1598, 1200], [1600, 1063], [1600, 1200], [802, 1200]] },
  // I miei lavori: foto vere dello studio (cartella img/lavori/)
  'foiano': { dir: 'img/lavori/', titolo: 'Discarica di Foiano di Val Fortore', descrizione: 'Discarica di Foiano di Val Fortore, 2016', foto: [[1200, 1600], [1600, 1200], [1600, 1200], [1600, 1200], [1600, 1200], [1600, 1200], [1600, 1200], [1600, 1200]],
    vere: ['Sonda di perforazione sul piazzale', 'Muro di sostegno in cemento armato appena gettato', 'Escavatore al lavoro sul versante', 'Cantiere con casseforme e la valle sullo sfondo', 'Vasca in cemento armato', 'Copertura finale della discarica', 'Strada di servizio con muro di sostegno', 'Piazzale finito con recinzione e vista sulla valle'] },
  'butterfly': { dir: 'img/lavori/', titolo: 'Edificio Vittoria Butterfly', descrizione: 'Edificio Vittoria Butterfly, 2020', foto: [[1600, 1200], [1600, 1200], [1600, 1200], [1600, 1200], [1200, 1600]],
    vere: ['Edificio in costruzione visto dalla strada', 'Edificio con la gru di cantiere', 'Facciata con i balconi e la gru', 'Facciata rossa e bianca sul muro di sostegno', 'Edificio visto dal basso, dalla strada'] },
  'tagliacozzo': { dir: 'img/lavori/', titolo: 'Siti contaminati, Tagliacozzo', descrizione: 'Caratterizzazione di siti contaminati a Tagliacozzo, 2011', foto: [[1600, 1200], [1200, 1600], [1600, 1200], [1600, 1200], [1200, 1600]],
    vere: ['Sonda di perforazione al Campo Boario', 'Sondaggio fra gli alberi', 'Cassetta con le carote di terreno estratte', 'Sonda lungo la strada a Colonnelle', 'Sonda di perforazione da vicino'] },
  'pietrelcina': { dir: 'img/lavori/', titolo: 'Fabbricato a Pietrelcina', descrizione: 'Fabbricato a Pietrelcina, 2024', foto: [[1600, 1067], [1600, 1067], [1067, 1600], [1600, 1067]],
    vere: ['Fabbricato visto d\'angolo', 'Facciata laterale con la tettoia', 'Fabbricato dal giardino', 'Dettaglio del terrazzo'] },
};

(function galleries() {
  const box = document.getElementById('galleria');
  if (!box || !box.showModal) return;
  const track = box.querySelector('.g-track');
  const minis = box.querySelector('.g-minis');
  const title = box.querySelector('.g-title');
  const count = box.querySelector('.g-count');
  const prev = box.querySelector('.g-prev');
  const next = box.querySelector('.g-next');
  const esempio = box.querySelector('.g-esempio');
  let total = 0, at = 0, opener = null, vere = [];

  function mark(i) {
    at = i;
    esempio.style.visibility = i < vere.length ? 'hidden' : '';
    count.textContent = (i + 1) + ' di ' + total;
    [...minis.children].forEach((b, n) => b.setAttribute('aria-current', n === i));
    prev.disabled = i === 0;
    next.disabled = i === total - 1;
    const m = minis.children[i];
    minis.scrollTo({ left: m.offsetLeft - (minis.clientWidth - m.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  function show(i, instant) {
    i = Math.max(0, Math.min(total - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: instant || reduce ? 'auto' : 'smooth' });
  }
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== at && i >= 0 && i < total) { mark(i); tic(); }
  }, { passive: true });

  function open(key, from, da = 0) {
    const g = GALLERIES[key];
    if (!g || box.open) return;
    total = g.foto.length;
    vere = g.vere || [];
    opener = from;
    title.textContent = g.titolo;
    const src = (n, mini) => GALLERY_DIR + key + '-' + (n + 1) + (mini ? '-mini' : '') + '.webp';
    track.innerHTML = g.foto.map(([w, h], n) =>
      '<div class="g-slide"><img src="' + src(n) + '" width="' + w + '" height="' + h + '" alt="' + (vere[n] || g.descrizione + ', foto ' + (n + 1) + ' di ' + total) + '" decoding="async"' + (n > 1 ? ' loading="lazy"' : '') + '></div>').join('');
    minis.innerHTML = g.foto.map((_, n) =>
      '<button type="button" aria-label="Foto ' + (n + 1) + '"><img src="' + src(n, true) + '" width="96" height="72" alt=""></button>').join('');
    if (lenis) lenis.stop();
    box.showModal();
    da = Math.max(0, Math.min(total - 1, da));
    show(da, true);
    mark(da);
    // Il tasto "indietro" del telefono chiude la galleria invece di uscire dal sito
    history.pushState({ galleria: true }, '');
    // Si apre partendo dalla foto cliccata
    if (!reduce && from) {
      // la foto cliccata "cresce" fino a diventare il pannello
      const r = from.getBoundingClientRect(), b = box.getBoundingClientRect();
      const dx = (r.left + r.width / 2) - (b.left + b.width / 2), dy = (r.top + r.height / 2) - (b.top + b.height / 2);
      const sx = Math.max(.05, r.width / b.width), sy = Math.max(.05, r.height / b.height);
      box.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
  }
  function shut() {
    if (!box.open) return;
    const end = () => {
      box.close();
      track.innerHTML = minis.innerHTML = '';
      if (lenis) lenis.start();
      if (opener) opener.focus({ preventScroll: true });
    };
    if (reduce) { end(); return; }
    box.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 180, easing: 'ease-out' }).onfinish = end;
  }
  const back = () => { if (history.state && history.state.galleria) history.back(); else shut(); };

  addEventListener('popstate', shut);
  box.addEventListener('cancel', (e) => { e.preventDefault(); back(); });
  box.querySelector('.g-close').addEventListener('click', back);
  // un clic sul sito sfocato (fuori dalla foto e dai comandi) chiude la galleria
  box.addEventListener('click', (e) => { if (!e.target.closest('img, button, .g-vetro')) back(); });
  prev.addEventListener('click', () => show(at - 1));
  next.addEventListener('click', () => show(at + 1));
  minis.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) show([...minis.children].indexOf(b));
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
  });
  addEventListener('resize', () => { if (box.open) show(at, true); });
  // rotella del mouse dentro la galleria: giù = foto dopo, su = foto prima (una foto per ogni gesto)
  let fermo = 0;
  box.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;     // il trackpad in orizzontale scorre già da solo
    e.preventDefault();
    const ora = performance.now();
    if (Math.abs(e.deltaY) < 4 || ora < fermo) { fermo = Math.max(fermo, ora + 120); return; }
    fermo = ora + 450;
    show(at + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  document.querySelectorAll('[data-galleria]').forEach((b) => {
    const n = GALLERIES[b.dataset.galleria].foto.length;
    b.querySelectorAll('[data-conta]').forEach((s) => { s.textContent = n + ' foto'; });
    b.addEventListener('click', () => open(b.dataset.galleria, b, +(b.dataset.da || 0)));
  });
})();

/* ===== Contatti: telefono, WhatsApp, email ===== */
(function () {
  const telefono = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const OGGETTO = 'Richiesta per un lavoro', TESTO = 'Buongiorno, vorrei parlarle di un lavoro. Si trova a ';
  // messaggio già scritto per le imprese: completano loro i tre spazi
  const TESTO_IMPRESE = 'Buongiorno ingegnere, scrivo per conto dell\'impresa ____. Per il cantiere di ____ ci servono questi documenti: ____. Grazie.';
  const avviso = document.getElementById('avviso');
  let tAvviso = 0;
  const dici = (t) => { avviso.textContent = t; avviso.classList.add('su'); clearTimeout(tAvviso); tAvviso = setTimeout(() => avviso.classList.remove('su'), 2600); };
  async function copia(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
      const x = document.createElement('textarea'); x.value = t; x.style.position = 'fixed'; x.style.opacity = '0'; document.body.append(x); x.select();
      const ok = document.execCommand('copy'); x.remove(); return ok;
    }
  }
  const leggibile = CONFIG.phone.replace(/^\+39/, '+39 ').replace(/(\d{3})(\d{3,4})(\d{3,4})$/, '$1 $2 $3');

  // la luce del pannello segue il cursore
  const pannello = document.getElementById('tasti');
  const luce = (el) => el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); el.style.setProperty('--x', e.clientX - r.left + 'px'); el.style.setProperty('--y', e.clientY - r.top + 'px'); });
  luce(pannello); luce(document.querySelector('.tasto-imprese'));
  // senza cursore: le righe si accendono una dopo l'altra quando arrivano sullo schermo, e di nuovo al tocco
  if (telefono && !reduce) {
    const righe = [...pannello.querySelectorAll('.tasto'), document.querySelector('.tasto-imprese')], spegni = new WeakMap();
    const accendi = (b, dopo = 0, dura = 2300) => setTimeout(() => {
      clearTimeout(spegni.get(b)); b.classList.remove('acceso'); void b.offsetWidth; b.classList.add('acceso');
      spegni.set(b, setTimeout(() => b.classList.remove('acceso'), dura));
    }, dopo);
    new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { righe.forEach((b, i) => accendi(b, i * 420)); o.disconnect(); } }, { threshold: .6 }).observe(pannello);
    righe.forEach((b) => b.addEventListener('touchstart', () => accendi(b, 0, 1800), { passive: true }));
  }
  const tel = document.querySelector('.tasto[data-kind="tel"]');
  tel.addEventListener('click', async () => {
    const ok = await copia(CONFIG.phone);
    if (telefono) { dici(ok ? 'Numero copiato, apro la chiamata' : 'Apro la chiamata'); setTimeout(() => { location.href = 'tel:' + CONFIG.phone; }, 380); }
    else dici(ok ? 'Numero copiato: ' + leggibile : 'Il numero è ' + leggibile);
  });

  const wa = document.querySelector('.tasto[data-kind="wa"]');
  wa.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(TESTO);
  wa.target = '_blank'; wa.rel = 'noopener';
  const imp = document.querySelector('.tasto-imprese');
  imp.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(TESTO_IMPRESE);
  imp.target = '_blank'; imp.rel = 'noopener';

  const mail = document.querySelector('.tasto[data-kind="mail"]'), menu = document.getElementById('scelta-mail');
  const su = encodeURIComponent(OGGETTO), co = encodeURIComponent(TESTO), to = encodeURIComponent(CONFIG.email);
  const indirizzi = {
    gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + to + '&su=' + su + '&body=' + co,
    outlook: 'https://outlook.live.com/mail/0/deeplink/compose?to=' + to + '&subject=' + su + '&body=' + co,
    app: 'mailto:' + CONFIG.email + '?subject=' + su + '&body=' + co,
  };
  menu.querySelectorAll('a[data-mail]').forEach((a) => { a.href = indirizzi[a.dataset.mail]; });
  const chiudi = () => { menu.hidden = true; mail.setAttribute('aria-expanded', 'false'); };
  mail.addEventListener('click', (e) => {
    if (telefono) { location.href = indirizzi.app; return; }   // sul telefono si apre l'app di posta predefinita
    e.stopPropagation(); const aperto = menu.hidden; menu.hidden = !aperto; mail.setAttribute('aria-expanded', aperto);
    if (aperto) menu.querySelector('a').focus({ preventScroll: true });
  });
  menu.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-mail]'); if (!b) return;
    if (b.dataset.mail === 'copia') dici((await copia(CONFIG.email)) ? 'Indirizzo copiato: ' + CONFIG.email : 'L\'indirizzo è ' + CONFIG.email);
    chiudi();
  });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) chiudi(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { chiudi(); mail.focus(); } });
})();

/* ===== Mappa e percorso ===== */
const S = CONFIG.studio;
document.getElementById('studio-address').textContent = S.address.replace(', ', ',\n');

const $ = (id) => document.getElementById(id);
const form = $('route-form');
const input = $('origin');
const msg = $('route-msg');
const result = $('route-result');
const geoBtn = $('use-position');
const calcBtn = form.querySelector('button[type="submit"]');

let map = null;
let tiles = null;
let youMarker = null;

/* Stili della mappa (in anteprima si cambiano con i tasti sulla mappa) */
const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const STYLES = {
  colori: { label: 'Colori pieni', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attr: OSM, max: 19 },
  chiara: { label: 'Chiara colorata', url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', attr: OSM + ' &copy; <a href="https://carto.com/attributions">CARTO</a>', max: 20 },
  topo: { label: 'Topografica', url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', attr: OSM + ', <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)', max: 17 },
  grigia: { label: 'Grigia', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attr: OSM, max: 19, grey: true },
};

function setStyle(key) {
  const st = STYLES[key] || STYLES.colori;
  if (tiles) tiles.remove();
  tiles = L.tileLayer(st.url, { maxZoom: st.max, attribution: st.attr, subdomains: 'abc', keepBuffer: 4 }).addTo(map);
  if (map.getZoom() > st.max) map.setZoom(st.max);
  document.getElementById('map').classList.toggle('is-grey', !!st.grey);
  document.querySelectorAll('.map-styles button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.style === key));
}

function buildStylePicker() {
  if (!CONFIG.showStylePicker) return;
  const box = document.createElement('div');
  box.className = 'map-styles';
  Object.entries(STYLES).forEach(([key, st]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.style = key;
    b.textContent = st.label;
    b.setAttribute('aria-pressed', key === CONFIG.mapStyle);
    b.addEventListener('click', () => setStyle(key));
    box.appendChild(b);
  });
  L.DomEvent.disableClickPropagation(box);
  L.DomEvent.disableScrollPropagation(box);
  document.querySelector('.map-wrap').appendChild(box);
}
let routeLayers = [];

function say(text, isError) {
  msg.textContent = text || '';
  msg.classList.toggle('error', !!isError);
}

function busy(on) {
  calcBtn.disabled = on;
  geoBtn.disabled = on;
}

function initMap() {
  if (map) return map;
  map = L.map('map', {
    center: [S.lat, S.lng],
    zoom: 15,
    // Rotella: zoom morbido, a piccoli passi
    scrollWheelZoom: false, // la accende armWheel() qui sotto
    wheelPxPerZoomLevel: 90,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    dragging: !L.Browser.mobile,
    tap: false,
  });
  map.zoomControl.setPosition('topright');   // in alto a sinistra c'è il pannello "Da dove parti?"
  setStyle(CONFIG.mapStyle);
  // Il riquadro grigio sparisce piano quando la mappa è pronta
  tiles.once('load', () => $('map-gate').classList.add('off'));
  buildStylePicker();
  armWheel();
  if ('ResizeObserver' in window) new ResizeObserver(() => map.invalidateSize()).observe($('map'));

  // Punto dello studio: col mouse sopra (o un tocco) esce la scheda con studio e via
  // la scheda è un link: apre Google Maps già sulle indicazioni, con lo studio come arrivo
  // (sul telefono la partenza è la posizione attuale, su PC si scrive l'indirizzo di partenza).
  // Arrivo = le coordinate del punto, non l'indirizzo: Google mette il civico 10 due palazzi più in là.
  const nome = S.name.split(',')[0], via = S.address.split(',')[0];
  const maps = 'https://www.google.com/maps/dir/?api=1&destination=' + S.lat + ',' + S.lng;
  const studioIcon = L.divIcon({
    className: '', iconSize: [22, 22], iconAnchor: [11, 11],
    html: '<div class="pin" role="button" tabindex="0" aria-label="' + nome + ', ' + S.address + '">' +
      '<span class="pin-ombra"></span><span class="pin-onda"></span><span class="pin-salto"><span class="pin-punto"></span></span>' +
      '<a class="pin-scheda" href="' + maps + '" target="_blank" rel="noopener" aria-label="Indicazioni per ' + S.address + ' con Google Maps">' +
        '<span class="pin-maps" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M3 8l5-2 8 3 5-2v11l-5 2-8-3-5 2z" stroke="currentColor" stroke-width="1.6"/>' +
          '<path d="M8 6v11M16 9v11" stroke="currentColor" stroke-width="1.6" opacity=".4"/>' +
          '<path d="M12 2.5a3.6 3.6 0 0 0-3.6 3.6c0 2.7 3.6 6.1 3.6 6.1s3.6-3.4 3.6-6.1A3.6 3.6 0 0 0 12 2.5z" fill="#E2231A" stroke="#fff" stroke-width="1.2"/>' +
          '<circle cx="12" cy="6.1" r="1.2" fill="#fff"/></svg></span>' +
        '<span class="pin-testo"><b>' + nome + '</b><small>' + via + ', Benevento</small><em>Indicazioni con Google Maps</em></span></a></div>',
  });
  const studio = L.marker([S.lat, S.lng], { icon: studioIcon, keyboard: false, riseOnHover: true, zIndexOffset: 500 }).addTo(map);
  const pin = studio.getElement().querySelector('.pin');
  studio.on('click', (e) => {
    if (e.originalEvent && e.originalEvent.target.closest('.pin-scheda')) return;   // clic sulla scheda: lascia aprire Maps
    L.DomEvent.stopPropagation(e); pin.classList.toggle('aperta');
  });
  map.on('click', () => pin.classList.remove('aperta'));

  // Mezzo secondo dopo che la mappa arriva sullo schermo la scheda si apre da sola per 2 secondi:
  // così si capisce che il punto si può toccare. Una volta sola per visita.
  const affaccia = () => {
    if (pin.dataset.visto) return;
    if (!$('map-gate').classList.contains('off')) { setTimeout(affaccia, 300); return; }   // aspetta che la mappa sia disegnata
    pin.dataset.visto = '1';
    setTimeout(() => { pin.classList.add('affaccia'); setTimeout(() => pin.classList.remove('affaccia'), 2000); }, 500);
  };
  pin.addEventListener('pointerenter', () => { pin.dataset.visto = '1'; });   // se l'ha già trovato da solo, niente
  if ('IntersectionObserver' in window) {
    const guarda = new IntersectionObserver(([e]) => { if (e.isIntersecting) { guarda.disconnect(); affaccia(); } }, { threshold: .4 });
    guarda.observe($('map'));
  }
  return map;
}

/* La rotella fa zoom solo se muovi il mouse sulla mappa a pagina ferma:
   così la mappa che passa sotto il cursore non blocca lo scroll. */
function armWheel() {
  const box = document.querySelector('.map-wrap');
  let last = 0;
  const off = () => { map.scrollWheelZoom.disable(); box.removeAttribute('data-lenis-prevent'); };
  addEventListener('scroll', () => { last = performance.now(); off(); }, { passive: true });
  box.addEventListener('mousemove', () => {
    if (performance.now() - last < 250) return;
    map.scrollWheelZoom.enable();
    box.setAttribute('data-lenis-prevent', '');
  });
  box.addEventListener('mouseleave', off);
}

// La mappa si prepara subito dopo l'apertura della pagina, nei momenti liberi:
// quando il visitatore arriva giù è già pronta, senza attese.
(function () {
  const subito = () => ('requestIdleCallback' in window ? requestIdleCallback(initMap, { timeout: 1500 }) : setTimeout(initMap, 300));
  // durante l'apertura col logo aspetta che finisca, così il disegno del logo resta fluido
  const pronta = () => { if (document.getElementById('intro')) addEventListener('intro-fine', () => setTimeout(subito, 1600), { once: true }); else subito(); };
  if (document.readyState === 'complete') pronta(); else addEventListener('load', pronta, { once: true });
})();

/* Cerca l'indirizzo (Nominatim di OpenStreetMap) */
async function geocode(text) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=1&countrycodes=it&accept-language=it&q=' + encodeURIComponent(text);
  const r = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('geocode');
  const list = await r.json();
  if (!list.length) return null;
  // "Avellino" è sia città sia provincia: si sceglie la città, non il centro della provincia
  const wide = ['county', 'province', 'state', 'region', 'state_district', 'country'];
  const vere = list.filter((p) => !wide.includes(p.addresstype));
  // "Piazza Castello, Benevento": se il comune scritto è nel risultato, vince quello (non la piazza omonima di un paese vicino)
  const q = text.toLowerCase();
  const nelComune = vere.find((p) => { const a = p.address || {}; const c = (a.city || a.town || a.village || a.municipality || '').toLowerCase(); return c && q.includes(c); });
  const best = nelComune || vere[0] || list[0];
  return { lat: +best.lat, lng: +best.lon };
}

/* Calcola il percorso in auto */
async function getRoute(from) {
  if (CONFIG.orsKey) {
    const r = await fetch('https://api.openrouteservice.org/v2/directions/driving-car/geojson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: CONFIG.orsKey },
      body: JSON.stringify({ coordinates: [[from.lng, from.lat], [S.lng, S.lat]] }),
    });
    if (!r.ok) throw new Error('route');
    const f = (await r.json()).features[0];
    return {
      coords: f.geometry.coordinates.map((c) => [c[1], c[0]]),
      seconds: f.properties.summary.duration,
      meters: f.properties.summary.distance,
    };
  }
  const url = 'https://router.project-osrm.org/route/v1/driving/' + from.lng + ',' + from.lat + ';' + S.lng + ',' + S.lat + '?overview=full&geometries=geojson';
  const r = await fetch(url);
  if (!r.ok) throw new Error('route');
  const data = await r.json();
  if (!data.routes || !data.routes.length) throw new Error('route');
  const rt = data.routes[0];
  return { coords: rt.geometry.coordinates.map((c) => [c[1], c[0]]), seconds: rt.duration, meters: rt.distance };
}

function fmtTime(s) {
  const m = Math.max(1, Math.round(s / 60));
  if (m < 60) return m + ' min';
  return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min';
}
function fmtDist(m) {
  if (m < 1000) return Math.round(m / 10) * 10 + ' m';
  return (m / 1000).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' km';
}

function drawRoute(from, route) {
  routeLayers.forEach((l) => l.remove());
  routeLayers = [];
  if (youMarker) youMarker.remove();

  const svg = L.svg();
  const casing = L.polyline(route.coords, { color: '#fff', weight: 9, opacity: 0.9, renderer: svg, interactive: false }).addTo(map);
  const line = L.polyline(route.coords, { color: '#29265F', weight: 5, renderer: svg, className: 'route-line', interactive: false }).addTo(map);
  routeLayers.push(casing, line);

  const youIcon = L.divIcon({ className: '', html: '<div class="pin-you"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });
  youMarker = L.marker([from.lat, from.lng], { icon: youIcon, keyboard: false }).addTo(map).bindPopup('Tu sei qui');

  // su PC il pannello copre l'angolo in alto a sinistra: il percorso si mette nello spazio libero accanto
  const sopra = getComputedStyle(form).position === 'absolute';
  map.fitBounds(line.getBounds(), { paddingTopLeft: [sopra ? form.offsetLeft + form.offsetWidth + 40 : 48, 48], paddingBottomRight: [48, 130] });

  // La linea si disegna dal punto di partenza allo studio
  if (!reduce) {
    map.once('moveend', () => {
      [casing, line].forEach((l) => {
        const p = l.getElement();
        if (!p || !p.getTotalLength) return;
        const len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
        p.getBoundingClientRect();
        p.classList.add('drawing');
        p.style.strokeDashoffset = 0;
        p.addEventListener('transitionend', () => {
          p.classList.remove('drawing');
          p.style.strokeDasharray = '';
          p.style.strokeDashoffset = '';
        }, { once: true });
      });
    });
  }
}

async function routeFrom(from) {
  initMap();
  say('Calcolo il percorso…');
  try {
    const route = await getRoute(from);
    drawRoute(from, route);
    $('route-time').textContent = fmtTime(route.seconds);
    $('route-dist').textContent = fmtDist(route.meters) + ' in auto';
    $('route-nav').href = 'https://www.google.com/maps/dir/?api=1&origin=' + from.lat + ',' + from.lng + '&destination=' + S.lat + ',' + S.lng + '&travelmode=driving';
    result.hidden = false;
    say('');
    if (innerWidth < 900) {
      const target = document.querySelector('.map-wrap');
      if (lenis) lenis.scrollTo(target, { offset: -80 }); else target.scrollIntoView();
    }
  } catch (e) {
    say('Non riesco a calcolare il percorso. Riprova tra poco.', true);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (text.length < 3) { say('Scrivi un indirizzo o una città.', true); input.focus(); return; }
  busy(true);
  say('Cerco l\'indirizzo…');
  try {
    const from = await geocode(text);
    if (!from) { say('Indirizzo non trovato. Aggiungi la città.', true); return; }
    await routeFrom(from);
  } catch (err) {
    say('Ricerca non riuscita. Controlla la connessione.', true);
  } finally {
    busy(false);
  }
});

input.addEventListener('input', () => { if (msg.classList.contains('error')) say(''); });

geoBtn.addEventListener('click', () => {
  if (!window.isSecureContext) { say('La posizione funziona solo sul sito in https. Scrivi l\'indirizzo.', true); return; }
  if (!('geolocation' in navigator)) { say('Il tuo browser non dà la posizione. Scrivi l\'indirizzo.', true); return; }
  busy(true);
  say('Cerco la tua posizione…');
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      await routeFrom({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      busy(false);
    },
    (err) => {
      busy(false);
      say(err.code === 1 ? 'Posizione bloccata: attivala nelle impostazioni del browser, oppure scrivi l\'indirizzo.' : 'Posizione non trovata. Scrivi l\'indirizzo.', true);
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
});

/* ===== Lavori: foto a ventaglio su grandi archi. Su PC due archi, uno sopra l'altro, girano scorrendo in versi opposti;
   sul telefono un arco solo, che si gira col dito ===== */
const ventaglio = (() => {
  const sez = document.getElementById('lavori'), ven = document.getElementById('ventaglio');
  const fin = [...document.querySelectorAll('.finestra')], nome = document.getElementById('ventaglio-nome');
  if (!sez || !fin.length) return null;
  // secondo arco (solo PC): le stesse foto in un altro ordine, così le due file non si ripetono una sotto l'altra
  let fin2 = [];
  if (!reduce) {
    const ven2 = ven.cloneNode(true);
    ven2.id = 'ventaglio-2'; ven2.classList.add('fila-2'); ven2.setAttribute('aria-hidden', 'true');
    fin2 = [...ven2.children];
    fin2.slice(0, 6).forEach((f) => ven2.appendChild(f));
    fin2 = [...ven2.children];
    fin2.forEach((f) => { f.tabIndex = -1; });
    ven.after(ven2);
  }
  // su ogni foto: nome del lavoro e numero di foto, che compaiono col cursore sopra
  fin.concat(fin2).forEach((f) => {
    const g = GALLERIES[f.dataset.album];
    f.setAttribute('aria-label', 'Apri l\'album: ' + g.titolo + ', ' + g.foto.length + ' foto');
    f.insertAdjacentHTML('beforeend', '<span class="finestra-nome" aria-hidden="true"><b>' + g.titolo + '</b><small>' + g.foto.length + ' foto</small></span>');
  });
  let attuale = -1;
  const scrivi = (i) => {   // nome del lavoro che sta al centro
    if (i === attuale) return;
    attuale = i;
    const g = GALLERIES[fin[i].dataset.album];
    nome.querySelector('b').textContent = g.titolo;
    nome.querySelector('span').textContent = g.foto.length + ' foto';
  };
  scrivi(0);
  if (reduce) return null;
  const n = fin.length;
  let W = 240, R = 1800, PASSO = .14, vw = innerWidth, vh = innerHeight, tel = false;
  let giro = 2, giro2 = 4, apri = 0, aperto = false, t0 = 0;   // giro = quale foto sta al centro (anche a metà fra due)
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const misura = () => {
    vw = innerWidth; vh = innerHeight; tel = vw <= 900;
    W = fin[0].offsetWidth;
    R = tel ? W * 1.75 : Math.max(vw * 1.05, W * 6);   // arco ben curvo, come un ventaglio
    // PC: angolo fra due foto misurato sulle basi, in basso quasi si toccano (8 px).
    // Telefono: ventaglio stretto come carte in mano, 14 gradi fra una foto e l'altra, se ne vedono 5
    PASSO = tel ? .245 : (W + 8) / (R - W * 1.25 / 2);
  };
  function posa() {
    const ora = performance.now();
    let ancora = false;
    const fila = (lista, giro) => lista.forEach((f, i) => {
      // apertura a ventaglio: partono tutte impilate al centro e si allargano, prima le vicine poi le lontane
      let a = 1;
      if (apri < 1) {
        const t = Math.min(1, Math.max(0, (ora - t0 - Math.abs(i - giro) * 55) / 900));
        a = aperto ? ease(t) : 0;
        if (aperto && t < 1) ancora = true;
      }
      const th = (i - giro) * PASSO * a, x = R * Math.sin(th), y = R * (1 - Math.cos(th));
      const fuori = Math.abs(x) > vw / 2 + W;
      f.style.visibility = fuori ? 'hidden' : '';
      if (fuori) return;
      f.dataset.ang = (th * 180 / Math.PI).toFixed(2);
      f.style.zIndex = 100 - Math.round(Math.abs(i - giro) * 4);
      // telefono: la foto al centro si alza un po' sopra le altre
      const su = tel ? Math.max(0, 1 - Math.abs(i - giro)) * a : 0;
      f.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (y - su * 14).toFixed(1) + 'px,0) rotate(' + f.dataset.ang + 'deg) scale(' + (1 + su * .08).toFixed(3) + ')';
    });
    fila(fin, giro);
    if (!tel) fila(fin2, giro2);
    if (aperto && !ancora) apri = 1;
    scrivi(Math.max(0, Math.min(n - 1, Math.round(giro))));
    return ancora;
  }
  let rafApri = 0;
  const anima = () => { rafApri = posa() ? requestAnimationFrame(anima) : 0; };
  const sveglia = () => { if (!aperto) { aperto = true; t0 = performance.now(); if (!rafApri) rafApri = requestAnimationFrame(anima); } };

  function scorri() {   // PC: la sezione resta ferma e l'arco gira con lo scroll
    if (tel) return;
    const r = sez.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    if (r.top < vh * .4) sveglia();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
    // sopra in senso orario (le foto vanno a destra), sotto in senso antiorario (vanno a sinistra)
    giro = 7.5 - p * 4; giro2 = 3.5 + p * 4;
    if (!rafApri) posa();
  }
  // telefono: il ventaglio si apre quando arriva sullo schermo e si gira col dito, fermandosi su una foto
  new IntersectionObserver(([e]) => { if (e.isIntersecting && tel) sveglia(); }, { threshold: .45 }).observe(sez);
  let px = 0, py = 0, g0 = 0, trascina = false, mosso = false, finito = 0, vx = 0, tx = 0, tt = 0, molla = 0;
  const fermo = sez.querySelector('.lavori-fermo');
  fermo.addEventListener('pointerdown', (e) => {
    if (!tel || e.pointerType === 'mouse' && e.button !== 0) return;
    cancelAnimationFrame(molla);
    px = tx = e.clientX; py = e.clientY; g0 = giro; trascina = true; mosso = false; vx = 0; tt = performance.now();
  });
  fermo.addEventListener('pointermove', (e) => {
    if (!trascina) return;
    const dx = e.clientX - px;
    if (!mosso) {
      if (Math.abs(e.clientY - py) > Math.abs(dx) && Math.abs(e.clientY - py) > 8) { trascina = false; return; }   // scorre in giù: lascia fare alla pagina
      if (Math.abs(dx) < 6) return;
      mosso = true;
    }
    const ora = performance.now();
    vx = (e.clientX - tx) / Math.max(1, ora - tt); tx = e.clientX; tt = ora;
    giro = Math.max(-.4, Math.min(n - .6, g0 - dx / (R * PASSO)));
    apri = 1; aperto = true; posa();
  });
  const lascia = () => {
    if (!trascina) return;
    trascina = false;
    if (!mosso) return;
    finito = performance.now();
    // si ferma sulla foto più vicina, tenendo conto della spinta del dito
    const meta = Math.max(0, Math.min(n - 1, Math.round(giro - vx * 160 / (R * PASSO))));
    if (meta !== Math.round(g0)) tic();
    const da = giro, inizio = performance.now();
    const passo = () => {
      const t = Math.min(1, (performance.now() - inizio) / 480);
      giro = da + (meta - da) * ease(t); posa();
      molla = t < 1 ? requestAnimationFrame(passo) : 0;
    };
    molla = requestAnimationFrame(passo);
  };
  fermo.addEventListener('pointerup', lascia);
  fermo.addEventListener('pointercancel', lascia);
  // dopo un trascinamento il dito che si alza non deve aprire l'album
  ven.addEventListener('click', (e) => { if (mosso && performance.now() - finito < 400) { e.stopPropagation(); e.preventDefault(); } mosso = false; }, true);

  // le foto si scaricano quando la sezione si avvicina
  const vicino = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fin.concat(fin2).forEach((f) => { f.querySelector('img').loading = 'eager'; }); vicino.disconnect(); } }, { rootMargin: '150% 0px' });
  vicino.observe(sez);
  misura(); posa(); scorri();
  addEventListener('resize', () => { misura(); posa(); scorri(); });
  addEventListener('scroll', scorri, { passive: true });
  return { ven };
})();

/* ===== Album di un lavoro: la foto scelta vola al centro e si apre in una pila di foto in prospettiva ===== */
(function album() {
  const box = document.getElementById('album');
  if (!box || !box.showModal) return;
  const pila = box.querySelector('.a-pila'), titolo = box.querySelector('.a-titolo'), conta = box.querySelector('.a-conta');
  const esempio = box.querySelector('.a-esempio'), prev = box.querySelector('.a-prev'), next = box.querySelector('.a-next');
  const ven = document.querySelector('.lavori-fermo');
  const scena = box.querySelector('.a-scena'), aiuto = box.querySelector('.a-aiuto');
  if (!matchMedia('(hover: hover)').matches) aiuto.textContent = 'Scorri col dito per sfogliarle, tocca una foto per vederla grande';
  let carte = [], at = 0, opener = null, vere = [], tel = false, timer = 0, dritta = false, sopra = -1, mouse = false;   // sopra = foto sotto il cursore   // dritta = la foto si vede di fronte, grande

  // spessore del vetro: 4 lastre sottilissime una dietro l'altra formano un bordo pieno di 5 px, anche negli angoli stondati
  const STRATI = [1, 2, 3, 4].map((k) => '<i class="a-strato" style="--z:' + k + '" aria-hidden="true"></i>').join('');
  function posa(chiusa) {
    tel = innerWidth <= 900;
    const cw = carte[0].offsetHeight * 1.333;   // misura base: le foto hanno larghezze diverse, l'altezza è la stessa
    // pila come un mazzo visto di lato: ogni foto è molto girata (il lato destro viene avanti e copre la foto dopo) e quelle dopo stanno in fila
    // a destra, quasi alla stessa profondità, così di ognuna si vede una bella striscia. Il gruppo resta al centro.
    const ROT = tel ? -38 : -48, cos = Math.cos(ROT * Math.PI / 180), DX = cw * (tel ? .14 : .22), DZ = cw * .05;
    // cursore sopra una foto della pila (solo PC): quella si gira quasi di fronte e viene avanti, le foto prima spariscono
    // per un momento (restano al loro posto, invisibili, così tornandoci sopra col cursore si riaprono), quelle dopo
    // si spostano a destra per farle spazio. Niente si sposta sotto il cursore: la foto aperta resta dov'era.
    const h = !chiusa && !dritta && sopra >= at ? sopra - at : -1;
    const DES = cw * .26, PX = DX * .78;
    const dopo = Math.min(carte.length - 1 - at, 6), larga = carte[at].offsetWidth;
    let OFF = chiusa ? 0 : -dopo * DX / 2;
    if (h >= 0 && h < dopo) {
      // se la fila che si allarga uscirebbe a destra, tutto scivola un po' a sinistra (quanto basta, mai di più)
      const ul = carte[at + dopo], x0 = OFF + (larga - ul.offsetWidth) / 2 * cos;
      const destra = x0 + h * DX + (dopo - h) * PX + DES + ul.offsetWidth * cos / 2 * 1.12;
      OFF -= Math.max(0, destra - (innerWidth / 2 - 32));
    }
    carte.forEach((c, i) => {
      const j = i - at;
      let t, o = 1, ombra = 0, tocca = true;
      if (chiusa) { t = 'translate3d(0,0,' + (-Math.abs(j)) + 'px)'; o = j === 0 ? 1 : 0; }
      else if (dritta) {
        o = 0;
        // vista di fronte: la foto scelta si raddrizza e cresce fin quasi a riempire lo spazio; le altre si fanno da parte
        // su PC la foto prima e quella dopo spuntano ai lati, girate: passandoci sopra col cursore si va avanti o indietro
        const fr = carte[at], kF = Math.min((innerWidth - (tel ? 24 : 380)) / fr.offsetWidth, (scena.clientHeight - (tel ? 140 : 150)) / fr.offsetHeight);   // sopra resta posto per la X
        if (j === 0) { t = 'translate3d(0,' + (tel ? 20 : 30) + 'px,0) rotateY(0deg) scale(' + kF.toFixed(3) + ')'; o = 1; }
        else if (!tel && Math.abs(j) === 1) {
          const kP = kF * .82, sx = Math.sign(j), largo = c.offsetWidth * kP * Math.cos(55 * Math.PI / 180);
          const x = sx * (fr.offsetWidth * kF / 2 + 34 + largo / 2);
          t = 'translate3d(' + x.toFixed(0) + 'px,' + (tel ? 20 : 30) + 'px,-60px) rotateY(' + (sx * 55) + 'deg) scale(' + kP.toFixed(3) + ')';
          o = 1; ombra = .25;
        } else { t = 'translate3d(' + (Math.sign(j) * cw * .9).toFixed(0) + 'px,0,' + (-cw * .6).toFixed(0) + 'px) rotateY(' + ROT + 'deg)'; o = 0; }
      }
      else if (j < 0) { t = 'translate3d(' + (OFF - cw * .7).toFixed(0) + 'px,0,' + (cw * .15).toFixed(0) + 'px) rotateY(' + (ROT - 15) + 'deg)'; o = 0; }   // già vista: esce a sinistra
      else {
        // il bordo destro di ogni foto spunta sempre di DX oltre quello della foto davanti, larghe o strette che siano
        const x0 = OFF + (larga - c.offsetWidth) / 2 * cos;
        let x = x0 + j * DX, z = -j * DZ, r = ROT;
        ombra = Math.min(.3, j * .06);
        if (h >= 0) {
          ombra = Math.min(.3, Math.max(0, j - h) * .06);
          if (j < h) { o = 0; tocca = true; x -= cw * .04; }                      // già viste: spariscono per un momento
          else if (j > h) x = x0 + h * DX + (j - h) * PX + DES;                   // dopo: si spostano per fare spazio
          else { r = ROT * .45; z += cw * .05; }                                  // quella sotto il cursore
        }
        t = 'translate3d(' + x.toFixed(0) + 'px,0,' + z.toFixed(0) + 'px) rotateY(' + r.toFixed(1) + 'deg)';
        if (j > 6) o = 0;
      }
      c.style.transform = t;
      c.style.opacity = o;
      c.style.setProperty('--o', ombra);
      c.style.pointerEvents = o || (tocca && h >= 0 && j >= 0) ? '' : 'none';
      c.classList.toggle('dritta', dritta && j === 0 && !chiusa);
      c.classList.toggle('sopra', i === sopra && h >= 0);
    });
    conta.textContent = ((h >= 0 ? sopra : at) + 1) + ' di ' + carte.length;
    box.classList.toggle('di-fronte', dritta);
  }
  function testo() {
    conta.textContent = ((sopra >= at ? sopra : at) + 1) + ' di ' + carte.length;
    esempio.style.visibility = at < vere.length ? 'hidden' : '';
    prev.disabled = at === 0;
    next.disabled = at === carte.length - 1;
  }
  function vai(i) {
    i = Math.max(0, Math.min(carte.length - 1, i));
    if (i === at) return;
    at = i; sopra = -1; posa(); testo(); tic();
  }
  const fronte = (v) => { if (dritta === v) return; dritta = v; sopra = -1; if (!v && mouse) at = 0; posa(); testo(); };

  function apri(key, from, da) {
    const g = GALLERIES[key];
    if (!g || box.open) return;
    opener = from; vere = g.vere || [];
    titolo.textContent = g.titolo;
    const src = (k) => (g.dir || GALLERY_DIR) + key + '-' + (k + 1) + '.webp';
    pila.innerHTML = g.foto.map(([w, h], k) =>
      '<div class="a-carta" style="--r:' + (w / h).toFixed(3) + '">' + STRATI + '<div class="a-vetro"><div class="a-foto"><img src="' + src(k) + '" width="' + w + '" height="' + h + '" alt="' + (vere[k] || g.descrizione + ', foto ' + (k + 1) + ' di ' + g.foto.length) + '" decoding="async"></div></div></div>').join('');
    dritta = false; sopra = -1;
    carte = [...pila.children];
    at = Math.max(0, Math.min(carte.length - 1, da));
    testo();
    if (lenis) lenis.stop();
    box.showModal();
    history.pushState({ album: true }, '');
    if (reduce || !from) { posa(); return; }

    // 1) tutto chiuso al centro, senza transizioni; le altre foto del ventaglio se ne vanno
    box.classList.add('entra');
    carte.forEach((c) => { c.style.transition = 'none'; });
    posa(true);
    const davanti = carte[at];
    davanti.style.visibility = 'hidden';
    const tr = davanti.getBoundingClientRect();
    pila.offsetWidth;
    carte.forEach((c) => { c.style.transition = ''; });
    from.classList.add('scelta');
    if (ven) ven.classList.add('lascia');

    // 2) la foto cliccata vola dal ventaglio al centro: si raddrizza, cresce e si allarga fino alla forma dell'album
    const fr = from.getBoundingClientRect(), ang = parseFloat(from.dataset.ang) || 0;
    const sw = from.offsetWidth, sh = from.offsetHeight, s = sh / tr.height;
    const ix = Math.max(0, (tr.width - sw / s) / 2);
    const dx = fr.left + fr.width / 2 - (tr.left + tr.width / 2), dy = fr.top + fr.height / 2 - (tr.top + tr.height / 2);
    const volo = document.createElement('div');
    volo.className = 'a-volo';
    volo.style.cssText = 'left:' + tr.left + 'px;top:' + tr.top + 'px;width:' + tr.width + 'px;height:' + tr.height + 'px';
    volo.innerHTML = '<div class="a-vetro"><div class="a-foto"><img src="' + src(at) + '" alt=""></div></div>';
    box.appendChild(volo);
    const viaggio = volo.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + ang + 'deg) scale(' + s + ')', clipPath: 'inset(0 ' + ix + 'px round ' + (16 / s) + 'px)' },
      { transform: 'none', clipPath: 'inset(0 0 round 18px)' },
    ], { duration: 620, easing: 'cubic-bezier(.5, 0, .15, 1)' });
    viaggio.onfinish = () => {
      davanti.style.visibility = '';
      volo.remove();
      // 3) la pila si apre: la foto va un po' a sinistra, ruota in prospettiva e le altre escono da dietro una alla volta
      carte.forEach((c, i) => { c.style.transitionDelay = Math.max(0, i - at) * 50 + 'ms'; });
      posa();
      box.classList.remove('entra');
      clearTimeout(timer);
      timer = setTimeout(() => carte.forEach((c) => { c.style.transitionDelay = ''; }), 1300);
    };
  }
  function chiudi() {
    if (!box.open) return;
    clearTimeout(timer);
    const fine = () => {
      box.close();
      box.classList.remove('esce');
      pila.innerHTML = ''; carte = [];
      if (lenis) lenis.start();
      if (opener) opener.focus({ preventScroll: true });
    };
    if (ven) ven.classList.remove('lascia');
    if (opener) opener.classList.remove('scelta');
    if (reduce) { fine(); return; }
    box.classList.add('esce');
    carte.forEach((c) => { c.style.transitionDelay = ''; c.style.transitionDuration = '.35s'; });
    posa(true);
    box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }).onfinish = () => {
      fine();
      box.getAnimations().forEach((a) => a.cancel());
    };
  }
  const indietro = () => { if (history.state && history.state.album) history.back(); else chiudi(); };

  addEventListener('popstate', chiudi);
  box.addEventListener('cancel', (e) => { e.preventDefault(); if (dritta) fronte(false); else indietro(); });
  box.querySelector('.a-chiudi').addEventListener('click', indietro);
  prev.addEventListener('click', () => vai(at - 1));
  next.addEventListener('click', () => vai(at + 1));
  // clic su una foto dietro = va a quella; sulla prima = foto dopo; fuori dalle foto = chiude
  box.addEventListener('click', (e) => {
    if (sw0) { sw0 = false; return; }
    const c = e.target.closest('.a-carta');
    // col mouse le foto non si cliccano (si sfogliano col cursore). Col dito: un tocco la mostra grande, di fronte; un altro tocco la rimette nella pila
    if (c) {
      if (tocco) { const i = carte.indexOf(c); if (dritta && i === at) { fronte(false); return; } dritta = true; if (i !== at) vai(i); else posa(); testo(); }
      return;
    }
    if (e.target.closest('button, .a-testo')) return;
    if (dritta) fronte(false); else indietro();
  });
  // tocco o mouse? Si guarda com'è partito l'ultimo clic
  let tocco = false;
  box.addEventListener('pointerdown', (e) => { tocco = e.pointerType !== 'mouse' || !matchMedia('(hover: hover)').matches; }, true);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); vai(at + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); vai(at - 1); }
  });
  addEventListener('resize', () => { if (box.open && carte.length) posa(); });
  // solo con il mouse: la foto sotto il cursore si fa spazio (un attimo di attesa, così passando veloce non trema tutto)
  // PC: si sfoglia solo muovendo il cursore. La larghezza della pila è divisa in tante strisce quante sono le foto:
  // il cursore sulla prima striscia apre la prima foto, sulla seconda la seconda, e così via, andando a destra e a sinistra.
  // Le strisce sono fisse sullo schermo, quindi le foto che si spostano non confondono il cursore.
  // il controllo è fatto a ogni movimento (non una volta sola al caricamento): funziona anche se la pagina è stata aperta in modalità tocco
  {
    let attesa = 0;
    const striscia = (x) => {
      const l = innerWidth * .12, r = innerWidth * .9;
      return Math.max(0, Math.min(carte.length - 1, Math.floor((x - l) / (r - l) * carte.length)));
    };
    scena.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !carte.length || box.classList.contains('entra') || box.classList.contains('esce')) return;
      mouse = true;
      clearTimeout(attesa);
      const i = striscia(e.clientX);
      if (i !== sopra || at !== 0) { at = 0; sopra = i; posa(); testo(); tic(); }
    });
    // cursore fuori dalle foto: dopo un attimo tornano tutte, in ordine dalla prima
    scena.addEventListener('pointerleave', () => {
      clearTimeout(attesa);
      attesa = setTimeout(() => { if (!carte.length || sopra < 0) return; sopra = -1; at = 0; posa(); testo(); }, 250);
    });
  }
  // rotella: giù = foto dopo, su = foto prima (una foto per ogni gesto)
  let fermo = 0;
  box.addEventListener('wheel', (e) => {
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, ora = performance.now();
    if (Math.abs(d) < 4 || ora < fermo) { fermo = Math.max(fermo, ora + 120); return; }
    fermo = ora + 450;
    vai(at + (d > 0 ? 1 : -1));
  }, { passive: false });
  // telefono: scorri col dito a sinistra o a destra
  let sx = 0, sy = 0, sw0 = false;
  scena.style.touchAction = 'pan-y';
  scena.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  scena.addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - sy)) { sw0 = true; vai(at + (dx < 0 ? 1 : -1)); }
  });

  document.querySelectorAll('[data-album]').forEach((b) => b.addEventListener('click', () => apri(b.dataset.album, b, +(b.dataset.da || 0))));
})();

/* ===== Cursore: punto semplice che segue il mouse (non sul telefono) ===== */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const c = document.createElement('div');
  c.className = 'cursore';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  document.documentElement.classList.add('cursore-on');
  const gal = document.getElementById('galleria');
  let x = -100, y = -100, px = x, py = y, giro = 0;
  // lo sfondo sotto il mouse è scuro? Si guarda la pila di elementi in quel punto fino al primo colore pieno, foto o video
  const memo = new WeakMap();
  const scuro = (t, x, y) => {
    if (t && memo.has(t)) return memo.get(t);
    let r = false;
    for (const e of document.elementsFromPoint(x, y)) {
      if (e === c) continue;
      if (e.tagName === 'VIDEO') { r = true; break; }                 // il video dell'apertura è scuro; foto, mappa e modellino no
      const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > .5)) { r = (+m[0] * .299 + +m[1] * .587 + +m[2] * .114) < 128; break; }
    }
    if (t) memo.set(t, r);
    return r;
  };
  const muovi = () => {
    // segue quasi subito: un filo di morbidezza, niente ritardo che dia fastidio
    px += (x - px) * (reduce ? 1 : .45); py += (y - py) * (reduce ? 1 : .45);
    c.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
    giro = Math.abs(x - px) + Math.abs(y - py) > .2 ? requestAnimationFrame(muovi) : 0;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (!c.classList.contains('vivo')) { px = x; py = y; c.classList.add('vivo'); }
    const t = e.target instanceof Element ? e.target : null;
    const link = t && t.closest('a, button, [role="button"], label, .voce, summary');
    const testo = t && t.closest('input, textarea, select');
    c.classList.toggle('chiaro', scuro(t, x, y));
    c.classList.toggle('link', !!link);
    c.classList.toggle('via', !!testo || !!(gal && gal.open) || !!document.querySelector('.album[open], .libreria[open]'));   // nei campi di testo e nella galleria torna il cursore normale
    if (!giro) giro = requestAnimationFrame(muovi);
  }, { passive: true });
  addEventListener('pointerdown', () => c.classList.add('giu'));
  addEventListener('pointerup', () => c.classList.remove('giu'));
  document.documentElement.addEventListener('mouseleave', () => c.classList.remove('vivo'));
})();

/* Tessera di vetro (foto in "Lo studio"): col mouse sopra si inclina verso il cursore e si stacca dal fondo.
   I valori seguono il mouse con un inseguimento morbido (lerp) dentro requestAnimationFrame: niente scatti,
   si muovono solo transform e opacity. Il ciclo si ferma da solo quando la tessera è ferma. Solo mouse, niente tocco. */
(() => {
  const t = document.querySelector('.tessera');
  if (!t || reduce) return;
  const MAX = 4;
  const ora = { rx: 0, ry: 0, su: 0 };
  const meta = { ...ora };
  let giro = 0;
  const passo = () => {
    let fermo = true;
    for (const k in ora) {
      const d = meta[k] - ora[k];
      ora[k] += d * 0.08;
      if (Math.abs(d) > 0.01) fermo = false;
    }
    t.style.setProperty('--rx', ora.rx.toFixed(2) + 'deg');
    t.style.setProperty('--ry', ora.ry.toFixed(2) + 'deg');
    t.style.setProperty('--su', ora.su.toFixed(3));
    giro = fermo ? 0 : requestAnimationFrame(passo);
  };
  const via = () => { if (!giro) giro = requestAnimationFrame(passo); };
  t.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = t.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    meta.ry = (x - 0.5) * 2 * MAX; meta.rx = (0.5 - y) * 2 * MAX;
    meta.su = 1;
    via();
  });
  t.addEventListener('pointerleave', () => { Object.assign(meta, { rx: 0, ry: 0, su: 0 }); via(); });
})();

/* Tappe del percorso: al passaggio del mouse il pannello di vetro va sotto la tappa puntata
   e la linea si riempie fino al suo pallino. Al tocco non fa niente (lì non c'è il cursore). */
(() => {
  const box = document.querySelector('.tappe-box');
  const ol = box && box.querySelector('.tappe');
  if (!ol) return;
  const righe = [...ol.querySelectorAll('li')];
  const punta = (li) => {
    righe.forEach((r) => r.classList.toggle('su', r === li));
    const cima = 14, fondo = ol.clientHeight - 14;
    const pallino = li.offsetTop + parseFloat(getComputedStyle(li).paddingTop) + parseFloat(getComputedStyle(li).fontSize) * 0.62;
    box.style.setProperty('--vy', li.offsetTop + 'px');
    box.style.setProperty('--vh', li.offsetHeight + 'px');
    box.style.setProperty('--prog', Math.min(1, Math.max(0, (pallino - cima) / (fondo - cima))).toFixed(3));
    box.classList.add('attiva');
  };
  // telefono: entrata delle tappe una volta sola, quando il percorso sale sopra l'80% dello schermo
  if (!matchMedia('(hover: hover)').matches && !reduce && 'IntersectionObserver' in window) {
    righe.forEach((li, i) => li.style.setProperty('--i', i));
    box.classList.add('tappe-anima');
    const io = new IntersectionObserver((v) => {
      if (!v[0].isIntersecting) return;
      box.classList.add('tappe-dentro');
      io.disconnect();
    }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(ol);
  }
  righe.forEach((li) => li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') punta(li); }));
  box.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    box.classList.remove('attiva');
    box.style.setProperty('--prog', '0');
    righe.forEach((r) => r.classList.remove('su'));
  });
})();


/* ===== Tavole di progetto: libreria con indice dei lavori, griglia delle tavole e vista grande con zoom =====
   Una riga per lavoro. Ogni tavola = [nome, larghezza, altezza]. File: img/tavole/<lavoro>-<n>.webp e <lavoro>-<n>-mini.webp */
const TAVOLE_DIR = 'img/tavole/';
const TAVOLE = {
  "fatebenefratelli": { titolo: "Ospedale Fatebenefratelli", anno: "Benevento, 2022", tavole: [["Prospetto frontale", 2400, 1697], ["Pianta delle coperture", 2400, 1697], ["Linee vita in copertura", 2400, 1697], ["Layout di cantiere", 2400, 1698]] },
  "apollosa": { titolo: "Discarica di Apollosa", anno: "2019", tavole: [["Stato di fatto", 2400, 1698], ["Progetto: pianta", 2400, 1698], ["Progetto: sezioni e particolari", 2400, 1698], ["Progetto: dettagli costruttivi", 1698, 2400]] },
  "foiano": { titolo: "Discarica di Foiano di Val Fortore", anno: "2016", tavole: [["Stato di fatto", 1696, 2400], ["Progetto: pianta", 1696, 2400], ["Progetto: particolari", 1696, 2400]] },
  "pagoveiano": { titolo: "Discarica di Pago Veiano", anno: "2013", tavole: [["Stato di fatto", 1698, 2400], ["Progetto", 2400, 1698]] },
  "puc": { titolo: "PUC di Sant'Angelo a Cupolo", anno: "Studio geologico", tavole: [["Carta geologico-tecnica", 1698, 2400], ["Carta idrogeologica", 1698, 2400], ["Carta geomorfologica", 1698, 2400], ["Zone in prospettiva sismica", 1698, 2400]] },
  "tagliacozzo": { titolo: "Siti contaminati, Tagliacozzo", anno: "2011", tavole: [["Ubicazione indagini, Colonnelle", 1697, 2400], ["Ubicazione indagini, Campo Boario", 1697, 2400]] },
  "sostegno": { titolo: "Opera di sostegno, strada a Benevento", anno: "2022", tavole: [["Stato dei luoghi", 2400, 1697], ["Progetto degli interventi", 2400, 1697]] },
  "butterfly": { titolo: "Edificio Vittoria Butterfly", anno: "2020", tavole: [["Piano di sicurezza", 2400, 1697]] },
  "privato": { titolo: "Edificio privato", anno: "2022", tavole: [["Carpenterie, sezioni e piante", 2400, 1697], ["Sezione e prospetto", 2400, 1697]] },
};

/* Curriculum: le 15 pagine del PDF ripulito, come immagini (img/curriculum/<n>.webp e <n>-mini.webp) */
const CV = (() => {
  const g = (titolo, anno, da, a) => ({ titolo, anno, tavole: Array.from({ length: a - da + 1 }, (_, i) => ['Pagina ' + (da + i), 1654, 2339, da + i]) });
  return {
    tutto: g('Curriculum completo', 'Dall\'inizio alla fine', 1, 15),
    studi: g('Studi e abilitazioni', 'Dal 1997 al 2019', 1, 2),
    recenti: g('Incarichi recenti', 'Dal 2010 al 2022', 2, 4),
    bonifiche: g('Discariche e bonifiche', 'Piani di caratterizzazione', 4, 7),
    lavori: g('Altri lavori', 'Dal 2002 al 2009', 7, 13),
    corsi: g('Corsi e competenze', 'Dal 1998 al 2012', 13, 15),
  };
})();

/* La stessa finestra serve per le tavole e per il curriculum: qui si copia e si cambiano i testi */
(function finestraCv() {
  const base = document.getElementById('libreria');
  if (!base) return;
  const b = base.cloneNode(true);
  b.id = 'libreria-cv'; b.classList.add('lib-cv');
  b.setAttribute('aria-labelledby', 'cv-titolo');
  const t = b.querySelector('#l-titolo');
  t.id = 'cv-titolo'; t.textContent = 'Curriculum';
  b.querySelector('.l-indice').setAttribute('aria-label', 'Parti del curriculum');
  b.querySelector('.l-chiudi').setAttribute('aria-label', 'Chiudi il curriculum');
  b.querySelector('.l-chiudi').insertAdjacentHTML('beforebegin', '<a class="l-scarica" href="curriculum-antonio-casaretti.pdf" download>Scarica PDF</a>');
  b.querySelector('.v-indietro span').textContent = 'Tutte le pagine';
  b.querySelector('.v-prev').setAttribute('aria-label', 'Pagina precedente');
  b.querySelector('.v-next').setAttribute('aria-label', 'Pagina successiva');
  base.after(b);
})();

function libreria({ box, apri, TAVOLE, file, uno, tanti }) {
  if (!box || !apri || !box.showModal) return;
  const indice = box.querySelector('.l-indice'), elenco = box.querySelector('.l-elenco'), griglia = box.querySelector('.l-griglia');
  const nome = box.querySelector('.l-nome'), info = box.querySelector('.l-info');
  const vista = box.querySelector('.l-vista'), scena = box.querySelector('.v-scena'), img = box.querySelector('.v-img');
  const vNome = box.querySelector('.v-nome b'), vConta = box.querySelector('.v-nome span'), aiuto = box.querySelector('.v-aiuto');
  const prev = box.querySelector('.v-prev'), next = box.querySelector('.v-next');
  const chiavi = Object.keys(TAVOLE), tocco = !matchMedia('(hover: hover)').matches;
  let lavoro = chiavi[0], n = 0;
  const conta = (t) => t.length + (t.length === 1 ? ' ' + uno : ' ' + tanti);

  indice.innerHTML = chiavi.map((k) => '<button type="button" class="l-voce" data-k="' + k + '"><b>' + TAVOLE[k].titolo + '</b><small>' + TAVOLE[k].anno + ', ' + conta(TAVOLE[k].tavole) + '</small></button>').join('');
  const voci = [...indice.children];

  function scegli(k, anima) {
    lavoro = k;
    const g = TAVOLE[k];
    voci.forEach((v) => v.setAttribute('aria-current', v.dataset.k === k));
    nome.textContent = g.titolo;
    info.textContent = g.anno + ', ' + conta(g.tavole);
    griglia.innerHTML = g.tavole.map(([t], i) => '<button type="button" class="l-tavola" data-i="' + i + '" style="--i:' + i + '"><span class="l-carta"><img src="' + file(k, i, true) + '" alt="" loading="lazy" decoding="async"></span><span>' + t + '</span></button>').join('');
    elenco.scrollTop = 0;
    if (anima && !reduce) { elenco.classList.remove('cambia'); void elenco.offsetWidth; elenco.classList.add('cambia'); }
    const v = indice.querySelector('[aria-current="true"]');
    if (v && indice.scrollWidth > indice.clientWidth) indice.scrollTo({ left: v.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
  }
  indice.addEventListener('click', (e) => { const v = e.target.closest('.l-voce'); if (v && v.dataset.k !== lavoro) { scegli(v.dataset.k, true); tic(); } });
  griglia.addEventListener('click', (e) => { const t = e.target.closest('.l-tavola'); if (t) mostra(+t.dataset.i); });

  /* --- vista grande: la tavola entra intera; rotella o due dita per lo zoom, trascina per spostarla --- */
  let k0 = 1, k = 1, x = 0, y = 0, W = 0, H = 0;
  const punti = new Map();
  let tira = null, pinza = null, mosso = false;
  function adatta() {
    const r = scena.getBoundingClientRect(), m = tocco ? 12 : 32;
    k0 = Math.min((r.width - m * 2) / W, (r.height - m * 2) / H);
  }
  function limita() {
    const r = scena.getBoundingClientRect(), w = W * k, h = H * k;
    const mx = Math.max(0, (w - r.width) / 2 + 24), my = Math.max(0, (h - r.height) / 2 + 24);
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
  }
  function posa(morbida) {
    limita();
    img.classList.toggle('morbida', !!morbida && !reduce);
    img.style.transform = 'translate(' + (x - W * k / 2).toFixed(1) + 'px,' + (y - H * k / 2).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
    scena.classList.toggle('grande', k > k0 * 1.02);
  }
  function zoom(f, cx, cy, morbida) {   // cx, cy = punto che resta fermo, rispetto al centro della scena
    const nk = Math.max(k0, Math.min(k0 * 6, k * f)), q = nk / k;
    x = cx - (cx - x) * q; y = cy - (cy - y) * q; k = nk;
    posa(morbida);
  }
  const centro = (e) => { const r = scena.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
  function mostra(i) {
    const g = TAVOLE[lavoro];
    n = Math.max(0, Math.min(g.tavole.length - 1, i));
    const [t, w, h] = g.tavole[n];
    W = w; H = h;
    img.src = file(lavoro, n, false);
    img.alt = g.titolo + ': ' + t;
    img.width = w; img.height = h;
    vNome.textContent = g.titolo;
    vConta.textContent = t + ' (' + (n + 1) + ' di ' + g.tavole.length + ')';
    prev.disabled = n === 0; next.disabled = n === g.tavole.length - 1;
    const prima = vista.hidden;
    vista.hidden = false;
    adatta(); k = k0; x = 0; y = 0; posa();
    if (prima) { history.pushState({ lib: box.id, vista: true }, ''); box.querySelector('.v-indietro').focus(); }
    tic();
  }
  const chiudiVista = () => { if (vista.hidden) return; vista.hidden = true; const t = griglia.children[n]; if (t) t.focus(); };
  // dalla pagina grande si torna all'elenco passando dalla cronologia, come fa il tasto indietro del telefono
  const indietroVista = () => { if (qui() && history.state.vista) history.back(); else chiudiVista(); };
  box.querySelector('.v-indietro').addEventListener('click', indietroVista);
  prev.addEventListener('click', () => mostra(n - 1));
  next.addEventListener('click', () => mostra(n + 1));
  box.querySelector('.v-piu').addEventListener('click', () => zoom(1.6, 0, 0, true));
  box.querySelector('.v-meno').addEventListener('click', () => zoom(1 / 1.6, 0, 0, true));
  aiuto.textContent = tocco ? 'Due dita o doppio tocco per ingrandire' : 'Rotella per ingrandire, trascina per spostare';

  scena.addEventListener('wheel', (e) => { e.preventDefault(); const [cx, cy] = centro(e); zoom(Math.exp(-e.deltaY * .0018), cx, cy); }, { passive: false });
  scena.addEventListener('dblclick', (e) => { const [cx, cy] = centro(e); if (k > k0 * 1.02) { k = k0; x = 0; y = 0; posa(true); } else zoom(2.5, cx, cy, true); });
  scena.addEventListener('pointerdown', (e) => {
    scena.setPointerCapture(e.pointerId);
    punti.set(e.pointerId, centro(e)); mosso = false;
    if (punti.size === 1) tira = { px: punti.get(e.pointerId)[0], py: punti.get(e.pointerId)[1], x, y };
    if (punti.size === 2) {
      const [a, b] = [...punti.values()];
      pinza = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k, x, y, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2 };
      tira = null;
    }
    scena.classList.add('tira');
  });
  scena.addEventListener('pointermove', (e) => {
    if (!punti.has(e.pointerId)) return;
    punti.set(e.pointerId, centro(e));
    if (pinza && punti.size >= 2) {
      const [a, b] = [...punti.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
      const nk = Math.max(k0, Math.min(k0 * 6, pinza.k * d / pinza.d)), q = nk / pinza.k;
      k = nk; x = pinza.cx - (pinza.cx - pinza.x) * q + (cx - pinza.cx); y = pinza.cy - (pinza.cy - pinza.y) * q + (cy - pinza.cy);
      mosso = true; posa();
    } else if (tira) {
      const [px, py] = punti.get(e.pointerId);
      if (Math.abs(px - tira.px) + Math.abs(py - tira.py) > 4) mosso = true;
      x = tira.x + px - tira.px; y = tira.y + py - tira.py; posa();
    }
  });
  let ultimoTocco = 0;
  const lascia = (e) => {
    if (!punti.has(e.pointerId)) return;
    punti.delete(e.pointerId);
    if (punti.size < 2) pinza = null;
    if (punti.size === 1) { const [p] = [...punti.values()]; tira = { px: p[0], py: p[1], x, y }; }
    if (!punti.size) {
      tira = null; scena.classList.remove('tira');
      // tocco doppio sul telefono: ingrandisce lì, o torna alla tavola intera
      if (e.pointerType === 'touch' && !mosso) {
        const ora = performance.now();
        if (ora - ultimoTocco < 300) { const [cx, cy] = centro(e); if (k > k0 * 1.02) { k = k0; x = 0; y = 0; posa(true); } else zoom(2.5, cx, cy, true); ultimoTocco = 0; }
        else ultimoTocco = ora;
      }
    }
  };
  scena.addEventListener('pointerup', lascia);
  scena.addEventListener('pointercancel', lascia);
  addEventListener('resize', () => { if (box.open && !vista.hidden) { const f = k / k0; adatta(); k = k0 * f; posa(); } });

  /* --- apri e chiudi ---
     Aprendo si aggiunge un passo alla cronologia: il tasto indietro del telefono chiude la finestra invece di uscire dal sito.
     Chiudendo, la pagina resta esattamente dov'era. */
  const qui = () => !!history.state && history.state.lib === box.id;
  let fermo = 0;
  scegli(lavoro);
  if (qui()) history.replaceState(null, '');   // pagina ricaricata con la finestra aperta
  apri.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // il link del curriculum si può sempre aprire in un'altra scheda
    e.preventDefault();
    apri.classList.remove('preso'); void apri.offsetWidth; apri.classList.add('preso');
    vista.hidden = true;
    fermo = scrollY;
    if (lenis) lenis.stop();
    history.pushState({ lib: box.id }, '');
    box.showModal(); tic();
  });
  const chiudi = () => { box.close(); };
  box.querySelector('.l-chiudi').addEventListener('click', chiudi);
  box.addEventListener('close', () => {
    if (qui()) history.go(history.state.vista ? -2 : -1);   // chiusa con la X: toglie i passi aggiunti
    vista.hidden = true;
    apri.focus({ preventScroll: true });
    if (lenis) lenis.start();
    if (Math.abs(scrollY - fermo) > 1) { if (lenis) lenis.scrollTo(fermo, { immediate: true, force: true }); else scrollTo(0, fermo); }
  });
  addEventListener('popstate', () => { if (!box.open) return; if (qui()) chiudiVista(); else chiudi(); });
  box.addEventListener('cancel', (e) => { if (!vista.hidden) { e.preventDefault(); indietroVista(); } });   // Esc: dalla pagina grande torna all'elenco
  box.addEventListener('click', (e) => { if (e.target === box) chiudi(); });           // clic fuori dal pannello
  box.addEventListener('keydown', (e) => {
    if (vista.hidden) return;
    if (e.key === 'ArrowLeft') mostra(n - 1);
    if (e.key === 'ArrowRight') mostra(n + 1);
    if (e.key === '+' || e.key === '=') zoom(1.6, 0, 0, true);
    if (e.key === '-') zoom(1 / 1.6, 0, 0, true);
  });
}

(() => {
  const el = (id) => document.getElementById(id), tv = el('apri-tavole'), cv = el('apri-cv');
  if (tv && el('libreria') && el('libreria').showModal) {
    libreria({ box: el('libreria'), apri: tv, TAVOLE, file: (k, i, mini) => TAVOLE_DIR + k + '-' + (i + 1) + (mini ? '-mini' : '') + '.webp', uno: 'tavola', tanti: 'tavole' });
    tv.querySelector('.at-conta').textContent = 'Archivio, ' + Object.values(TAVOLE).reduce((t, g) => t + g.tavole.length, 0) + ' tavole';
  }
  if (cv && el('libreria-cv') && el('libreria-cv').showModal)
    libreria({ box: el('libreria-cv'), apri: cv, TAVOLE: CV, file: (k, i, mini) => 'img/curriculum/' + CV[k].tavole[i][3] + (mini ? '-mini' : '') + '.webp', uno: 'pagina', tanti: 'pagine' });
})();
