/**
 * Le livre plein écran de l'espace abonné : double page sur ordinateur, une page sur téléphone,
 * les pages se tournent au doigt, à la souris ou au clavier.
 * Il ouvre un texte (paginé à la taille choisie) ou un PDF (ses pages, dessinées par pdf.js).
 */
export type Ouvrage = {
  titre: string;
  version?: string;
  couverture?: string;
  paragraphes?: string[];
  /** Une fiche mise en pages : titres, sous-titres, puces */
  blocs?: Bloc[];
  /** Retient la page où la lecture s'arrête, sous ce nom */
  cle?: string;
  /** Boutons de la dernière page : la suite de l'histoire */
  suites?: { texte: string; aller: () => void }[];
  /** Dernières lignes de l'histoire, après le texte */
  chute?: string[];
  pdf?: string | null;
  /** Lien d'impression, seulement si la personne a le droit d'imprimer ce document */
  imprimer?: string | null;
};
/** classe, texte, et « saut » pour commencer une nouvelle page */
export type Bloc = { c: string; t: string; saut?: boolean };
type Page = { genre: string; html?: string; num?: number };
type Feuille = { f: HTMLElement; dir: number; a0: number; a1: number; dessous: HTMLElement; t: number };

const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const $ = (id: string) => document.getElementById(id)!;
const echappe = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let ouvrage: Ouvrage | null = null;
let pages: Page[] = [];
let images: string[] | null = null;
let i = 0, duo = false, corps = 20, zoom = 1, pw = 0, ph = 0, tourne = false;
let feuille: Feuille | null = null;
let ouverture = 0;
let retour: HTMLElement | null = null;

// La page où l'on s'est arrêté et la taille des lettres, retenues sur l'appareil
const lireMemoire = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem('clemi-pages') || '{}'); } catch { return {}; } };
function retenir(part: number | null) {
  if (!ouvrage?.cle) return;
  const m = lireMemoire();
  if (part) m[ouvrage.cle] = part; else delete m[ouvrage.cle];
  try { localStorage.setItem('clemi-pages', JSON.stringify(m)); } catch {}
}
try { corps = Math.max(16, Math.min(30, Number(localStorage.getItem('clemi-lettres')) || 20)); } catch {}
let reprise = 0;
const enTexte = () => Boolean(ouvrage?.paragraphes || ouvrage?.blocs);

const racine = () => $('livre');
export const livreOuvert = () => racine().classList.contains('ouvert');

export function ouvrirLivre(o: Ouvrage) {
  ouvrage = o; pages = []; i = 0; zoom = 1; liberer();
  reprise = o.cle ? lireMemoire()[o.cle] ?? 0 : 0;
  const jeton = ++ouverture;
  if (!livreOuvert()) retour = document.activeElement as HTMLElement;
  racine().classList.add('ouvert');
  racine().setAttribute('aria-hidden', 'false'); racine().removeAttribute('inert');
  document.documentElement.classList.add('livre-ouvert');
  racine().setAttribute('aria-label', o.titre);
  $('lv-titre').textContent = o.titre;
  const lien = $('lv-imprimer') as HTMLAnchorElement;
  lien.hidden = !o.imprimer;
  if (o.imprimer) lien.href = o.imprimer;
  ($('lv-fermer') as HTMLButtonElement).focus({ preventScroll: true });
  $('lv-reprise').hidden = true;
  if (enTexte()) { document.fonts.ready.then(() => { if (jeton === ouverture) paginer(); }); return; }
  mesurer(); message('Le livre s’ouvre…');
  if (!o.pdf) { message('Ce document arrive bientôt'); return; }
  dessinerPdf(o.pdf).then(
    (im) => { if (jeton === ouverture) { images = im; paginer(); } else im.forEach((u) => URL.revokeObjectURL(u)); },
    () => { if (jeton === ouverture) message('Ce document n’a pas pu s’ouvrir. Réessaie dans un instant'); },
  );
}

export function fermerLivre() {
  if (!livreOuvert()) return;
  ouverture++; tourne = false; feuille = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  racine().classList.remove('ouvert', 'zoom');
  racine().setAttribute('aria-hidden', 'true'); racine().setAttribute('inert', '');
  document.documentElement.classList.remove('livre-ouvert');
  liberer();
  retour?.focus({ preventScroll: true });
}

function liberer() { images?.forEach((u) => URL.revokeObjectURL(u)); images = null; }

