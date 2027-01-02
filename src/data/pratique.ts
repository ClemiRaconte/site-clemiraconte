/**
 * Ce qui rend une histoire pratique à l'écran : la fiche papote en texte (lisible sur téléphone) et,
 * pour chaque activité, la durée et le matériel écrits sur sa feuille. Ici, celles d'Ange, recopiées de ses PDF.
 * Pour les histoires suivantes, les mêmes champs viennent de la base (contenu) :
 * papote_texte par âge, et apercu, duree, materiel sur chaque activité.
 */
export type Papote = { titre: string; lignes?: string[]; groupes?: { titre: string; lignes: string[] }[]; phrase?: string; questions?: boolean }[];
type Info = { duree: string; materiel?: string };

export const PAPOTES: Record<string, Record<string, Papote>> = {
  'ange-le-loup': {
    '4-6': [
      { titre: 'Ce que l’histoire touche chez l’enfant', lignes: ['La peur de ne pas être aimé comme on est, et l’envie de se cacher.', 'La joie d’être enfin avec les autres, au milieu de la fête.', 'L’idée toute simple que ce qui nous rend différent peut devenir une force.'] },
      { titre: 'Et toi, qu’en penses-tu ?', questions: true, groupes: [
        { titre: 'Pendant l’histoire', lignes: ['Pourquoi Ange se cache, au début ?', 'Qu’est-ce que Posey propose à Ange ?'] },
        { titre: 'Après l’histoire', lignes: ['Comment Ange aide ses amis pendant la tempête ?', 'Et à la fin, quand tout le monde lui dit merci, il se sent comment ?', 'Toi, tu aurais fait quoi ? Rester dans ta cachette, ou aller à la fête ?', 'Ange a une grande voix. Et toi, c’est quoi ta force à toi ?', 'Il t’arrive d’avoir un peu peur d’aller jouer avec les autres ?'] },
      ] },
      { titre: 'À vivre ensemble', groupes: [{ titre: '« Le cri de la forêt »', lignes: ['Debout, mains sur le ventre, on inspire par le nez en comptant jusqu’à 4 : le ventre gonfle comme un ballon.', 'On souffle un long « AOUUU… » tout doux, comme le vent qui chante. Deux ou trois fois.', 'Pour finir, la forêt s’endort : on se tait et on écoute le silence.'] }] },
      { titre: 'Toutes les bonnes choses ont une fin', phrase: '« Tu as le droit d’être toi. »', lignes: ['La phrase de la fin de l’histoire. À redire simplement, dans les moments de doute : on n’a pas besoin de se cacher pour être aimé.'] },
      { titre: 'Quand s’en servir', lignes: ['Avant d’entrer dans un nouveau groupe.', 'Quand un enfant se sent à part.', 'Quand un enfant n’ose pas aller jouer.', 'Pour rassurer : « Comme Ange, tu as ta place. »'] },
    ],
    '7-9': [
      { titre: 'Ce que l’histoire touche chez l’enfant', lignes: ['La peur de déranger ou de faire peur en étant soi-même.', 'L’impression de devoir se faire tout petit pour être accepté.', 'Le besoin d’appartenir à un groupe sans devenir quelqu’un d’autre.', 'La difficulté à montrer ce qu’on sait faire.'] },
      { titre: 'Et toi, qu’en penses-tu ?', questions: true, groupes: [
        { titre: 'Pendant l’histoire', lignes: ['Pourquoi Ange préfère se cacher plutôt que de risquer de faire peur ?', 'Posey ne force pas Ange : « la porte est toujours ouverte ». Pourquoi ça compte ?', 'Caché derrière le chêne, Ange se sent presque heureux. Pourquoi « presque » ?'] },
        { titre: 'Après l’histoire', lignes: ['Qu’est-ce qui change entre Ange caché derrière le chêne et Ange qui hurle dans la tempête ?', 'Est-ce qu’Ange s’est rendu service en se cachant pendant tout ce temps ?', 'Toi, il t’arrive de cacher ce que tu sais bien faire, de peur que ça dérange ?', 'Qu’est-ce qui aurait manqué à la fête si Ange n’avait jamais hurlé ?'] },
      ] },
      { titre: 'À vivre ensemble', groupes: [{ titre: '« Le cri de la forêt »', lignes: ['Debout, mains sur le ventre, on inspire par le nez en comptant jusqu’à 4.', 'Chacune et chacun son tour souffle un long « AOUUU… » tout doux : pas pour faire peur, pour se faire entendre.', 'Puis tout le monde se tait : qu’entend-on dans le silence qui suit ?'] }] },
      { titre: 'Toutes les bonnes choses ont une fin', phrase: '« Tu n’as pas besoin d’être comme les autres pour avoir ta place. Tu as juste besoin d’être toi. »', lignes: ['La phrase de la fin de l’histoire. Une voix qui ose sortir peut devenir, pour quelqu’un d’autre, le signal qu’il attendait.'] },
      { titre: 'Quand s’en servir', lignes: ['Avant de parler devant les autres.', 'En arrivant dans un nouveau groupe.', 'Après une mise à l’écart.', 'Pour parler du courage d’être soi.'] },
    ],
  },
};

