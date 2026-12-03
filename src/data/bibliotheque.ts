/**
 * Fond « bibliothèque illustrée » de l'étagère « Au programme de l'année » (accueil).
 * Tant que `actif` est faux, l'étagère s'affiche dans une bibliothèque dessinée en CSS.
 * Pour activer l'image : déposer les deux fichiers dans public/img/, passer `actif` à true
 * et reporter, pour chaque planche, la hauteur de son dessus (où les livres se posent)
 * et les bords gauche/droit de la zone vide, en % de l'image.
 */
export type Planche = { haut: number; gauche: number; droite: number };
export type Fond = { image: string; largeur: number; hauteur: number; hauteurLivre: number; rangs: number[]; planches: Planche[] };

export const fondBibliotheque: { actif: boolean; bureau: Fond; mobile?: Fond } = {
  actif: true,
  // Image AI Studio du 03/12 (dossier Drive « Bibliothèque »), planches mesurées sur l'image
  bureau: {
    image: '/img/bibliotheque-bureau.webp', largeur: 2400, hauteur: 1350,
    hauteurLivre: 18.5, // hauteur d'un livre, en % de la hauteur de l'image (environ 20 % de place sous chaque planche)
    rangs: [4, 4, 3],
    planches: [
      { haut: 40, gauche: 20, droite: 80 },
      { haut: 63.1, gauche: 20, droite: 80 },
      { haut: 88, gauche: 20, droite: 80 },
    ],
  },
  // Pas encore d'image téléphone : sur petit écran, la bibliothèque en bois dessinée en CSS prend le relais
};
