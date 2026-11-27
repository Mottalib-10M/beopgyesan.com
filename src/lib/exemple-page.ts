/** Exemple chiffré gardé DANS le paragraphe citable (2026-11-27, D4, point 51 ; repris de nordicdebtcalc.com) : sorti dans un
 *  bloc `<Exemple>`, il faisait tomber 28 pages (nordicdebtcalc) et 16 pages (schuldnerrechner) sous les 120 mots du bloc
 *  citable (check-seo §21). Le passage entre `<!--ex-->` et `<!--/ex-->` d'un résumé en texte est étiqueté « Exemple : » et
 *  caché à la première saisie dans l'outil de ce sujet (`annoncerSaisie`, mini-etat.ts) ; il reste dans le HTML (indexé).
 *  Même rendu que `<Exemple enLigne>` (Exemple.astro), pour un paragraphe posé en `set:html`. */
import { libelleDp, libellesTrame } from './libelles-trame';
// D7 (sites 17, 25, 3) : sans marqueur, le résumé est rendu tel quel (Clamp l'échappait une 2e fois : « &amp;amp; ») ;
// un résumé en HTML garde ses balises (liens), un résumé en texte est échappé (même règle que Clamp.astro).
export function exempleEnLigne(resume: string, kind: string, lang: string): string {
  const [avant, ex, apres = ''] = resume.split(/<!--\/?ex-->/);
  if (ex === undefined) return resume;
  const esc = /<[a-z/][^>]*>/i.test(resume) ? (t: string) => t : (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `${esc(avant)}<span data-exemple-texte="${kind}"><strong>${libelleDp(libellesTrame(lang).exempleTitre, lang)}</strong> ${esc(ex)}</span>${esc(apres)}`;
}
