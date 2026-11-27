/** Types des mini-simulateurs (RECETTE §9.3). Chaque site décrit les siens dans `lib/mini-specs.ts`.
 *  Tous les champs ajoutés le 2026-11-09 sont facultatifs : une spec plus ancienne reste valable telle quelle. */
export interface MiniInput { id: string; label: string; def: number; unit?: string; max?: number; decimals?: number; help?: string; options?: Array<{ value: string; label: string }>;
  /** Champ facultatif rangé dans le repli « Plus de détails » ; sa valeur actuelle reste lisible dans le titre du repli. */
  avance?: boolean;
  /** Champ montré seulement quand il change le résultat (financecertcost.com, 2026-11-08 : un champ sans effet se lit
   *  comme une panne). Un champ caché garde sa valeur et ne compte pas parmi les champs modifiables. */
  showIf?: (v: Record<string, number>) => boolean;
  /** 2026-11-25 (demande de l'éditeur : corrige la trame) — choix vide par défaut : libellé de l'option vide
   *  (« Choose your state »), valeur 0 (mettre `def: 0`). Tant qu'il est vide, pas de résultat : une invite, et les
   *  `rapides` (valeurs d'options, une par pays du site jusqu'à 6) en boutons. Jamais un pays ou un État imposé.
   *  2026-11-26 : 5 options au plus → des boutons à la place de la liste (choix décisif : métier, statut) ; choisir ce
   *  champ ne compte pas comme une saisie (`touched`) : il n'avait pas de valeur d'exemple. */
  choisir?: string; rapides?: string[];
  /** Clé localStorage : le choix du lecteur est retenu d'une page à l'autre (même clé pour tous les outils du site,
   *  ex. « monsite-etat »). Relu après le premier rendu, sauf si la page donne ce champ (`defaults`).
   *  2026-11-26 : vaut aussi pour un montant (clé commune au site, « monsite-revenu ») : le montant du lecteur
   *  l'emporte sur l'exemple de la page ; seul `locked` (valeur donnée par la page) l'emporte sur lui. */
  remember?: string;
  /** 2026-11-27 (défauts 43, 45) — champ qui change la réponse (date, statut, choix qui renverse le verdict) : jamais rangé
   *  dans le repli des autres données, même avec `avance`. Un champ `dateExemple` l'est d'office. */
  decisif?: boolean;
  /** 2026-11-27 (défaut 43) — date d'exemple calculée depuis aujourd'hui (jamais une date fixe déjà passée) : la valeur
   *  `def` (celle du build) est remplacée après le premier rendu par la partie voulue de « aujourd'hui moins `joursAvant` »
   *  (année, mois, jour, ou `aaaammjj` en un seul nombre). Reste une valeur d'exemple (pas une saisie).
   *  2026-11-27 (D4) : `jours` = la date en un seul nombre de jours depuis le 1970-01-01 (`DateField` des sites allemands,
   *  arbeitnehmerrechner.de, schuldnerrechner.de). */
  dateExemple?: { joursAvant: number; partie: 'a' | 'm' | 'j' | 'aaaammjj' | 'jours' };
  /** 2026-11-27 (défauts 19, 27, 47) — séparateur de milliers ; par défaut absent pour une année (entier 1900-2100 sans
   *  unité, `groupeDe`), présent sinon. */
  groupe?: boolean;
  /** 2026-11-27 (eigenanteilrechner.de) — garde le champ en liste même à 5 options au plus : choix de nombres (années,
   *  nombre d'enfants, d'yeux), où des boutons n'apportent rien. */
  liste?: boolean }
/** 2026-11-27 — ligne « Étape suivante » sous le résultat : ce que le lecteur fait maintenant, lien facultatif. */
export interface Ensuite { texte: string; lien?: [string, string] }
/** 2026-11-27 (AVANT-APRES-3 §2) — ton de la réponse : vert (favorable), ambre (à vérifier, à faire), rouge (non, expiré,
 *  hors délai). Doublé d'une pastille (« Oui », « Attention », « Non ») : jamais la couleur seule. */
