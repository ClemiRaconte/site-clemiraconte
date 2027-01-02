/**
 * La Clémi, la boîte à histoires en bois : on glisse une capsule, elle apparaît au hublot et l'histoire se raconte.
 * Au bout de quelques secondes l'écran s'éteint presque : il n'y a plus qu'à écouter.
 */
export type Capsule = { slug: string; titre: string; audio: string; image?: string; couverture?: string };

/** Repères mesurés sur l'image de la boîte (577 × 436) : le hublot et la fente. */
const B = { l: 577, h: 436, cx: 435.96, cy: 229.32, rx: 82.08, ry: 87.48, fenteX: 370, fenteY: 66 };
const VEILLE = 6000;
const $ = (id: string) => document.getElementById(id)!;

let capsules: Capsule[] = [];
let jeton = 0, veille = 0;
let retour: HTMLElement | null = null;
const racine = () => $('clemi');
const lecteur = () => $('cl-audio') as HTMLAudioElement;
export const clemiOuverte = () => racine().classList.contains('ouvert');

export function chargerClemi(liste: Capsule[]) {
  capsules = liste;
  $('cl-capsules').replaceChildren(...liste.map((c) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cl-capsule'; b.dataset.slug = c.slug;
    b.append(rond(c), Object.assign(document.createElement('span'), { textContent: c.titre }));
    b.onclick = () => inserer(c);
    return b;
  }));
}
/** Une capsule en bois : son image dédiée, ou la capsule vierge avec la couverture au centre. */
function rond(c: Capsule) {
  const d = document.createElement('i'); d.className = 'cl-rond';
  d.innerHTML = `<img src="${c.image ?? racine().dataset.vierge}" alt="">`;
  if (!c.image && c.couverture) { const m = document.createElement('b'); m.style.backgroundImage = `url("${c.couverture}")`; d.append(m); }
  return d;
}

export function ouvrirClemi(slug?: string) {
  if (!clemiOuverte()) retour = document.activeElement as HTMLElement;
  racine().classList.add('ouvert');
  racine().setAttribute('aria-hidden', 'false'); racine().removeAttribute('inert');
  document.documentElement.classList.add('clemi-ouverte');
  $('cl-fermer').focus({ preventScroll: true });
  const c = capsules.find((x) => x.slug === slug);
  if (c) inserer(c); else dire();
}
export function fermerClemi() {
  if (!clemiOuverte()) return;
  arreter();
  racine().classList.remove('ouvert');
  racine().setAttribute('aria-hidden', 'true'); racine().setAttribute('inert', '');
  document.documentElement.classList.remove('clemi-ouverte');
  retour?.focus({ preventScroll: true });
}
const dire = (t = capsules.length ? 'Choisis une capsule et glisse-la dans la boîte' : 'Les premières capsules arrivent bientôt') => ($('cl-mot').textContent = t);

