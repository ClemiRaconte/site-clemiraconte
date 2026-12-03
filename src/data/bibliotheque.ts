/**
 * Fond « bibliothèque illustrée » de l'étagère « Au programme de l'année » (accueil).
 * Tant que `actif` est faux, l'étagère s'affiche dans une bibliothèque dessinée en CSS.
 * Pour activer l'image : déposer les deux fichiers dans public/img/, passer `actif` à true
 * et reporter, pour chaque planche, la hauteur de son dessus (où les livres se posent)
 * et les bords gauche/droit de la zone vide, en % de l'image.
 */
export type Planche = { haut: number; gauche: number; droite: number };
export type Fond = { image: string; largeur: number; hauteur: number; hauteurLivre: number; rangs: number[]; planches: Planche[] };

export const fondBibliotheque: { actif: boolean; bureau: Fond; mobile: Fond } = {
  actif: false,
  bureau: {
    image: '/img/bibliotheque-bureau.webp', largeur: 2400, hauteur: 1350,
    hauteurLivre: 22, // hauteur d'un livre, en % de la hauteur de l'image
    rangs: [4, 4, 3],
    planches: [
      { haut: 31, gauche: 22, droite: 78 },
      { haut: 59, gauche: 22, droite: 78 },
      { haut: 87, gauche: 28, droite: 72 },
    ],
  },
  mobile: {
    image: '/img/bibliotheque-mobile.webp', largeur: 1080, hauteur: 1920,
    hauteurLivre: 10.5,
    rangs: [2, 2, 2, 2, 2, 1],
    planches: [
      { haut: 21, gauche: 24, droite: 76 },
      { haut: 34, gauche: 24, droite: 76 },
      { haut: 47, gauche: 24, droite: 76 },
      { haut: 60, gauche: 24, droite: 76 },
      { haut: 73, gauche: 24, droite: 76 },
      { haut: 86, gauche: 24, droite: 76 },
    ],
  },
};
