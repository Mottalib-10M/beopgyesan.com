/**
 * Droit du travail côté salarié : 해고예고수당 (근로기준법 제26조), 지연이자 (제37조, 시행령 제17조),
 * délai du 부당해고 구제신청 (제28조 ②), 통상시급. Valeurs dans `P.labor`.
 */
import { P } from './params';
import { ajouterMois, ajouterJours, joursEntre } from './dates';

const W = P.labor;

/** Heures mensuelles payées d'un temps plein (40 h + 주휴) ; temps partiel : au prorata des heures hebdomadaires. */
export function heuresMois(heuresSemaine: number): number {
  const h = Math.min(Math.max(heuresSemaine, 0), W.weeklyHoursMax);
  // (heures hebdo + 주휴 proportionnel) × semaines par mois ; 40 h → 209 h (고용노동부).
  const juhyu = h >= W.juhyuMinWeeklyHours ? (h / W.weeklyHoursMax) * W.dailyHours : 0;
  return Math.round((h + juhyu) * W.weeksPerMonth);
}

export function tauxHoraire(mensuel: number, heuresSemaine = W.weeklyHoursMax): number {
  const hm = heuresMois(heuresSemaine);
  return hm > 0 ? mensuel / hm : 0;
}

export interface NoticePay { du: boolean; motif: 'ok' | 'moins3mois' | 'preavis'; jours: number; journalier: number; montant: number; horaire: number }
/**
 * 해고예고수당 : 30 jours de 통상임금 si l'employeur n'a pas prévenu 30 jours avant. `joursPrevenus` : nombre de
 * jours de préavis réellement donnés (le manque est dû en entier : 제26조 ne proratise pas). Exceptions : moins de
 * 3 mois de service (제26조 단서 1호) ; les deux autres (천재지변, faute grave du 별표) sont dites, pas calculées.
 */
export function preavis(mensuel: number, heuresSemaine: number, moisService: number, joursPrevenus = 0): NoticePay {
  const horaire = tauxHoraire(mensuel, heuresSemaine);
  const journalier = horaire * Math.min(heuresSemaine / W.workDaysPerWeek, W.dailyHours);
  if (moisService < W.noticeMinMonths) return { du: false, motif: 'moins3mois', jours: W.noticeDays, journalier, montant: 0, horaire };
  if (joursPrevenus >= W.noticeDays) return { du: false, motif: 'preavis', jours: W.noticeDays, journalier, montant: 0, horaire };
  return { du: true, motif: 'ok', jours: W.noticeDays, journalier, montant: journalier * W.noticeDays, horaire };
}

/** Intérêts de retard sur salaire et indemnité après départ : taux légal à partir du 15e jour après le départ. */
export function interetsRetard(montant: number, joursDepuisDepart: number) {
  const jours = Math.max(0, joursDepuisDepart - W.paymentDeadlineDays);
  return { jours, interets: Math.max(0, montant) * W.lateInterest * jours / 365, taux: W.lateInterest };
}

/** Date limite du 구제신청 au 노동위원회 : 3 mois après le jour du licenciement. */
export function limiteRecours(dateLicenciement: string) {
  return ajouterMois(dateLicenciement, W.remedyMonths, true);
}

export { ajouterJours, joursEntre };

/** 간이대지급금 (임금채권보장법 제7조 ① 5호, 고시) : retraité → salaires et indemnité de départ plafonnés chacun, total plafonné ;
 *  salarié en poste → salaires seulement. */
export function daejigeupSimple(enPoste: boolean, salaires: number, indemnite: number) {
  const D = W.daejigeup;
  if (enPoste) { const s = Math.min(Math.max(salaires, 0), D.simpleEmployed); return { salaires: s, indemnite: 0, total: s }; }
  const s = Math.min(Math.max(salaires, 0), D.simpleRetiredWage), i = Math.min(Math.max(indemnite, 0), D.simpleRetiredWage);
  return { salaires: s, indemnite: i, total: Math.min(s + i, D.simpleRetired) };
}
