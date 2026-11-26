/**
 * Citations de loi hors du résultat (factory 2026-11-26, §17.3 ; check-simulateurs.py) : le résultat dit la réponse
 * en mots simples, les articles vont dans `out.sources` (replié « Sources », présent dans le HTML).
 * Appliqué une fois à toutes les minis par getSpec (mini-specs.ts), au lieu de réécrire 13 fichiers.
 * - « (근로기준법 제26조) », « (LSA art. 26) » : la parenthèse part dans sources ; les morceaux sans article
 *   (« 제249조, 첫날 포함 » → « (첫날 포함) ») restent à l'écran ;
 * - phrase finale faite seulement de références (« 형법 제53조, 제62조. », « 근거: … ») : part dans sources ;
 * - article en tête d'une valeur (« 형법 제347조: 징역… ») : part dans sources ;
 * - ligne « 적용 법조 / 적용 조문 » (sa valeur n'est qu'un article) : part dans sources.
 */
import type { MiniOut } from '../mini-types';

const ARTICLE_SEUL = /^(?:적용 법조|적용 조문|적용 조항|Provision applied|Article applied|Provision)$/;
const LOI = /제\s*\d+\s*조|\barts?\.\s*\d/;
// Une phrase anglaise de références seules : mots de loi, chiffres, liaisons ; pas de verbe.
const MOT_REF = /^(?:[A-Z][\w-]*|and|of|on|the|for|arts?\.?|annex(?:es)?|items?|provisos?|rule|\d[\w()-]*|[;,.()·–-])$/;

export function citationsHorsResultat(out: MiniOut): MiniOut {
  const pris: string[] = [];
  const net = (t: string): string => {
    let s = t.replace(/\s*\(((?:[^()]|\([^()]*\))*)\)/g, (m, dedans: string) => {
      if (!LOI.test(dedans)) return m;
      pris.push(dedans.trim());
      const reste = dedans.split(/\s*[,:]\s*/).filter((p) => p && !LOI.test(p) && !/\bAct$/.test(p));
      return reste.length ? ` (${reste.join(', ')})` : '';
    });
    // « 형법 제347조: 징역 20년… » : l'article en tête de la valeur part dans sources.
    s = s.replace(/^([^:()]*(?:제\s*\d+\s*조|\barts?\.\s*\d)[^:()]*):\s+/, (_, a: string) => { pris.push(a.trim()); return ''; });
    // Phrase finale de références : premier découpage « . » après lequel il ne reste que des références.
    const coupes = [...s.matchAll(/[.)]\s+/g)];
    for (const c of coupes) {
      const fin = s.slice(c.index! + c[0].length);
      if (!LOI.test(fin)) continue;
      const base = fin.replace(/^(?:근거|Basis)\s*:\s*/, '');
      const seule = base !== fin || (/[가-힣]/.test(fin) ? !/[다요]\./.test(fin) : fin.split(/\s+/).every((w) => MOT_REF.test(w.replace(/[.,;]+$/, '') || '.')));
      if (seule) { pris.push(base.replace(/\.$/, '')); s = s.slice(0, c.index! + 1); break; }
    }
    return s.trim();
  };
  const rows = out.rows.filter(([k, v]) => {
    if (ARTICLE_SEUL.test(k)) { pris.push(`${k}: ${v}`); return false; }
    return true;
  }).map(([k, v]) => [net(k), net(v)] as [string, string]);
  const res: MiniOut = { ...out, head: [net(out.head[0]), out.head[1]], rows };
  if (out.note) res.note = net(out.note);
  if (out.alert) res.alert = net(out.alert);
  if (pris.length) res.sources = [out.sources, pris.join('; ')].filter(Boolean).join(' ');
  return res;
}
