// Même petite lecture que garder-eveille, mais appelable par une adresse :
// GitHub l'appelle deux fois par jour (.github/workflows/garder-supabase-eveille.yml).
// Les tâches planifiées Netlify ne peuvent pas être appelées de l'extérieur, d'où ce double.
export { default } from './garder-eveille.mjs';
