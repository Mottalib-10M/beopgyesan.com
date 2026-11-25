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