// ---------- PDF ----------
let chargement: Promise<any> | null = null;
function pdfjs(): Promise<any> {
  const w = window as any;
  if (w.pdfjsLib) return Promise.resolve(w.pdfjsLib);
  return (chargement ??= new Promise((ok, non) => {
    const s = document.createElement('script');
    s.src = `${PDFJS}pdf.min.js`;
    s.onload = () => { w.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS}pdf.worker.min.js`; ok(w.pdfjsLib); };
    s.onerror = () => { chargement = null; s.remove(); non(new Error('pdf.js')); };
    document.head.appendChild(s);
  }));
}
async function dessinerPdf(url: string) {
  const lib = await pdfjs();
  const doc = await lib.getDocument({ url }).promise;
  const sortie: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const p = await doc.getPage(n);
    const v = p.getViewport({ scale: 1600 / Math.max(p.getViewport({ scale: 1 }).width, p.getViewport({ scale: 1 }).height) });
    const c = document.createElement('canvas');
    c.width = v.width; c.height = v.height;
    await p.render({ canvasContext: c.getContext('2d')!, viewport: v }).promise;
    const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
    if (b) sortie.push(URL.createObjectURL(b));
  }
  doc.destroy();
  return sortie;
}

// ---------- Mise en pages ----------
function mesurer() {
  const L = innerWidth, H = innerHeight - 106 - 24;
  duo = L > H * 1.2 && L >= 700 && images?.length !== 1 && !(ouvrage && !enTexte() && !images);
  if (duo) { ph = Math.min(H, 900); pw = Math.min(ph * 0.72, (L - 48) / 2); ph = Math.min(ph, pw / 0.62); }
  else { pw = Math.min(L - 28, 560); ph = Math.min(H, pw * 1.75); }
  pw = Math.floor(pw); ph = Math.floor(ph);
  const r = racine();
  r.style.setProperty('--pw', `${pw}px`); r.style.setProperty('--ph', `${ph}px`);
  r.style.setProperty('--n', duo ? '2' : '1'); r.style.setProperty('--corps', `${corps}px`);
  r.classList.toggle('solo', !duo);
}
function message(t: string) { pages = duo ? [{ genre: 'garde' }, { genre: 'mot', html: t }] : [{ genre: 'mot', html: t }]; i = 0; afficher(); }

function paginer() {
  if (!ouvrage) return;
  // On garde l'endroit de lecture quand la taille du texte ou de l'écran change
  const debut = !pages.length && reprise > 0, part = debut ? reprise : pages.length > 1 ? i / pages.length : 0;
  mesurer();
  let p: Page[] = [];
  if (enTexte()) {
    p.push({ genre: 'couv', html: `${ouvrage.couverture ? `<img src="${echappe(ouvrage.couverture)}" alt="">` : ''}<h2>${echappe(ouvrage.titre)}</h2>${ouvrage.version ? `<p class="lv-version">Version ${echappe(ouvrage.version)} ans</p>` : ''}<p class="lv-marque">Clémi Raconte</p>` });
    p = p.concat(couper(ouvrage.blocs ?? ouvrage.paragraphes!.map((t) => ({ c: t === '•••' ? 'lv-sep' : '', t }))));
    if (ouvrage.paragraphes || ouvrage.suites?.length) p.push({ genre: 'fin', html: `${(ouvrage.chute ?? []).map((c) => `<p>${echappe(c)}</p>`).join('')}${ouvrage.paragraphes ? '<b>Fin</b>' : ''}${ouvrage.suites?.length ? `<div class="lv-suites">${ouvrage.suites.map((x, k) => `<button type="button" data-suite="${k}">${echappe(x.texte)}</button>`).join('')}</div>` : ''}` });
  } else p = (images ?? []).map((u, n) => ({ genre: 'image', html: `<img src="${u}" alt="Page ${n + 1}">` }));
  let n = 0;
  p.forEach((x) => { if (x.num) x.num = ++n; });
  // Un texte commence par sa couverture, à droite ; un document imprimé montre ses deux pages côte à côte
  if (duo) { if (enTexte()) p.unshift({ genre: 'garde' }); if (p.length % 2) p.push({ genre: 'garde' }); }
  pages = p;
  i = Math.min(pages.length - 1, Math.round(part * pages.length));
  if (duo) i -= i % 2;
  $('lv-reprise').hidden = !(debut && i > 0);
  afficher();
}

/** Coupe le texte en pages de la taille du livre, mot à mot si un paragraphe déborde. */
function couper(blocs: Bloc[]): Page[] {
  const m = $('lv-mesure'); m.innerHTML = '<div class="lv-page"></div>';
  const b = m.firstElementChild as HTMLElement, sortie: Page[] = [];
  const tient = () => b.scrollHeight <= b.clientHeight + 1;
  const pousser = () => {
    // Un titre ne reste jamais seul en bas de page : il suit son texte
    const seuls: Element[] = [];
    while (b.childElementCount > 1 && /\blv-(h|sh)\b/.test(b.lastElementChild!.className)) { seuls.unshift(b.lastElementChild!); b.lastElementChild!.remove(); }
    if (b.childNodes.length) { sortie.push({ genre: 'texte', num: 1, html: b.innerHTML }); b.innerHTML = ''; }
    b.append(...seuls);
  };
  // La marge du bas compte : on mesure sur la zone de texte seule
  blocs.forEach(({ c, t, saut }) => {
    if (saut) pousser();
    // Un point d'interrogation ne part jamais seul à la ligne ; une puce ne se coupe pas entre deux pages
    let reste: string | null = t.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), debut = true;
    const entier = /\blv-(li|q|h|sh|phrase)\b/.test(c);
    while (reste !== null) {
      const e = document.createElement('p');
      e.className = `${c}${debut ? '' : ' lv-suite'}`.trim();
      e.textContent = reste; b.appendChild(e);
      if (tient()) { reste = null; break; }
      const mots: string[] = reste.split(' ');
      let bas = 0, haut = mots.length - 1;
      while (bas < haut) { const k = (bas + haut + 1) >> 1; e.textContent = mots.slice(0, k).join(' '); if (tient()) bas = k; else haut = k - 1; }
      if (bas === 0 || (entier && b.childNodes.length > 1)) {
        if (b.childNodes.length === 1) { e.textContent = reste; reste = null; } else b.removeChild(e);
      } else { e.textContent = mots.slice(0, bas).join(' '); e.classList.add('lv-coupe'); reste = mots.slice(bas).join(' '); debut = false; }
      pousser();
    }
  });
  pousser(); m.innerHTML = '';
  return sortie;
}

function pageEl(p: Page | undefined) {
  const x = p ?? { genre: 'garde' }, d = document.createElement('div');
  d.className = `lv-page lv-${x.genre}`;
  d.innerHTML = (x.html ?? '') + (x.num ? `<span class="lv-num">${x.num}</span>` : '');
  return d;
}
function cote(c: 'g' | 'd', p: Page | undefined) {
  const d = document.createElement('div'); d.className = `lv-cote ${c}`;
  d.appendChild(pageEl(p));
  return d;
}
const pas = () => (duo ? 2 : 1);
function afficher() {
  const l = $('lv-livre'); feuille = null;
  l.replaceChildren(...(duo ? [cote('g', pages[i]), cote('d', pages[i + 1])] : [cote('d', pages[i])]));
  const total = Math.ceil(pages.length / pas());
  $('lv-place').textContent = `${Math.floor(i / pas()) + 1} / ${total}`;
  $('lv-fil').style.width = `${total > 1 ? (Math.floor(i / pas()) / (total - 1)) * 100 : 100}%`;
  if (pages.length > 2) retenir(i > 0 && i + pas() < pages.length ? i / pages.length : null);
  ($('lv-avant') as HTMLButtonElement).disabled = i <= 0;
  ($('lv-apres') as HTMLButtonElement).disabled = i + pas() >= pages.length;
  racine().classList.toggle('zoom', zoom > 1);
  racine().style.setProperty('--zoom', String(zoom));
}

// ---------- Tourner ----------
function preparer(dir: number): Feuille | null {
  const l = $('lv-livre'), f = document.createElement('div'); f.className = 'lv-feuille';
  const face = (p: Page | undefined, c: string) => { const w = document.createElement('div'); w.className = c; const o = document.createElement('div'); o.className = 'lv-ombre'; w.append(pageEl(p), o); return w; };
  const remplace = (c: string, p: Page | undefined) => { const s = l.querySelector<HTMLElement>(`.lv-cote.${c}`)!; s.replaceChild(pageEl(p), s.firstChild!); return s; };
  let a0 = 0, a1 = -180, dessous: HTMLElement;
  if (dir > 0 ? i + pas() >= pages.length : i < pas()) return null;
  f.style.left = '0px'; f.style.transformOrigin = '0 50%';
  if (duo && dir > 0) {
    dessous = remplace('d', pages[i + 3]);
    f.style.left = `${pw}px`; f.append(face(pages[i + 1], 'lv-cote-d'), face(pages[i + 2], 'lv-dos lv-cote-g'));
  } else if (duo) {
    dessous = remplace('g', pages[i - 2]);
    f.style.transformOrigin = '100% 50%'; f.append(face(pages[i], 'lv-cote-g'), face(pages[i - 1], 'lv-dos lv-cote-d')); a1 = 180;
  } else if (dir > 0) {
    dessous = remplace('d', pages[i + 1]);
    f.append(face(pages[i], 'lv-cote-d'), face({ genre: 'blanc' }, 'lv-dos'));
  } else {
    dessous = l.querySelector<HTMLElement>('.lv-cote.d')!;
    f.append(face(pages[i - 1], 'lv-cote-d'), face({ genre: 'blanc' }, 'lv-dos')); a0 = -180; a1 = 0;
  }
  l.appendChild(f);
  feuille = { f, dir, a0, a1, dessous, t: 0 }; poser(feuille, 0);
  return feuille;
}
function poser(x: Feuille, t: number) {
  x.t = t;
  const a = x.a0 + (x.a1 - x.a0) * t;
  x.f.style.transform = `rotateY(${a}deg)`;
  const s = Math.sin((Math.abs(a) / 180) * Math.PI);
  x.f.querySelectorAll<HTMLElement>('.lv-ombre').forEach((o) => (o.style.opacity = String(s * 0.9)));
  if (!duo) x.f.style.opacity = String(Math.abs(a) > 95 ? Math.max(0, 1 - (Math.abs(a) - 95) / 60) : 1);
}
function finir(x: Feuille, but: 0 | 1) {
  tourne = true;
  const jeton = ouverture, t0 = x.t, duree = Math.max(160, 520 * Math.abs(but - t0)), depart = performance.now();
  const image = (now: number) => {
    if (jeton !== ouverture) return;
    let k = Math.min(1, Math.max(0, (now - depart) / duree)); k = 1 - Math.pow(1 - k, 3);
    poser(x, t0 + (but - t0) * k);
    if (k < 1) { requestAnimationFrame(image); return; }
    if (but === 1) { i += x.dir * pas(); $('lv-reprise').hidden = true; }
    tourne = false; afficher();
  };
  requestAnimationFrame(image);
}
function tourner(dir: number) {
  if (tourne || feuille) return;
  if (dir > 0 ? i + pas() >= pages.length : i < pas()) return;
  if (calme() || zoom > 1) { i += dir * pas(); $('lv-reprise').hidden = true; $('lv-scene').scrollTo(0, 0); afficher(); return; }
  const x = preparer(dir);
  if (x) finir(x, 1);
}
/** A- et A+ : la taille des lettres pour un texte, un agrandissement pour une page imprimée. */
function taille(d: number) {
  if (tourne) return;
  if (enTexte()) { corps = Math.max(16, Math.min(30, corps + d * 2)); try { localStorage.setItem('clemi-lettres', String(corps)); } catch {} paginer(); }
  else { zoom = Math.max(1, Math.min(3, zoom + d * 0.5)); afficher(); }
}

export function brancherLivre() {
  $('lv-fermer').onclick = fermerLivre;
  $('lv-avant').onclick = () => tourner(-1);
  $('lv-apres').onclick = () => tourner(1);
  $('lv-moins').onclick = () => taille(-1);
  $('lv-plus').onclick = () => taille(1);
  $('lv-reprise').onclick = () => { i = 0; $('lv-reprise').hidden = true; afficher(); };
  const plein = $('lv-plein') as HTMLButtonElement;
  plein.hidden = !document.fullscreenEnabled;
  plein.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : racine().requestFullscreen()).catch(() => {});

  const sc = $('lv-scene');
  let x0: number | null = null, t0 = 0, x: Feuille | null = null;
  sc.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('[data-suite]')) return;
    if (tourne || zoom > 1 || !e.isPrimary || e.button) return;
    x0 = e.clientX; t0 = performance.now(); x = null; sc.setPointerCapture(e.pointerId);
  });
  sc.addEventListener('pointermove', (e) => {
    if (x0 === null || tourne || calme()) return;
    const dx = e.clientX - x0;
    if (!x && Math.abs(dx) > 10) { x = preparer(dx < 0 ? 1 : -1); if (!x) { x0 = null; return; } }
    if (x) poser(x, Math.min(1, Math.max(0, (-dx * x.dir) / (duo ? pw * 1.6 : pw))));
  });
  sc.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0, vite = Math.abs(dx) / (performance.now() - t0) > 0.5;
    x0 = null;
    if (x) { finir(x, x.t > 0.33 || (vite && x.t > 0.03) ? 1 : 0); x = null; return; }
    if (Math.abs(dx) > 40) { tourner(dx < 0 ? 1 : -1); return; }
    const r = $('lv-livre').getBoundingClientRect();
    tourner(e.clientX > r.left + r.width / 2 ? 1 : -1);
  });
  sc.addEventListener('pointercancel', () => { if (x) { finir(x, 0); x = null; } x0 = null; });
  sc.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-suite]'), s = b && ouvrage?.suites?.[Number(b.dataset.suite)];
    if (s) { fermerLivre(); s.aller(); }
  });
  sc.addEventListener('contextmenu', (e) => { if (!ouvrage?.imprimer) e.preventDefault(); });
  document.addEventListener('keydown', (e) => {
    if (!livreOuvert()) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') tourner(1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') tourner(-1);
    else if (e.key === 'Escape') { e.stopImmediatePropagation(); fermerLivre(); }
  });
  let attente = 0;
  addEventListener('resize', () => {
    clearTimeout(attente);
    attente = window.setTimeout(() => { if (livreOuvert() && (enTexte() || images)) { tourne = false; paginer(); } }, 150);
  });
}
