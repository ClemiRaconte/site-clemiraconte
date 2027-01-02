// Outils partagés par les fonctions de l'espace abonné. Aucune clé ici : tout vient
// des variables d'environnement Netlify (Site configuration > Environment variables).
import { createClient } from '@supabase/supabase-js';

export function supabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !cle) throw new Error('SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquante dans Netlify');
  return createClient(url, cle, { auth: { persistSession: false } });
}

export const json = (statut, corps) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const SEMAINE = 7 * 24 * 60 * 60 * 1000;
/** Les histoires de départ, sorties le jour du lancement (heure de Paris) : le cadeau de bienvenue de chaque abonné. */
const DEPART = { du: new Date('2027-01-30T00:00:00+01:00'), au: new Date('2027-01-31T00:00:00+01:00') };

/** Règle d'accès (06/11/2026, bienvenue ajoutée le 27/12/2026). Une histoire est ouverte si :
 *  - elle est offerte (Ange) : ouverte à tout le monde, même sans compte ;
 *  - ou elle est sortie pendant une période où l'abonnement était actif ;
 *  - ou elle est sortie dans les 7 jours avant l'abonnement (l'histoire de la semaine) ;
 *  - ou elle fait partie des histoires de départ.
 *  Pas d'autre rétroactivité. Ce qui a été ouvert le reste après l'arrêt. */
export function adaptationsOuvertes(histoire, periodes, maintenant = new Date()) {
  const sortie = new Date(histoire.date_sortie);
  if (sortie > maintenant) return [];
  if (histoire.offerte) return ['4-6', '7-9'];
  const ages = new Set();
  for (const p of periodes) {
    const debut = new Date(p.debut);
    const fin = p.fin ? new Date(p.fin) : null;
    const pendant = sortie >= new Date(debut.getTime() - SEMAINE) && (!fin || sortie <= fin);
    const depart = sortie >= DEPART.du && sortie < DEPART.au && debut <= maintenant;
    if (pendant || depart) p.adaptations.forEach((a) => ages.add(a));
  }
  return [...ages];
}
