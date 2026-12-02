/** Clé de la scène dessinée d'un thème (data/scenes-themes.json), d'après son nom. '' si le thème n'a pas de scène. */
export function cle(t: string): string {
  const m = t.toLowerCase();
  return m.includes('consentement') ? 'consentement' : m.includes('harcèlement') ? 'harcelement' : m.includes('apprendre') ? 'apprendre'
    : m.includes('séparation') ? 'separation' : m.includes('famille') ? 'familles' : m.includes('groupe') ? 'groupe' : m.includes('émotion') ? 'emotions'
    : m.includes('différence') ? 'difference' : m.includes('grandir') ? 'grandir' : m.includes('écran') ? 'ecrans' : m.includes('handicap') ? 'handicap' : m.includes('stéréotype') ? 'stereotypes' : '';
}
