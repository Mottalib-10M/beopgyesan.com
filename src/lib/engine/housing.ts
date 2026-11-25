/**
 * Bail d'habitation : remboursement prioritaire du petit locataire (주택임대차보호법 제8조, 시행령 제10·11조),
 * frais du 임차권등기명령 (제3조의3). Le barème applicable est celui en vigueur à la date du PREMIER droit réel
 * (근저당권 등) inscrit sur le logement, pas à la date du bail (시행령 부칙). Valeurs dans `P.housing`.
 */
import { P } from './params';
import { songdal } from './court';

const Hh = P.housing;
export type RegionId = (typeof Hh.regions)[number]['id'];
export const REGIONS = Hh.regions;

/** Barème en vigueur à la date d'inscription du premier droit réel (`dateIso`), du plus récent au plus ancien. */
export function bareme(dateIso: string) {
  return Hh.tables.find((t) => dateIso >= t.from) ?? Hh.tables[Hh.tables.length - 1];
}

export interface Priorite { eligible: boolean; plafondDepot: number; montant: number; regle: 'eligible' | 'depotTropHaut'; from: string }
/**
 * Montant remboursé avant les créanciers hypothécaires : `priority` de la région si le dépôt ≤ `depositMax`,
 * plafonné au dépôt et à la moitié du prix d'adjudication (제8조 ③, 시행령 제10조 ②).
 */
export function priorite(region: RegionId, depot: number, dateIso: string, prixVente?: number): Priorite {
  const t = bareme(dateIso);
  const r = t.rows.find((x) => x.region === region)!;
  if (depot > r.depositMax) return { eligible: false, plafondDepot: r.depositMax, montant: 0, regle: 'depotTropHaut', from: t.from };
  let m = Math.min(depot, r.priority);
  if (prixVente && prixVente > 0) m = Math.min(m, prixVente * Hh.halfOfSale);
  return { eligible: true, plafondDepot: r.depositMax, montant: m, regle: 'eligible', from: t.from };
}

/** Frais d'un 임차권등기명령 déposé soi-même : 인지대, 송달료, 등록면허세 (minimum, bail sans loyer mensuel) + 지방교육세.
 *  Le 등기촉탁 수수료 n'est pas compté : les tribunaux n'affichent pas le même montant (à demander au greffe). */
export function fraisRegistre(parties = 2) {
  const R = P.court.imchagwon;
  const s = songdal('imchagwon', parties);
  return { inji: R.inji, songdal: s, taxe: R.registrationTax + R.educationTax, total: R.inji + s + R.registrationTax + R.educationTax };
}