/** Par nom de fichier, sans .pdf */
export const ACTIVITES: Record<string, Info> = {
  'ange-4-6-01-peglandque': { duree: '15 min', materiel: 'des glands' },
  'ange-4-6-02-jeu-signature': { duree: '15 min', materiel: 'des coussins' },
  'ange-4-6-03-concert-de-la-foret': { duree: '15 min', materiel: 'une feuille de papier' },
  'ange-4-6-04-theatre-ombres': { duree: '20 min', materiel: 'lampe, drap, ciseaux, bâtonnets' },
  'ange-4-6-05-labyrinthe': { duree: '5 min', materiel: 'un crayon' },
  'ange-4-6-06-coloriage': { duree: '15 min', materiel: 'des feutres' },
  'ange-4-6-07-cherche-et-trouve': { duree: '10 min', materiel: 'un crayon' },
  'ange-4-6-08-mon-cri-a-moi': { duree: '15 min', materiel: 'rien du tout' },
  'ange-4-6-09-ma-force-cachee': { duree: '10 min', materiel: 'feutres, ciseaux' },
  'ange-4-6-10-diplome': { duree: '10 min', materiel: 'crayons, ciseaux, encre ou peinture' },
  'ange-4-6-11-cri-de-la-foret': { duree: '10 min' },
  'ange-4-6-12-tri-des-emotions': { duree: '15 min', materiel: 'ciseaux, colle' },
  'ange-4-6-bonus-1-mots-meles': { duree: '10 min', materiel: 'un crayon' },
  'ange-4-6-bonus-2-jeu-des-differences': { duree: '10 min', materiel: 'un crayon' },
  'ange-4-6-bonus-3-vignettes': { duree: '15 min', materiel: 'ciseaux, colle' },
  'ange-4-6-bonus-4-interview': { duree: '10 min', materiel: 'un micro pour de faux' },
  'ange-7-9-01-labyrinthe': { duree: '5 min', materiel: 'un crayon' },
  'ange-7-9-02-mots-meles': { duree: '10 min' },
  'ange-7-9-03-coloriage': { duree: '20 min', materiel: 'des feutres ou des crayons' },
  'ange-7-9-04-cherche-et-trouve': { duree: '15 min', materiel: 'un crayon' },
  'ange-7-9-05-peglandque': { duree: '20 min', materiel: 'des glands' },
  'ange-7-9-06-jeu-signature': { duree: '20 min', materiel: 'des coussins' },
  'ange-7-9-07-concert-de-la-foret': { duree: '15 min', materiel: 'une feuille de papier' },
  'ange-7-9-08-ma-force-cachee': { duree: '10 min', materiel: 'feutres, ciseaux' },
  'ange-7-9-09-theatre-ombres': { duree: '25 min', materiel: 'lampe, drap, ciseaux, bâtonnets' },
  'ange-7-9-10-interview': { duree: '15 min', materiel: 'un micro pour de faux' },
  'ange-7-9-11-barometre': { duree: '15 min', materiel: 'ciseaux, colle' },
  'ange-7-9-12-diplome': { duree: '10 min', materiel: 'crayons, ciseaux, encre ou peinture' },
  'ange-7-9-bonus-1-jeu-des-differences': { duree: '15 min', materiel: 'un crayon' },
  'ange-7-9-bonus-2-vignettes': { duree: '15 min', materiel: 'ciseaux, colle' },
  'ange-7-9-bonus-3-cri-de-la-foret': { duree: '10 min', materiel: 'rien du tout' },
};
