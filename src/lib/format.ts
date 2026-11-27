/** Formatage monétaire/numérique localisé (configuré par site via site-config).
 *  Langue de la PAGE (2026-11-25, demande de l'éditeur : corrige la trame) : chaque fonction prend `lang` en dernier
 *  paramètre facultatif. Un site néerlandais affichait « 2.430 » et « € +120 » sur ses pages anglaises : la page `en`
 *  formate et lit maintenant « 2,430 » et « +€120 ». Sans `lang`, ou si `lang` est la langue du site : LOCALE_TAG. */
import { LOCALE_TAG, CURRENCY } from '../data/site-config';

/** Balise de formatage pour la langue de la page : celle du site si c'est sa langue, sinon la langue de la page. */
export function localeDe(lang?: string): string {
  if (!lang) return LOCALE_TAG;
  const b = lang.toLowerCase().split(/[-_]/)[0];
  return LOCALE_TAG.toLowerCase().split(/[-_]/)[0] === b ? LOCALE_TAG : lang.replace('_', '-');
}
const cache = new Map<string, Intl.NumberFormat>();
function nf(opts: Intl.NumberFormatOptions, lang?: string): Intl.NumberFormat {
  const tag = localeDe(lang);
  const k = tag + JSON.stringify(opts);
  // Italien : « 4.000 € » comme « 12.000 € » (Intl n'y groupe pas 4 chiffres par défaut, défaut 29).
  if (!cache.has(k)) cache.set(k, new Intl.NumberFormat(tag, tag.startsWith('it') && opts.useGrouping === undefined ? { ...opts, useGrouping: 'always' } : opts));
  return cache.get(k)!;
}
export function formatMoney(value: number, decimals = 0, lang?: string): string {
  return nf({ style: 'currency', currency: CURRENCY, minimumFractionDigits: decimals, maximumFractionDigits: decimals }, lang).format(value);
}
/** Écart signé (« +120 € », « −35 € », « 0 € ») : différence, variation, « A moins B ». Le signe n'est jamais retiré
 *  (sapetrolprice.com, testeurs naïfs du 2026-11-14 : un formateur en valeur absolue affichait « +382c » pour une baisse).
 *  Un montant, un prix, un plafond passent par formatMoney, qui garde aussi le signe : jamais de Math.abs dans un formateur. */
export function formatEcart(value: number, decimals = 0, money = true, lang?: string): string {
  return nf({ ...(money ? { style: 'currency', currency: CURRENCY } : {}), signDisplay: 'exceptZero', minimumFractionDigits: decimals, maximumFractionDigits: decimals }, lang).format(value);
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
/** Séparateur décimal de la langue (« . » en anglais, « , » en néerlandais, français, allemand…). */
export function separateurDecimal(lang?: string): string {
  return nf({ minimumFractionDigits: 1, maximumFractionDigits: 1 }, lang).formatToParts(1.5).find((p) => p.type === 'decimal')?.value ?? '.';
}
/** Nombre sans séparateur de milliers, tel que le lecteur le retape (champ en cours de saisie). */
export function nombreBrut(value: number, lang?: string): string {
  return nf({ useGrouping: false, maximumFractionDigits: 10 }, lang).format(value);
}
/** Lit un nombre tapé dans la langue de la page : « 2,430 » vaut 2430 en anglais et 2,43 en néerlandais.
 *  Un seul séparateur suivi de trois chiffres exactement est un séparateur de milliers ; sinon, le séparateur
 *  de l'autre langue tapé seul (« 2.5 » sur une page néerlandaise) reste lu comme décimal. */
export function parseLocaleNumber(input: string, lang?: string): number {
  const cleaned = input.replace(/[^\d.,-]/g, '');
  const dec = separateurDecimal(lang) === ',' ? ',' : '.';
  const grp = dec === '.' ? ',' : '.';
  let s: string;
  // Les deux séparateurs : le dernier est le décimal, quelle que soit la langue (« 1.234,5 », « 1,234.5 »).
  if (cleaned.includes(',') && cleaned.includes('.')) { const d = cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.') ? ',' : '.'; s = cleaned.split(d === ',' ? '.' : ',').join('').replace(d, '.'); }
  else if (cleaned.includes(dec)) s = cleaned.split(grp).join('').replace(dec, '.');
  else if (new RegExp(`^-?\\d{1,3}(\\${grp}\\d{3})+$`).test(cleaned)) s = cleaned.split(grp).join('');
  else { const parts = cleaned.split(grp); s = parts.length === 2 ? parts.join('.') : parts.join(''); }
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

/** Date de mise à jour écrite dans la langue de la page (registre 2026-09-21) : « 27 September 2026 »,
 *  jamais le format machine. Fuseau UTC forcé, sinon la date recule d'un jour à l'ouest de Greenwich.
 *  Le format ISO reste dans l'attribut `datetime` de la balise <time>. */
export function displayDate(iso: string, langTag: string): string {
  // 2026-11-27 (défaut 30) : langue-pays du site (LOCALE_TAG, « en-GB ») quand la page est dans sa langue ; `LANG_TAGS`
  // (« en ») écrivait la date à l'américaine.
  const tag = localeDe(langTag);
  const s = new Date(`${iso}T00:00:00Z`).toLocaleDateString(tag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  // Français : « 1er novembre », jamais « 1 novembre » (ordinal du premier jour du mois).
  return tag.startsWith('fr') ? s.replace(/^1 /, '1er ') : s;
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
