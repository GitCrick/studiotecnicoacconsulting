/* AC Consulting */

/* ===== Dati da cambiare ===== */
const CONFIG = {
  studio: {
    name: 'AC Consulting, Ing. Antonello Casaretti',
    address: 'Via Salvator Rosa 10, 82100 Benevento',
    // Centro della via (il civico 10 non è nella mappa libera).
    // Per il punto preciso: Google Maps, tasto destro sul portone, copia i numeri.
    lat: 41.1272826,
    lng: 14.7903715,
  },
  // Chiave gratis di OpenRouteService. Vuota = server di prova OSRM (solo per le anteprime).
  orsKey: '',
  // Stile della mappa: 'colori', 'chiara', 'topo', 'grigia'
  mapStyle: 'colori',
  // Tasti per provare gli stili: true solo in anteprima, false nel sito finito
  showStylePicker: false,
  phone: '+390000000000',
  whatsapp: '390000000000',
  email: 'studio@esempio.it',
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
  const fine = () => { if (chiuso) return; chiuso = true; root.classList.remove('intro-on'); box.remove(); if (lenis) lenis.start(); };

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
  document.querySelectorAll('.nav nav a, .tasto, .btn-vetro').forEach((a) => a.addEventListener('click', () => strati(a)));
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
  'lavoro-1': { titolo: 'Nome del lavoro 1', descrizione: 'Cantiere in cemento armato', foto: [[1600, 1200], [1600, 1067], [1600, 1067], [1600, 1067], [800, 1200]] },
  'lavoro-2': { titolo: 'Nome del lavoro 2', descrizione: 'Facciata con ponteggi', foto: [[1600, 1067], [1600, 1075], [800, 1200], [1600, 1200], [800, 1200]] },
  'lavoro-3': { titolo: 'Nome del lavoro 3', descrizione: 'Ponte ad arco', foto: [[1200, 1200], [1600, 1065], [800, 1200], [1600, 1067], [1600, 1067]] },
  'lavoro-4': { titolo: 'Nome del lavoro 4', descrizione: 'Casa in ristrutturazione', foto: [[1600, 1200], [1600, 1067], [778, 1200], [800, 1200], [1600, 1067]] },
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
    if (i !== at && i >= 0 && i < total) mark(i);
  }, { passive: true });

  function open(key, from) {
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
    show(0, true);
    mark(0);
    // Il tasto "indietro" del telefono chiude la galleria invece di uscire dal sito
    history.pushState({ galleria: true }, '');
    // Si apre partendo dalla foto cliccata
    if (!reduce && from) {
      const r = from.getBoundingClientRect();
      const inset = [r.top, innerWidth - r.right, innerHeight - r.bottom, r.left].map((v) => Math.max(0, v) + 'px').join(' ');
      box.animate([{ clipPath: 'inset(' + inset + ' round 6px)' }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 480, easing: 'cubic-bezier(.22, 1, .36, 1)' });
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
    box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out' }).onfinish = end;
  }
  const back = () => { if (history.state && history.state.galleria) history.back(); else shut(); };

  addEventListener('popstate', shut);
  box.addEventListener('cancel', (e) => { e.preventDefault(); back(); });
  box.querySelector('.g-close').addEventListener('click', back);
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

  document.querySelectorAll('[data-galleria]').forEach((b) => {
    const n = GALLERIES[b.dataset.galleria].foto.length;
    b.querySelectorAll('[data-conta]').forEach((s) => { s.textContent = n + ' foto'; });
    b.addEventListener('click', () => open(b.dataset.galleria, b));
  });
})();

/* ===== Contatti: telefono, WhatsApp, email ===== */
(function () {
  const telefono = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const OGGETTO = 'Richiesta per un lavoro', TESTO = 'Buongiorno, vorrei parlarle di un lavoro. Si trova a ';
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
  pannello.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = pannello.getBoundingClientRect(); pannello.style.setProperty('--x', e.clientX - r.left + 'px'); pannello.style.setProperty('--y', e.clientY - r.top + 'px'); });
  // senza cursore: le righe si accendono una dopo l'altra quando arrivano sullo schermo, e di nuovo al tocco
  if (telefono && !reduce) {
    const righe = [...pannello.querySelectorAll('.tasto')], spegni = new WeakMap();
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
  setStyle(CONFIG.mapStyle);
  // Il riquadro grigio sparisce piano quando la mappa è pronta
  tiles.once('load', () => $('map-gate').classList.add('off'));
  buildStylePicker();
  armWheel();
  if ('ResizeObserver' in window) new ResizeObserver(() => map.invalidateSize()).observe($('map'));

  const studioIcon = L.divIcon({ className: '', html: '<div class="pin-studio"></div>', iconSize: [22, 22], iconAnchor: [11, 11] });
  L.marker([S.lat, S.lng], { icon: studioIcon, title: S.name, keyboard: false })
    .addTo(map)
    .bindPopup('<strong>' + S.name + '</strong><br>' + S.address);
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
  const pronta = () => ('requestIdleCallback' in window ? requestIdleCallback(initMap, { timeout: 1500 }) : setTimeout(initMap, 300));
  if (document.readyState === 'complete') pronta(); else addEventListener('load', pronta, { once: true });
})();

/* Cerca l'indirizzo (Nominatim di OpenStreetMap) */
async function geocode(text) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=it&accept-language=it&q=' + encodeURIComponent(text);
  const r = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('geocode');
  const list = await r.json();
  if (!list.length) return null;
  // "Avellino" è sia città sia provincia: si sceglie la città, non il centro della provincia
  const wide = ['county', 'province', 'state', 'region', 'state_district', 'country'];
  const best = list.find((p) => !wide.includes(p.addresstype)) || list[0];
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

  map.fitBounds(line.getBounds(), { paddingTopLeft: [48, 48], paddingBottomRight: [48, 130] });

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
      say(err.code === 1 ? 'Posizione non permessa. Scrivi l\'indirizzo.' : 'Posizione non trovata. Scrivi l\'indirizzo.', true);
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
});
