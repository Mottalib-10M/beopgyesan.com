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
  remember?: string }
export interface MiniOut { head: [string, string]; rows: Array<[string, string]>; note?: string;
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
  vide?: boolean }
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
}
