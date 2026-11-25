/**
 * Montants insaisissables (민사집행법 제246조, 시행령 제3·4·7조). Le seuil dépend de la date de dépôt
 * de la demande de 압류명령 : avant / à partir de `P.seizure.from`.
 */
import { P } from './params';

const S = P.seizure;

/** Seuils applicables à une demande déposée le `dateIso` (AAAA-MM-JJ). */
export function seuils(dateIso: string = S.from) {
  const apres = dateIso >= S.from;
  return { min: apres ? S.wageMin.after : S.wageMin.before, deposit: apres ? S.deposit.after : S.deposit.before, maxBase: S.wageMaxBase, apres };
}

export interface WageSeizure { mensuel: number; protege: number; saisissable: number; regle: 'tout' | 'minimum' | 'moitie' | 'maximum' }
/**
 * Salaire mensuel (après retenues légales : impôts et cotisations, 제246조 ① 4호 « 급여채권 » = montant net de
 * 소득세·지방소득세·4대보험) : la moitié est insaisissable, jamais moins que le minimum, jamais plus que le maximum
 * (maxBase + (moitié − maxBase) ÷ 2).
 */
export function salaire(mensuelNet: number, dateIso?: string): WageSeizure {
  const m = Math.max(0, mensuelNet);
  const { min, maxBase } = seuils(dateIso);
  if (m <= min) return { mensuel: m, protege: m, saisissable: 0, regle: 'tout' };
  const moitie = m / 2;
  if (moitie < min) return { mensuel: m, protege: min, saisissable: m - min, regle: 'minimum' };
  const max = moitie > maxBase ? maxBase + (moitie - maxBase) * S.wageMaxShare : Infinity;
  if (moitie > max) return { mensuel: m, protege: max, saisissable: m - max, regle: 'maximum' };
  return { mensuel: m, protege: moitie, saisissable: m - moitie, regle: 'moitie' };
}

/** Comptes : le total des soldes d'une personne, toutes banques confondues, est insaisissable jusqu'au seuil. */
export function comptes(soldeTotal: number, dateIso?: string) {
  const { deposit } = seuils(dateIso);
  const s = Math.max(0, soldeTotal);
  const protege = Math.min(s, deposit);
  return { solde: s, protege, saisissable: s - protege, seuil: deposit };
}
