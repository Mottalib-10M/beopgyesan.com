/** Formatage monétaire/numérique localisé (configuré par site via site-config). */
import { LOCALE_TAG, CURRENCY, LANG_TAGS } from '../data/site-config';
const tagOf = (lang?: string) => (lang && LANG_TAGS[lang]) || LOCALE_TAG;

const cache = new Map<string, Intl.NumberFormat>();
function nf(opts: Intl.NumberFormatOptions, lang?: string): Intl.NumberFormat {
  const tag = tagOf(lang);
  const k = tag + JSON.stringify(opts);
  if (!cache.has(k)) cache.set(k, new Intl.NumberFormat(tag, opts));
  return cache.get(k)!;
}
export function formatMoney(value: number, decimals = 0, lang?: string): string {
  return nf({ style: 'currency', currency: CURRENCY, minimumFractionDigits: decimals, maximumFractionDigits: decimals }, lang).format(value);
}
/** Écart signé (« +120 € », « −35 € », « 0 € ») : différence, variation, « A moins B ». Le signe n'est jamais retiré
 *  (sapetrolprice.com, testeurs naïfs du 2026-11-14 : un formateur en valeur absolue affichait « +382c » pour une baisse).
 *  Un montant, un prix, un plafond passent par formatMoney, qui garde aussi le signe : jamais de Math.abs dans un formateur. */
export function formatEcart(value: number, decimals = 0, money = true): string {
  return nf({ ...(money ? { style: 'currency', currency: CURRENCY } : {}), signDisplay: 'exceptZero', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
}
export function formatNumber(value: number, decimals = 0, lang?: string): string {
  return nf({ minimumFractionDigits: decimals, maximumFractionDigits: decimals }, lang).format(value);
}
/** Nombre tiré des paramètres et inséré dans un texte : décimales utiles seulement (13,18 · 111,8 · 548),
 *  toujours au format de la locale. Jamais `{P.x}` ni `toFixed` dans une page (RECETTE §4, §17.4). */
export function formatDecimal(value: number, max = 2, lang?: string): string {
  return nf({ maximumFractionDigits: max }, lang).format(value);
}
export function formatPercent(value: number, decimals = 1, lang?: string): string {
  // Le format d'Intl fait foi : « 3.5% » en anglais, « 3,5 % » en français ; l'espace qu'il pose devient insécable (RECETTE §10.3, 2026-10-24).
  return nf({ style: 'percent', minimumFractionDigits: decimals, maximumFractionDigits: decimals }, lang).format(value).replace(/(\d)\s%/, '$1\u00a0%');
}
export function parseLocaleNumber(input: string): number {
  const cleaned = input.replace(/[^\d.,-]/g, '');
  // Détecte le séparateur décimal : le dernier des deux symboles
  const lastComma = cleaned.lastIndexOf(','), lastDot = cleaned.lastIndexOf('.');
  let s = cleaned;
  if (lastComma > lastDot) s = cleaned.replace(/\./g, '').replace(',', '.');
  // « 35.000 » en danois, néerlandais ou allemand : point séparateur de milliers, pas décimal.
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(cleaned)) s = cleaned.replace(/\./g, '');
  else s = cleaned.replace(/,/g, '');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

/** Date de mise à jour écrite dans la langue de la page (registre 2026-09-21) : « 27 September 2026 »,
 *  jamais le format machine. Fuseau UTC forcé, sinon la date recule d'un jour à l'ouest de Greenwich.
 *  Le format ISO reste dans l'attribut `datetime` de la balise <time>. */
export function displayDate(iso: string, langTag: string): string {
  const s = new Date(`${iso}T00:00:00Z`).toLocaleDateString(langTag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  // Français : « 1er novembre », jamais « 1 novembre » (ordinal du premier jour du mois).
  return langTag.startsWith('fr') ? s.replace(/^1 /, '1er ') : s;
}

/** Montant en wons, arrondi au won : « 2,500,000원 » (ko), « ₩2,500,000 » (en). Le signe est gardé. */
export function formatWon(value: number, lang?: string): string {
  const n = formatNumber(Math.round(value), 0, lang);
  return lang === 'en' ? (value < 0 ? `−₩${n.replace(/^[-−]/, '')}` : `₩${n}`) : `${n}원`;
}
/** Montant lisible à la coréenne (« 1억 6,500만 원 », « 250만 원 », « 5,500원 ») ; en anglais, formatWon.
 *  Un reste de moins de 10 000 wons s'écrit en entier (« 3만 2,400원 »). */
export function formatMan(value: number, lang?: string): string {
  if (lang === 'en') return formatWon(value, lang);
  const neg = value < 0; let v = Math.round(Math.abs(value));
  if (v < 10000) return `${neg ? '−' : ''}${formatNumber(v, 0, 'ko')}원`;
  const eok = Math.floor(v / 1e8); v -= eok * 1e8;
  const man = Math.floor(v / 1e4); const won = v - man * 1e4;
  const parts = [eok ? `${formatNumber(eok, 0, 'ko')}억` : '', man ? `${formatNumber(man, 0, 'ko')}만` : '', won ? `${formatNumber(won, 0, 'ko')}` : ''].filter(Boolean);
  return `${neg ? '−' : ''}${parts.join(' ')}${won ? '원' : ' 원'}`;
}
