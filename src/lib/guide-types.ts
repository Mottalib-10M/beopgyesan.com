/**
 * Une page outil = UN fichier de données dans `src/content/outils/<id>.ts`, avec les deux langues,
 * le texte, la FAQ, les sources, le simulateur principal (`mini`) et les liens. Le cœur du site
 * (routes, menus, pied de page, sitemap, hreflang, schémas, maillage) le lit seul.
 */
import type { SourceKey, Params } from './engine/params';

export type Lang = 'ko' | 'en';
/** dette : dettes et procédures collectives ; proces : procès, saisie, bail ; penal ; route : circulation ; travail. */
export type Group = 'dette' | 'proces' | 'penal' | 'route' | 'travail';
export interface FAQ { q: string; a: string }

/** Outils d'écriture passés au corps : liens internes, nombres au format de la langue, moteur. */
export interface Helpers {
  lang: Lang;
  /** Lien interne vers une page du site (id de route). */
  a: (id: string, text: string) => string;
  /** Montant en wons, sans décimales : « 2,500,000원 » (ko) / « ₩2,500,000 » (en). */
  won: (n: number) => string;
  /** Montant en « 만 원 » pour le coréen (« 250만 원 »), en wons pour l'anglais. */
  man: (n: number) => string;
  num: (n: number, decimals?: number) => string;
  pct: (x: number, decimals?: number) => string;
  date: (iso: string) => string;
  table: (headers: string[], rows: Array<Array<string | number>>, caption?: string, align?: Array<'l' | 'r'>) => string;
  /** Lien vers une source officielle de params (nofollow). */
  src: (key: SourceKey, text?: string) => string;
  P: Params;
  M: typeof import('./engine/index');
  /** Jour du build (heure de Séoul), AAAA-MM-JJ. */
  today: string;
}

export interface PageText {
  slug: string;
  nav: string;
  card: string;
  /** ko : 24 à 40 caractères ; en : 50 à 60. Terme-clé en tête, année comprise (RECETTE §11). */
  title: string;
  /** ko : 70 à 120 caractères ; en : 150 à 160. */
  description: string;
  h1: string;
  intro: string | ((h: Helpers) => string);
  /** Bloc citable : UN paragraphe d'au moins 120 mots-équivalents (ko : ≥ 300 caractères), RECETTE §21. */
  resume: (h: Helpers) => string;
  faqs: (h: Helpers) => FAQ[];
  /** Corps HTML ; `<!--mini:kind-->` insère un mini-simulateur secondaire. */
  body: (h: Helpers) => string;
}

export interface PageDef {
  id: string;
  group: Group;
  order: number;
  /** Simulateur principal de la page (fichier `lib/minis/<mini>.ts`). */
  mini: string;
  /** Valeurs par défaut propres à la page pour ce simulateur. */
  defaults?: Record<string, number>;
  related: string[];
  sources: SourceKey[];
  ko: PageText;
  en: PageText;
}
export const defineGuide = (g: PageDef): PageDef => g;
