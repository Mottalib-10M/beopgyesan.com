/** Petits outils communs aux mini-simulateurs (fichier ignoré par le registre : préfixe « _ »). */
import { formatWon, formatMan, formatPercent, formatNumber, displayDate } from '../format';
export type L = 'ko' | 'en';
export const T = <A>(l: L, ko: A, en: A) => (l === 'en' ? en : ko);
export const won = (x: number, l: L) => formatWon(x, l);
export const man = (x: number, l: L) => formatMan(x, l);
export const pct = (x: number, l: L, d = 1) => formatPercent(x, d, l);
export const num = (x: number, l: L, d = 0) => formatNumber(x, d, l);
export const date = (iso: string, l: L) => displayDate(iso, l === 'en' ? 'en-GB' : 'ko-KR');
export const yesNo = (l: L) => [{ value: '0', label: T(l, '아니요', 'No') }, { value: '1', label: T(l, '예', 'Yes') }];
/** Unité des champs de montant. */
export const U = (l: L) => T(l, '원', 'KRW');
import { BUILD_TODAY } from '../today';
/** Date en trois listes (année, mois, jour) : « 2026년 », jamais « 2,026 » comme dans un champ de nombre.
 *  Années : les 10 dernières jusqu'à l'année en cours (Séoul). */
const ANNEE = Number(BUILD_TODAY.slice(0, 4));
const suite = (de: number, a: number) => Array.from({ length: a - de + 1 }, (_, i) => de + i);
/** 2026-11-27 (trame D) : la date renverse la réponse (délai, mise à jour) → `decisif` (jamais repliée) ; `dateExemple` :
 *  après hydratation, la date d'exemple devient « aujourd'hui du lecteur − même écart qu'au build » (jamais un délai déjà
 *  passé parce que le build est ancien). */
export const champsDate = (l: L, label: string, [a, m, j]: [number, number, number], help?: string) => {
  const joursAvant = Math.round((Date.UTC(+BUILD_TODAY.slice(0, 4), +BUILD_TODAY.slice(5, 7) - 1, +BUILD_TODAY.slice(8, 10)) - Date.UTC(a, m - 1, j)) / 864e5);
  const ex = (partie: 'a' | 'm' | 'j') => ({ decisif: true, dateExemple: { joursAvant, partie } });
  return [
    { id: 'a', label, def: a, help, options: suite(ANNEE - 10, ANNEE).reverse().map((y) => ({ value: String(y), label: T(l, `${y}년`, String(y)) })), ...ex('a') },
    { id: 'm', label: T(l, '월', 'Month'), def: m, options: suite(1, 12).map((x) => ({ value: String(x), label: T(l, `${x}월`, String(x)) })), ...ex('m') },
    { id: 'j', label: T(l, '일', 'Day'), def: j, options: suite(1, 31).map((x) => ({ value: String(x), label: T(l, `${x}일`, String(x)) })), ...ex('j') },
  ];
};
