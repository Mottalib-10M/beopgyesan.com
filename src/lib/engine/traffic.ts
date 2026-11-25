/**
 * Circulation : 범칙금 (도로교통법 시행령 별표 8), 과태료 (별표 6), points (시행규칙 별표 28), réduction pour
 * paiement volontaire et majorations (질서위반행위규제법 제18·24조), peines du 음주운전 (도로교통법 제148조의2)
 * et mesures administratives (제93조). Valeurs dans `P.traffic` ; voiture particulière (승용자동차) seulement.
 */
import { P } from './params';

const Tr = P.traffic;
export type Infraction = keyof typeof Tr.fines;
export type Zone = 'normal' | 'school' | 'senior';
export const INFRACTIONS = Object.keys(Tr.fines) as Infraction[];

export interface Amende { beomchik: number | null; gwatae: number | null; points: number; zoneDouble: boolean; reductible: boolean }
/** Montants pour une infraction ; `zone` : 어린이보호구역 ou 노인·장애인보호구역, aux heures fixées (08~20시). */
export function amende(inf: Infraction, zone: Zone = 'normal'): Amende {
  const f = Tr.fines[inf] as { normal: number[]; school?: number[]; senior?: number[]; discount: boolean };
  const row = (zone !== 'normal' && f[zone]) ? f[zone]! : f.normal;
  const [beomchik, gwatae, points] = row;
  return { beomchik: beomchik || null, gwatae: gwatae || null, points: points ?? 0, zoneDouble: zone !== 'normal' && !!f[zone], reductible: f.discount };
}

/** Clé de vitesse : écart au-dessus de la limite → tranche de `P.traffic.fines`. */
export function trancheVitesse(exces: number): Infraction {
  const t = Tr.speedBands.find((b) => exces <= b.upTo) ?? Tr.speedBands[Tr.speedBands.length - 1];
  return t.key as Infraction;
}

/** 과태료 : −20 % payé pendant la période de 의견제출, SEULEMENT pour les postes du 별표39 (`reductible`) ;
 *  après l'échéance, +3 % puis +1,2 % par mois entier (plafond 75 %). */
export function gwataeTotal(base: number, moisRetard: number, payeTot: boolean, reductible = true) {
  if (payeTot && reductible) return { total: Math.round(base * (1 - Tr.earlyDiscount)), majoration: 0, reduction: base * Tr.earlyDiscount };
  if (moisRetard <= 0) return { total: base, majoration: 0, reduction: 0 };
  const m = Math.min(Tr.lateFirst + Tr.lateMonthly * Math.max(0, Math.floor(moisRetard) - 1), Tr.lateCap);
  return { total: Math.round(base * (1 + m)), majoration: base * m, reduction: 0 };
}

/** 범칙금 : payé dans le premier délai ; second délai +20 % ; après, 즉결심판. */
export function beomchikTotal(base: number, etape: 1 | 2 | 3) {
  if (etape === 1) return { total: base, etape };
  if (etape === 2) return { total: Math.round(base * (1 + Tr.beomchikSecondSurcharge)), etape };
  return { total: Math.round(base * (1 + Tr.beomchikSummarySurcharge)), etape };
}

export type DuiCase = keyof typeof Tr.dui.bands;
/** Tranche d'alcoolémie (%) → peine légale, mesure sur le permis. `recidive` : 2e infraction dans les 10 ans. */
export function alcool(bac: number, recidive: boolean, refus = false) {
  const D = Tr.dui;
  if (refus) return { ...(recidive ? D.refusalRepeat : D.refusal), key: 'refusal' as const, permis: 'revocation' as const, sousSeuil: false };
  if (bac < D.threshold) return { prisonMin: 0, prisonMax: 0, fineMin: 0, fineMax: 0, key: 'below' as const, permis: 'aucune' as const, sousSeuil: true };
  const band = D.bandsOrder.find((b) => bac < (D.bands as any)[b].upTo) ?? D.bandsOrder[D.bandsOrder.length - 1];
  const base = (D.bands as any)[band];
  const peine = recidive ? (D.repeat as any)[band] ?? base : base;
  // 별표28 : 0,08 % et plus, ou toute récidive à 0,03 % et plus → 취소 ; sinon 정지 (100 points).
  const permis = bac >= D.revokeAt || recidive ? 'revocation' as const : 'suspension' as const;
  return { prisonMin: peine.prisonMin, prisonMax: peine.prisonMax, fineMin: peine.fineMin, fineMax: peine.fineMax, key: band as string, permis, sousSeuil: false };
}
