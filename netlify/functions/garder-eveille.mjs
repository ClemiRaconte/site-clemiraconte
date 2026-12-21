// Garde le projet Supabase gratuit éveillé (pause après 7 jours sans activité suffisante).
// Deux déclencheurs indépendants :
//  1. Netlify la lance toute seule deux fois par jour (planification ci-dessous) ;
//  2. GitHub l'appelle par reveil-supabase (.github/workflows/garder-supabase-eveille.yml).
// Petites lectures seulement : rien de secret n'est renvoyé.
import { supabaseAdmin } from './_commun.mjs';

export default async () => {
  const db = supabaseAdmin();
  const lecture = await db.from('histoires').select('slug').limit(1);
  const comptes = await db.auth.admin.listUsers({ page: 1, perPage: 1 });
  const erreur = lecture.error?.message || comptes.error?.message;
  console.log(erreur ? `Supabase : ${erreur}` : 'Supabase réveillé');
  return new Response(erreur ? 'erreur' : 'ok', { status: erreur ? 500 : 200, headers: { 'cache-control': 'no-store' } });
};

export const config = { schedule: '0 5,17 * * *' };