export type Ton = 'favorable' | 'attention' | 'defavorable';
export interface MiniOut { head: [string, string];
  /** 2026-11-27 (D5, testeurs d'eigenanteilrechner.de : « je lis d'abord des codes ») — l'argent payé ou reçu, dans cet
   *  ordre : sous le gros chiffre (ce que la personne paie ou reçoit), l'autre partie de la somme (caisse, État,
   *  employeur), mise en valeur, puis le total ; 3 lignes au plus. Le barème et le calcul (codes, tarifs de référence,
   *  taux en %) vont dans `details`. Un avantage conditionnel se dit en argent payé (« Avec le carnet de bonus : vous
   *  payez 428 € »), pas en pourcentage. Vérifié par tests/trame-2026-11-27d.test.ts ; outil qui ne rend pas d'argent :
   *  `lignesLibres` dans la spec. */
  rows: Array<[string, string]>; note?: string;
  /** Ligne d'alerte en gras juste sous le gros chiffre : ce que le chiffre laisse de côté, ou ce qui le rend
   *  inapplicable pour cette réponse (financecertcost.com, 2026-11-09 : « la préparation, la plus grosse ligne, est cachée »). */
  alert?: string;
  /** Lien qui dépend de la réponse : [libellé, chemin] (« Not eligible? See the other route → »). Remplace le lien
   *  fixe de la spec (`cta` + `href`) pour cette réponse ; chemin en dur, sans importer le routeur côté client. */
  go?: [string, string];
  /** 2026-11-25 — repli sous le résultat : le texte de fond (étapes détaillées, lignes secondaires) va dans « Details »,
   *  les références de loi et sources datées dans « Sources » ; fermés par défaut, présents dans le HTML (indexés). */
  details?: Array<[string, string]> | string; sources?: string;
  /** 2026-11-26 — le gros chiffre est un verdict (oui/non, éligible, la procédure à suivre) : tant que les valeurs sont
   *  celles de l'exemple, il est remplacé par « Enter your own details to see the answer. » (§17.1). */
  verdict?: boolean;
  /** Pas encore de réponse (calcul impossible) : ni mention d'exemple ni résultat chiffré. */
  vide?: boolean;
  /** 2026-11-27 (défauts 23, 46 ; testeurs de visabyincome.com) — la réponse elle-même (« Non : il manque 163 € »,
   *  « Oui, éligible ») : affichée EN GROS ; `head` (le seuil, le montant) passe en ligne secondaire dessous. Un outil qui
   *  a un verdict le met ici, jamais dans une ligne grise ou une alerte qui contredirait le gros chiffre. */
  reponse?: string;
  /** 2026-11-27 (AVANT-APRES-3 §2) — ton de `reponse` ; absent : neutre (couleur du texte, sans pastille), jamais vert. */
  ton?: Ton;
  /** Étape suivante propre à cette réponse ; remplace `ensuite` de la spec. */
  ensuite?: Ensuite }
export interface MiniSpec {
  title: string; cta: string; inputs: MiniInput[];
  /** Ce que suppose l'exemple, en une phrase qui commence par « Example for… » dans la langue de la page
   *  (« Example for a 40-year-old with a £180,000 mortgage ») : remplace « Example with typical figures » dans la
   *  mention posée tant que rien n'est modifié. Fonction : reçoit les valeurs (celles de la page comprises). */
  exemple?: string | ((v: Record<string, number>) => string);
  /** `touched` : les champs que le lecteur a modifiés (testeurs naïfs du 2026-11-08). Tant qu'il est vide,
   *  le composant pose la mention d'exemple ; une spec peut aussi s'en servir pour taire un verdict
   *  (« vous êtes éligible ») tant que les chiffres sont ceux de l'exemple. */
  run: (v: Record<string, number>, touched?: Record<string, boolean>) => MiniOut;
  /** 2026-11-27 (testeurs du 26/11 : « rien ne dit quoi faire ensuite ») — étape suivante sous le résultat. Obligatoire
   *  en pratique (tests/trame-2026-11-27.test.ts) : sinon `sansEnsuite` dit pourquoi il n'y en a pas. */
  ensuite?: Ensuite; sansEnsuite?: string;
  /** 2026-11-27 (gruendungsrechner.de) — l'étape suivante suit la réponse : une réponse qui change appelle `out.ensuite`
   *  propre à cette issue. Quand la même étape vaut vraiment pour toutes les réponses, dire pourquoi ici (le test
   *  tests/trame-2026-11-27.test.ts le demande). */
  memeEnsuite?: string;
  /** 2026-11-27 (D5) — l'outil ne rend pas d'argent (date, délai, verdict) : ses `rows` ne suivent pas la règle « argent
   *  d'abord » (voir `MiniOut.rows`). Dire pourquoi ici (« dates de paiement, aucun montant »). */
  lignesLibres?: string;
}
