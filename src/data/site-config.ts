/** Configuration centrale du site (générée par new-site.py). */
export const SITE_URL = "https://beopgyesan.com";
export const SITE_NAMES: Record<string, string> = {"ko": "법계산", "en": "Beopgyesan"};
// Partie du nom affichée en couleur dans l'en-tête (RECETTE §10.3), « » pour aucune.
export const BRAND_ACCENT = "";
export const LANG_TAGS: Record<string, string> = {"ko": "ko-KR", "en": "en-KR"};
export const OG_LOCALES: Record<string, string> = {"ko": "ko_KR", "en": "en_GB"};
export const LOCALE_TAG = 'ko-KR';
export const CURRENCY = 'KRW';
export const YEAR = 2026;
/** Année de création du site — signal d'ancienneté (RECETTE §8.0). */
export const SITE_FOUNDED = '2026-11-25';
export { date as LAST_UPDATED } from './date-maj.json';
export const AUTHOR_NAME = 'Radif Partners';
export const AUTHOR_ROLE: Record<string, string> = {"ko": "한국의 소송·압류·채무조정·벌금 비용과 기간을 법령 원문으로 계산하는 독립 계산기 발행인", "en": "Publisher of an independent calculator for the cost and timing of lawsuits, seizures, debt relief and fines in South Korea, built from the statutes"};
export const AUTHOR_DESC: Record<string, string> = {"ko": "Radif Partners는 국가법령정보센터(law.go.kr)의 법령 원문과 대법원·법원 전자소송·신용회복위원회·경찰청이 공개한 기준을 읽고, 날짜와 출처를 밝혀 계산기에 옮깁니다. 변호사·법무사가 아니며 사건을 소개하거나 연락처를 넘기지 않습니다.", "en": "Radif Partners reads the statutes on Korea's National Law Information Center (law.go.kr) and the figures published by the Supreme Court, the e-court, the Credit Counseling and Recovery Service and the National Police Agency, then turns them into dated, sourced calculators. We are not lawyers, refer no cases and pass on no contact details."};
/** Sujets sur lesquels l'editeur est competent (schema.org knowsAbout). Ce sont les
 *  themes reellement traites par le site, pas une liste de mots-cles : un sujet
 *  declare ici sans page qui le couvre est une declaration fausse. */
export const KNOWS_ABOUT: Record<string, string[]> = {"ko": ["지급명령·민사소송 인지대와 송달료", "통장·급여 압류금지 금액", "개인파산·채무조정·신속채무조정·새출발기금", "임차권등기명령과 전세사기 피해 지원", "과태료·범칙금·음주운전 벌금", "해고예고수당·임금체불 지연이자"], "en": ["Court stamp and service fees for payment orders and civil suits in Korea", "Seizure-protected amounts of bank accounts and wages in Korea", "Bankruptcy, debt adjustment and the Fresh Start Fund in Korea", "Lease registration orders and jeonse fraud relief", "Traffic fines and drink-driving penalties in Korea", "Dismissal notice pay and late-wage interest in Korea"]};
export const CONTACT_EMAIL = "contact@beopgyesan.com";
export const THEME_COLOR = '#0047A0';
export const LOGO_SYMBOL = '법';
export const BING_VERIFY_CODE = '';
export const GOOGLE_VERIFY_CODE = '';
/** Régime : 'none' pour tous les sites (RECETTE §15.6, décision de l'éditeur du 2026-10-06) :
 *  aucun bandeau ; Clarity chargé en mode sans cookie (consentv2 denied) ; GA4 avec cookies si GA4_ID.
 *  'opt-in' / 'notice' ne servent plus qu'aux sites anciens qui les portent encore. */
export const CONSENT_MODE: 'opt-in' | 'notice' | 'none' = 'none';
/** Propriété Google Analytics 4 (décision de l'éditeur du 2026-10-17, RECETTE §15.6) : GA4 normal,
 *  avec cookies _ga / _ga_<ID> (390 jours), sans bandeau, publicité refusée. Créée par
 *  `seo-platform/scripts/create-ga4.ts accounts/372759688` (RECETTE §15.3, étape 15), puis
 *  pages légales régénérées : `python3 scripts/gen-legal-pages.py .`. Vide = pas de GA4. */
export const GA4_ID = 'G-7B5727XSWW';
/** Projet Microsoft Clarity (compte amradif), chargé sans cookie. Vide = aucune mesure. */
export const CLARITY_ID = 'zkoyoif0al';
export const INDEXNOW_KEY = '0fe1d55684b9b62640192b95170d2ffe';

/* ------------------------------------------------------------------------- *
 * IDENTITÉ LÉGALE — À COMPLÉTER AVANT LA MISE EN LIGNE
 * Ces champs alimentent la mention légale du pays, la politique de confidentialité,
 * la page contact et le schema Organization. Un champ vide s'affiche en jaune
 * sur le site. Contrôle : `npm run check:legal`.
 * ------------------------------------------------------------------------- */
export interface LegalHosting { name: string; address: string; phone: string; url: string }
export interface LegalIdentity {
  entityName: string; legalForm: string; street: string; postalCode: string; city: string;
  country: string; phone: string; registerLabel: string; registerNumber: string;
  vatLabel: string; vatNumber: string; jurisdiction: string;
  supervisoryAuthority: string; supervisoryAuthorityUrl: string; hosting: LegalHosting;
}
export const LEGAL: LegalIdentity = {
  entityName: "Radif Partners",  // raison sociale (portefeuille : Radif Partners)
  legalForm: '',             // ex. entreprise individuelle, SASU, GmbH, eenmanszaak
  street: "49 rue du Ressort",
  postalCode: "63000",
  city: "Clermont-Ferrand",
  country: "프랑스 / France",
  phone: '',                 // ligne de contact publiée
  registerLabel: "SIREN",
  registerNumber: '',
  vatLabel: "",
  vatNumber: '',             // laisser vide si non assujetti
  jurisdiction: "France",
  supervisoryAuthority: "Commission nationale de l'informatique et des libertés (CNIL)",
  supervisoryAuthorityUrl: "https://www.cnil.fr",
  hosting: { name: 'GitHub, Inc. (GitHub Pages)', address: '88 Colin P Kelly Jr Street, San Francisco, CA 94107, United States', phone: '', url: 'https://pages.github.com' },
};

/** Champs sans lesquels le site ne doit pas être mis en ligne. */
export const LEGAL_REQUIRED: Array<keyof LegalIdentity> = ['entityName', 'street', 'postalCode', 'city']; // legalForm vide à dessein, convention du portefeuille (2026-11-13)

/** Profils publics de l'auteur (schema.org sameAs). Laisser vide si aucun. */
export const AUTHOR_SAME_AS: string[] = [];

/** Rythme de revue éditoriale annoncé sur le site, en mois. */
export const REVIEW_CYCLE_MONTHS = 12;
