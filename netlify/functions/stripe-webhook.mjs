// POST /.netlify/functions/stripe-webhook
// Stripe prévient ici à chaque paiement ou résiliation. La fonction ouvre ou ferme l'accès dans Supabase.
// Le site ne fait AUCUNE facture : c'est Stripe qui les envoie.
//
// Réglages Stripe attendus (voir docs/espace-abonne.md) :
// - chaque prix a une « clé de recherche » (lookup key) égale à l'identifiant de la formule
//   dans src/data/formules.ts, par exemple famille-2-adaptations ;
import Stripe from 'stripe';
import { supabaseAdmin, json } from './_commun.mjs';

const UN_AN = 365 * 24 * 60 * 60 * 1000;

export default async (req) => {
  if (req.method !== 'POST') return json(405, { erreur: 'methode' });
  const cle = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!cle || !secret) return json(503, { erreur: 'pas-branche' });

  const stripe = new Stripe(cle);
  const brut = await req.text();
  let ev;
  try {
    ev = await stripe.webhooks.constructEventAsync(brut, req.headers.get('stripe-signature'), secret);
  } catch {
    return json(400, { erreur: 'signature' });
  }

  const sb = supabaseAdmin();

  if (ev.type === 'checkout.session.completed') {
    const s = await stripe.checkout.sessions.retrieve(ev.data.object.id, { expand: ['line_items.data.price'] });
    if (s.payment_status !== 'paid' && s.payment_status !== 'no_payment_required') return json(200, { ok: 'en-attente' });
    const email = (s.customer_details?.email || '').toLowerCase();
    const formule = s.line_items?.data?.[0]?.price?.lookup_key;
    if (!email || !formule) return json(200, { ok: 'ignore', raison: 'email ou formule manquant' });

    const adaptations = ['4-6', '7-9']; // un seul pack 4-6 + 7-9 depuis le 18/11
    const debut = new Date();
    // Mois et année familles = abonnements Stripe renouvelés (décision du 24/11) : la période reste
    // ouverte tant que l'abonnement vit, et se ferme sur customer.subscription.deleted.
    // Paiement unique (cas éventuel) : un an.
    const abonnement = s.mode === 'subscription';
    const { data: inseres, error } = await sb.from('periodes').upsert({
      email, formule, adaptations,
      debut: debut.toISOString(),
      fin: abonnement ? null : new Date(debut.getTime() + UN_AN).toISOString(),
      stripe_session: s.id,
      stripe_abonnement: abonnement ? s.subscription : null,
    }, { onConflict: 'stripe_session', ignoreDuplicates: true }).select('id');
    if (error) return json(500, { erreur: 'base' }); // Stripe réessaiera

    // Nouvel abonné : on lui envoie tout de suite son lien de connexion (email Supabase via Brevo).
    // Seulement à la première réception (Stripe peut renvoyer le même événement) ; un échec d'envoi
    // ne bloque pas l'accès : l'abonné peut toujours demander un lien sur /connexion.
    let lien = 'non';
    if (inseres?.length) {
      const site = process.env.URL || 'https://clemiraconte.fr';
      const { error: e } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${site}/mon-espace.html` } });
      lien = e ? 'echec' : 'envoye';
    }
    return json(200, { ok: 'ouvert', lien });
  }

  if (ev.type === 'customer.subscription.deleted') {
    const sub = ev.data.object;
    const fin = new Date((sub.ended_at || sub.canceled_at || Date.now() / 1000) * 1000).toISOString();
    const { error } = await sb.from('periodes').update({ fin }).eq('stripe_abonnement', sub.id).is('fin', null);
    if (error) return json(500, { erreur: 'base' });
    return json(200, { ok: 'ferme' });
  }

  return json(200, { ok: 'ignore' });
};