async function inserer(c: Capsule) {
  arreter();
  const moi = ++jeton, a = lecteur(), boite = $('cl-boite');
  // Le son part tout de suite, pendant le toucher : les téléphones refusent un son lancé ou rétabli après coup.
  // La capsule qui glisse n'est qu'une image, l'écoute n'en dépend pas.
  a.src = c.audio; a.muted = false;
  $('cl-lecteur').hidden = false;
  dire('L’histoire arrive…');
  lancer(c.titre);
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: c.titre, artist: 'Clémi Raconte', artwork: c.couverture ? [{ src: new URL(c.couverture, location.href).href }] : [] });
  const cap = $('cl-cap'); cap.replaceChildren(rond(c));
  const source = racine().querySelector<HTMLElement>(`.cl-capsule[data-slug="${CSS.escape(c.slug)}"] .cl-rond`);
  const f = boite.clientWidth / B.l, dia = Math.min(B.rx, B.ry) * 2 * f * 0.96;
  cap.style.width = cap.style.height = `${dia}px`;
  const fin = { x: B.cx * f - dia / 2, y: B.cy * f - dia / 2 };
  if (source && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const s = source.getBoundingClientRect(), g = boite.getBoundingClientRect();
    const de = { x: s.left - g.left + s.width / 2 - dia / 2, y: s.top - g.top + s.height / 2 - dia / 2 };
    const fente = { x: B.fenteX * f - dia / 2, y: B.fenteY * f - dia };
    // Devant la boîte jusqu'à la fente, puis derrière la façade
    cap.classList.add('devant'); cap.style.opacity = '1';
    await joue(cap, [`translate(${de.x}px,${de.y}px) scale(${s.width / dia})`, `translate(${fente.x}px,${fente.y}px) scale(0.5)`], 800);
    if (moi !== jeton) return;
    cap.classList.remove('devant');
    await joue(cap, [`translate(${fente.x}px,${fente.y}px) scale(0.5)`, `translate(${fente.x}px,${fente.y + dia}px) scale(0.5)`], 380);
    if (moi !== jeton) return;
    await joue(cap, [`translate(${fin.x}px,${fin.y - dia * 0.4}px)`, `translate(${fin.x}px,${fin.y}px)`], 420);
    if (moi !== jeton) return;
  }
  cap.style.opacity = '1'; cap.style.transform = `translate(${fin.x}px,${fin.y}px)`;
}
const joue = (e: HTMLElement, t: string[], duree: number) =>
  e.animate(t.map((transform) => ({ transform })), { duration: duree, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished
    .then((an) => { e.style.transform = t[t.length - 1]; an.cancel(); }).catch(() => {});

/** Lance la lecture ; si le téléphone refuse, le gros bouton reste là pour la lancer du doigt. */
function lancer(titre: string) {
  const moi = jeton;
  lecteur().play().then(() => { if (moi === jeton) dire(titre); }, (e) => {
    if (moi === jeton && e?.name !== 'AbortError') dire('Touche « Écouter » pour lancer l’histoire');
  });
}
function majBouton() { const p = lecteur().paused; $('cl-jouer').textContent = p ? 'Écouter' : 'Mettre en pause'; }

function arreter() {
  jeton++; clearTimeout(veille);
  const a = lecteur(); a.pause();
  $('cl-lecteur').hidden = true;
  $('cl-cap').style.opacity = '0'; $('cl-cap').getAnimations().forEach((x) => x.cancel());
  racine().classList.remove('joue', 'ecoute');
}
function programmerVeille() {
  clearTimeout(veille); racine().classList.remove('ecoute');
  if (!lecteur().paused) veille = window.setTimeout(() => racine().classList.add('ecoute'), VEILLE);
}

export function brancherClemi() {
  const a = lecteur(), r = racine();
  $('cl-fermer').onclick = fermerClemi;
  $('cl-stop').onclick = () => { arreter(); dire(); };
  $('cl-jouer').onclick = () => { if (a.paused) lancer(capsules.find((c) => a.src.endsWith(c.audio))?.titre ?? 'L’histoire est lancée'); else a.pause(); };
  a.onplay = majBouton;
  a.onplaying = () => { majBouton(); r.classList.add('joue'); programmerVeille(); };
  a.onpause = () => { majBouton(); r.classList.remove('joue'); programmerVeille(); };
  a.onended = () => { arreter(); dire('L’histoire est finie. Une autre capsule ?'); };
  a.onerror = () => { if (!clemiOuverte() || !a.getAttribute('src')) return; arreter(); dire('Cette capsule n’a pas pu se lancer. Réessaie dans un instant'); };
  // En écoute, le premier toucher rallume simplement la lumière
  r.addEventListener('click', (e) => { if (r.classList.contains('ecoute')) { e.preventDefault(); e.stopPropagation(); } if (r.classList.contains('joue')) programmerVeille(); }, true);
  document.addEventListener('keydown', (e) => {
    if (!clemiOuverte()) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); fermerClemi(); } else if (r.classList.contains('joue')) programmerVeille();
  });
}
