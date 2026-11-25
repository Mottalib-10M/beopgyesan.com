/**
 * Accident de la route, indemnité versée par l'assureur selon le 자동차보험 표준약관 (금융감독원) :
 * 위자료 par 상해급수 (별표 2), 휴업손해 (실제 수입 감소액 × part), réduction pour faute de la victime (과실상계).
 * C'est le barème d'assurance, pas ce qu'un tribunal accorderait. Valeurs dans `P.accident`.
 */
import { P } from './params';
const A = P.accident;

export function indemnite(grade: number, perteMensuelle: number, joursArret: number, fauteVictime: number) {
  const g = Math.min(Math.max(Math.round(grade), 1), A.injuryConsolation.length);
  const solatium = A.injuryConsolation[g - 1];
  const travail = Math.max(0, perteMensuelle) / A.daysPerMonth * Math.max(0, joursArret) * A.lostIncomeShare;
  const brut = solatium + travail;
  const f = Math.min(Math.max(fauteVictime, 0), 100) / 100;
  return { grade: g, solatium, travail, brut, faute: f, net: brut * (1 - f) };
}
