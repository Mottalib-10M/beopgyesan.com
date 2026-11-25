/**
 * Dettes : 개인회생 (채무자회생법, 생계비 = 기준중위소득 × part retenue par le 서울회생법원), programmes du
 * 신용회복위원회 (신속채무조정, 사전채무조정, 개인워크아웃) et 새출발기금. Valeurs dans `P.debt`.
 * Les réductions des programmes sont des MAXIMUMS publiés : le taux réel est fixé dossier par dossier.
 */
import { P } from './params';

const D = P.debt;
export type Annee = keyof typeof D.medianIncome;

/** 기준중위소득 mensuel d'un foyer de `taille` personnes (1 à 6 ; au-delà, l'écart du 6e est ajouté par personne). */
export function medianeFoyer(taille: number, annee: Annee = D.currentYear as Annee): number {
  const t = D.medianIncome[annee] as number[];
  const n = Math.max(1, Math.round(taille));
  if (n <= t.length) return t[n - 1];
  return t[t.length - 1] + (t[t.length - 1] - t[t.length - 2]) * (n - t.length);
}

/** 생계비 reconnu en 개인회생 : 기준중위소득 × part (60 %). */
export const vieRehab = (taille: number, annee?: Annee) => medianeFoyer(taille, annee) * D.rehab.livingShare;

export interface Rehab { mensualite: number; vie: number; mois: number; total: number; part: number; possible: boolean; plafondOk: boolean }
/** 변제금 mensuel = revenu − 생계비 ; versé pendant `mois` (3 ans en principe). `part` = total ÷ dettes non garanties. */
export function rehab(revenu: number, taille: number, dettesNonGaranties: number, dettesGaranties = 0, annee?: Annee): Rehab {
  const vie = vieRehab(taille, annee);
  const mensualite = Math.max(0, revenu - vie);
  const mois = D.rehab.months;
  const total = Math.min(mensualite * mois, dettesNonGaranties);
  const plafondOk = dettesNonGaranties <= D.rehab.unsecuredMax && dettesGaranties <= D.rehab.securedMax;
  return { mensualite, vie, mois, total, part: dettesNonGaranties > 0 ? total / dettesNonGaranties : 0, possible: mensualite > 0, plafondOk };
}

export type Programme = keyof typeof D.programs;
/** Programme du 신용회복위원회 selon les jours de retard (0 = pas encore en retard, risque). */
export function programme(joursRetard: number): Programme {
  const p = (Object.keys(D.programs) as Programme[]).find((k) => joursRetard <= (D.programs[k] as { maxDays: number }).maxDays);
  return p ?? 'workout';
}

/** Mensualité indicative : (dette × (1 − réduction)) ÷ mois. `reduction` ≤ maximum du programme. */
export function mensualite(dette: number, reduction: number, mois: number) {
  const r = Math.min(Math.max(reduction, 0), 1);
  const reste = Math.max(0, dette) * (1 - r);
  return { reste, mensualite: mois > 0 ? reste / mois : reste, efface: Math.max(0, dette) - reste };
}
