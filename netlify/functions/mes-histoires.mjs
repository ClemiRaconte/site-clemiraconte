// GET /.netlify/functions/mes-histoires
// Tout le monde peut entrer (choix de Clémi du 27/12/2026) : sans abonnement, les histoires offertes sont ouvertes
// et les autres apparaissent fermées, sans aucun contenu. Avec le jeton Supabase d'un abonné, la réponse donne
// sa formule et les histoires qu'il a le droit de lire. Les liens de fichiers valent 1 heure.
import { supabaseAdmin, json, adaptationsOuvertes } from './_commun.mjs';

const DUREE_LIEN = 60 * 60; // secondes
const ANNONCE = 30 * 24 * 60 * 60 * 1000; // un titre se dévoile un mois avant sa sortie

export default async (req) => {
  const jeton = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');

  let sb;
  try { sb = supabaseAdmin(); } catch { return json(503, { erreur: 'pas-branche' }); }

  let email = null;
  let periodes = [];
  if (jeton) {
    // Jeton périmé : on répond comme à un visiteur, la page propose de se reconnecter
    const { data: u } = await sb.auth.getUser(jeton);
    email = u?.user?.email?.toLowerCase() ?? null;
  }
  if (email) {
    const { data, error: ep } = await sb.from('periodes').select('formule, adaptations, debut, fin').ilike('email', email).order('debut');
    if (ep) return json(500, { erreur: 'base' });
    periodes = data;
  }

  const { data: histoires, error: eh } = await sb.from('histoires').select('*').order('date_sortie', { ascending: false });
  if (eh) return json(500, { erreur: 'base' });

  const signer = async (chemin) => {
    if (!chemin || chemin.startsWith('/') || chemin.startsWith('http')) return chemin; // fichier public (Ange)
    const { data } = await sb.storage.from('histoires').createSignedUrl(chemin, DUREE_LIEN);
    return data?.signedUrl ?? null;
  };

  const maintenant = new Date();
  const actives = periodes.filter((p) => !p.fin || new Date(p.fin) > maintenant);
  const bibliotheque = [];
  for (const h of histoires) {
    const ages = adaptationsOuvertes(h, periodes, maintenant);
    if (!ages.length) {
      const sortie = new Date(h.date_sortie);
      const etat = sortie <= maintenant ? { fermee: true } : sortie - maintenant < ANNONCE ? { a_venir: true } : null;
      if (etat && !actives.length) bibliotheque.push({ slug: h.slug, titre: h.titre, theme: h.theme, date_sortie: h.date_sortie, ...etat, adaptations: {} });
      continue;
    }
    const adaptations = {};
    for (const age of ages) {
      const c = h.contenu?.[age];
      if (!c) continue;
      adaptations[age] = {
        texte: c.texte ?? null,
        histoire: await signer(c.histoire),
        papote: await signer(c.papote),
        papote_texte: c.papote_texte ?? null,
        activites: await Promise.all((c.activites ?? []).map(async (a) => ({ ...a, pdf: await signer(a.pdf), apercu: await signer(a.apercu) }))),
        bonus: await Promise.all((c.bonus ?? []).map(async (a) => ({ ...a, pdf: await signer(a.pdf), apercu: await signer(a.apercu) }))),
      };
    }
    bibliotheque.push({ slug: h.slug, titre: h.titre, theme: h.theme, date_sortie: h.date_sortie, offerte: h.offerte, video: h.contenu?.video ?? null, audio: h.contenu?.audio ?? null, adaptations });
  }

  // Offre école : l'histoire et la fiche papote s'impriment aussi (promesse des pages pros)
  const imprimer = actives.some((p) => p.formule === 'ecole');
  return json(200, { email, abonne: actives.length > 0, imprimer, periodes, bibliotheque });
};
