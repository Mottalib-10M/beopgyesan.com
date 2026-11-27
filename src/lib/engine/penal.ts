/**
 * Infractions : peines légales maximales (형법, 정보통신망법, 특경법), prescription de l'action publique
 * (형사소송법 제249조), délai de plainte des 친고죄 (제230조). Valeurs dans `P.penal`.
 * Le site donne la peine que la loi PERMET, jamais celle qu'un juge prononcera.
 */
import { P } from './params';
import { ajouterAns, ajouterMois, ajouterJours } from './dates';

export type OffenceId = keyof typeof P.penal.offences;
export const OFFENCES = Object.keys(P.penal.offences) as OffenceId[];
/** Champs facultatifs selon l'infraction (tsc : l'union des objets JSON ne les connaît pas tous). */
export const offence = (id: OffenceId) => P.penal.offences[id] as { law: string; prisonMax: number; fineMax: number; victimVeto?: boolean; complaintOnly?: boolean; life?: boolean };

/**
 * Années de prescription selon la peine maximale (제249조 ①) : `prisonMax` en années (999 = 무기), `fineMax` > 0
 * si une amende seule est possible. La règle suit la peine la plus lourde (제250조 : 2개 이상의 형 → 무거운 형).
 */
export function prescription(prisonMax: number, life = false): number {
  const t = P.penal.limitation;
  if (life) return t.life;
  if (prisonMax >= 10) return t.atLeast10;
  if (prisonMax >= 5) return t.under10;
  return t.under5OrFine;
}

export function prescriptionDe(id: OffenceId) {
  const o = offence(id);
  return prescription(o.prisonMax, o.life ?? false);
}

/** Échéances (le délai de plainte, lui, ne compte pas le premier jour : 제66조 ①) à partir de la date de l'infraction et de la date où la victime a connu l'auteur. */
export function echeances(id: OffenceId, dateFaits: string, dateConnaissance: string) {
  const o = offence(id);
  const ans = prescriptionDe(id);
  return {
    ans,
    // 제66조 ① 단서 : pour la prescription, le premier jour compte en entier ; dernier jour = veille de l'anniversaire.
    finPrescription: ajouterJours(ajouterAns(dateFaits, ans), -1),
    finPlainte: o.complaintOnly ? ajouterMois(dateConnaissance, P.penal.complaintMonths) : null,
    complaintOnly: !!o.complaintOnly,
    victimVeto: !!o.victimVeto,
  };
}

/** 사기 : qualification selon le gain (특경법 제3조 ① : 5억 원 이상 → 2호, 50억 원 이상 → 1호), sinon 형법 제347조. */
export function fraudeQualif(gain: number): OffenceId {
  const O = P.penal.offences;
  if (gain >= O.fraud50.gainFrom) return 'fraud50';
  if (gain >= O.fraud5.gainFrom) return 'fraud5';
  return 'fraud';
}

/**
 * 집행유예 (형법 제62조) : possible si la peine prononcée est de 3 ans de prison au plus (ou 500만 원 d'amende au plus),
 * pour 1 à 5 ans. Fin du sursis : veille de l'anniversaire du jugement définitif (형법 제85조 : premier jour compté).
 * 국가공무원법 제33조 4호 : inéligible à la fonction publique jusqu'à 2 ans après la fin du sursis.
 */
export function sursis(peineAnnees: number, dateDefinitif: string, periodeAnnees: number) {
  const S = P.suspended;
  const possible = peineAnnees <= S.prisonMax;
  const periode = Math.min(Math.max(Math.round(periodeAnnees), S.periodMin), S.periodMax);
  const fin = ajouterJours(ajouterAns(dateDefinitif, periode), -1);
  return { possible, periode, fin, finFonctionPublique: ajouterAns(fin, S.publicOfficeYears) };
}
