/**
 * État commun de MiniSim et MiniSimAutonome (2026-11-25, demande de l'éditeur : corrige la trame).
 * - Choix vide par défaut (`choisir`, valeur 0) : tant qu'un champ obligatoire est vide, pas de calcul (`attente`).
 * - Mémoire entre pages (`remember`) : relue APRÈS le premier rendu (le HTML du build reste celui des valeurs par
 *   défaut, l'hydratation ne diffère pas), écrite à chaque choix ; localStorage dans try/catch : bloqué (navigation
 *   privée), tout marche sans mémoire.
 * - Page d'un État ou d'un pays (`locked` + `defaults`) : l'outil part de la valeur de la page, qui n'écrase jamais le
 *   choix retenu ; « Change » rend le champ modifiable, « Back to Texas » reprend le choix retenu.
 * 2026-11-26 (demande de l'éditeur : corriger la factory à la source, audit points 1 et 8) :
 * - `touched` ne compte que les champs qui partaient d'une valeur d'exemple : choisir le pays ou l'État (champ
 *   `choisir`, parti vide) ne fait pas disparaître la mention, les montants sont encore ceux de l'exemple ;
 * - un appui sur un bouton rapide est retenu pour les autres pages, mais ne crée jamais de « Show your choice » sur
 *   la page d'un autre État (`retour`) : seul un choix fait dans la liste le fait ;
 * - la page d'un État (`locked`, ou `defaults` d'un champ `choisir`) garde TOUJOURS son propre calcul (`depart`) ;
 * - `remember` sert aussi pour un montant (clé commune au site, ex. « monsite-revenu ») : le montant tapé par le
 *   lecteur l'emporte sur le montant d'exemple de la page, jamais sur la valeur que la page donne (`locked`).
 * 2026-11-26 (défauts de la vague de portage, point 1) : les champs présents dans l'adresse (« /outil/?dette=30000 »,
 *   lien `data-lien-outil` qu'admet check-simulateurs) sont relus après le premier rendu (`depuisAdresse`).
 * 2026-11-27 (reproches communs des testeurs du 26/11, reports/trame-2026-11-27/ETAT-D1.md) :
 * - un choix par bouton ou par liste vaut saisie (`touched`), comme un chiffre tapé : la mention d'exemple et
 *   « Enter your own details » disparaissent au premier clic (défauts 26, 44) ; une valeur reprise de la mémoire ou de
 *   l'adresse n'en est pas une ;
 * - Oui / Non et listes de 5 options au plus : des boutons, même avec une valeur d'exemple (non enfoncés tant que le
 *   lecteur n'a pas choisi, défauts 27, 28) ;
 * - champ `decisif` (ou `dateExemple`) jamais dans le repli (défauts 43, 45) ; date d'exemple calculée depuis aujourd'hui ;
 * - `adresse` : des valeurs viennent du lien suivi (la mention ne cite plus l'exemple fixe de la spec, défaut 40) ;
 * - `annoncerSaisie` : prévient un bloc `<Exemple>` de la page, qui se replie (défauts 41, 44).
 * 2026-11-27 (défauts du correctif D vus au portage, reports/trame-2026-11-27/ETAT-D3.md) :
 * - une valeur venue de l'adresse enfonce son bouton et n'a pas de « Exemple : … » dessous (`parAdresse`) ; elle ne
 *   compte toujours pas comme saisie (le reste de la carte peut rester annoncé comme exemple) ;
 * - `liste: true` garde un choix de nombres (années, nombre d'enfants) en liste (eigenanteilrechner.de).
 * 2026-11-27 (point 51, nordicdebtcalc.com, ETAT-D4) : la mémoire ne fait pas passer un mélange pour le cas du lecteur.
 *   Les champs repris ne comptent comme saisie que si TOUS les champs à valeur d'exemple que l'outil montre viennent du
 *   lecteur (`reprisSaisis`) ; sinon le résultat reste annoncé comme exemple et les valeurs reprises sont montrées
 *   comme les siennes (bouton enfoncé, comme l'adresse).
 * 2026-11-27 (AVANT-APRES-3, validé) : le bouton de la valeur d'exemple est enfoncé dès l'arrivée (`data-par-exemple` le
 *   distingue d'un choix) ; un cas complet repris (mémoire ou adresse) est le sien (`reprises`, ligne « Vos réponses,
 *   reprises de la page précédente ») ; un cas partiel dit ses valeurs et celles de l'exemple (`originesValeurs`) ;
 *   ton de la réponse (`TONS`).
 */
import { useEffect, useMemo, useState } from 'react';
import type { MiniInput, MiniOut, MiniSpec, Ton } from './mini-types';
import { resultatExemple } from './libelles-trame';

const lire = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k: string, x: number | null) => { try { if (x !== null) localStorage.setItem(k, String(x)); else localStorage.removeItem(k); } catch { /* stockage bloqué : rien retenu */ } };
/** Valeur retenue utilisable pour ce champ (option existante non vide, ou nombre positif).
 *  D9 : 0 est une valeur pour une option « 0 » réelle (le « Non » d'un Oui / Non) ; pour un chiffre ou un `choisir`,
 *  0 reste le champ vide (rien à reprendre). */
export function valeurRetenue(i: MiniInput, brut: string | null): number | undefined {
  const x = Number(brut);
  if (!brut?.trim() || !Number.isFinite(x) || (x === 0 && (!i.options || !!i.choisir))) return undefined;
  if (i.options && !i.options.some((o) => o.value === String(x))) return undefined;
  return x;
}
/** Options d'un champ, avec l'option vide « Choose your state » en tête quand `choisir` est donné. */
export const optionsDe = (i: MiniInput) => (i.options && i.choisir && !i.options.some((o) => o.value === '0') ? [{ value: '0', label: i.choisir }, ...i.options] : i.options);

/** Valeurs retenues à reprendre sur cette page : jamais un champ que la page donne (`locked`), jamais l'État ou le
 *  pays d'une page (`defaults` d'un champ `choisir`) ; un montant retenu l'emporte sur le montant d'exemple. */
export function depart(inputs: MiniInput[], retenu: Record<string, number>, defaults: Record<string, number> = {}, locked: string[] = []): Record<string, number> {
  return Object.fromEntries(inputs.filter((i) => retenu[i.id] !== undefined && !locked.includes(i.id) && (defaults[i.id] === undefined || !i.choisir)).map((i) => [i.id, retenu[i.id]]));
}
/** Mémoire lue pour ces champs : valeur retenue et origine (bouton rapide ou choix dans la liste). */
export function lireMemoire(inputs: MiniInput[]): { retenu: Record<string, number>; rapide: Record<string, boolean> } {
  const retenu: Record<string, number> = {}, rapide: Record<string, boolean> = {};
  for (const i of inputs) { if (i.remember) { const x = valeurRetenue(i, lire(i.remember)); if (x !== undefined) { retenu[i.id] = x; rapide[i.id] = lire(`${i.remember}-rapide`) === '1'; } } }
  return { retenu, rapide };
}
/** Retient un choix ; `parRapide` : venu d'un bouton rapide (retenu, mais sans « Show your choice » ailleurs). */
export function ecrireChoix(i: MiniInput | undefined, x: number | null, parRapide = false) {
  if (!i?.remember) return;
  ecrire(i.remember, x); ecrire(`${i.remember}-rapide`, x !== null && parRapide ? 1 : null);
}
/** « Show your choice: Florida » : seulement un choix fait dans la liste, différent de la valeur montrée. */
export const retourPropose = (retenu: Record<string, number>, rapide: Record<string, boolean>, v: Record<string, number>, id: string) =>
  (retenu[id] !== undefined && retenu[id] !== v[id] && !rapide[id] ? retenu[id] : undefined);
/** Un champ parti vide (`choisir`) n'a pas de valeur d'exemple : le choisir ne rend pas le résultat « le sien ». */
const exemplaire = (i?: MiniInput) => !!i && !i.choisir;

/** Valeurs données par l'adresse (lien `data-lien-outil` d'une autre page, §9.3) : elles l'emportent sur la mémoire et
 *  sur l'exemple, jamais sur un champ que la page donne (`locked`). Ce n'est pas une saisie du lecteur : la mention
 *  d'exemple reste, rien n'est retenu. Une valeur invalide (option absente, 0, texte) est ignorée. */
export function depuisAdresse(inputs: MiniInput[], search: string, locked: string[] = []): Record<string, number> {
  const q = new URLSearchParams(search);
  return Object.fromEntries(inputs.filter((i) => !locked.includes(i.id)).flatMap((i) => { const x = valeurRetenue(i, q.get(i.id)); return x === undefined ? [] : [[i.id, x]]; }));
}

/** Champs repris de la mémoire qui comptent comme saisie (point 51 : « 5 253 kr » affiché comme le résultat du lecteur
 *  avec SON salaire et le loyer, les enfants de l'exemple). Tous si chaque champ à valeur d'exemple montré par l'outil
 *  (ni `choisir`, ni donné par la page, ni caché par `showIf`) vient du lecteur (mémoire ou adresse) ; aucun sinon.
 *  AVANT-APRES-3 §3 : dans un cas complet, les valeurs de l'adresse comptent aussi (tout est au lecteur, pas de mention). */
export function reprisSaisis(inputs: MiniInput[], v: Record<string, number>, repris: Record<string, number>, adresse: Record<string, number> = {}, locked: string[] = []): string[] {
  const duLecteur = (i: MiniInput) => repris[i.id] !== undefined || adresse[i.id] !== undefined;
  const manque = inputs.some((i) => exemplaire(i) && !locked.includes(i.id) && (!i.showIf || i.showIf(v)) && !duLecteur(i));
  return manque ? [] : inputs.filter((i) => duLecteur(i) && exemplaire(i)).map((i) => i.id);
}

/** Choix décisif (`choisir`, sans valeur d'avance) de 5 options au plus : des boutons, pas une liste (2026-11-26 :
 *  métier ou statut dans une liste réglée d'avance passaient inaperçus). */
export const enBoutons = (i: MiniInput) => !!(i.options && i.options.length <= 5 && !i.liste);
/** Valeur que le lecteur a choisie : saisie (`touched`), champ parti vide (`choisir`) rempli, ou valeur venue de
 *  l'ADRESSE (`parAdresse`, lien d'outil « ?champ=valeur ») : c'est son choix fait à la page d'avant (2026-11-27,
 *  gruendungsrechner.de : « Beispiel: 2 » sous la réponse reprise faisait douter les 3 testeurs). */
export const valeurDuLecteur = (i: MiniInput, touched: Record<string, boolean>, parAdresse: Record<string, boolean> = {}) =>
  !!i.choisir || !!touched[i.id] || !!parAdresse[i.id];
/** AVANT-APRES-3 §1 : le bouton de la valeur montrée est enfoncé, valeur d'exemple comprise (on voit avec quoi le résultat
 *  est calculé) ; un bouton enfoncé qui n'est pas une `valeurDuLecteur` porte `data-par-exemple`. */
export const choixPresse = (i: MiniInput, v: Record<string, number>, valeur: string) => String(v[i.id]) === valeur;
/** Un bouton de la carte est enfoncé par l'exemple (hors repli) : un verdict d'exemple se montre alors, sous la mention
 *  (le bouton enfoncé dit avec quoi il est calculé) ; sans lui, le verdict reste tu (§17.1). */
export const boutonExemple = (champs: MiniInput[], touched: Record<string, boolean>, parAdresse: Record<string, boolean>) =>
  champs.some((i) => enBoutons(i) && !dansRepli(i) && !valeurDuLecteur(i, touched, parAdresse));
/** AVANT-APRES-3 §3 : d'où viennent les valeurs à valeur d'exemple de la carte. `null` : le lecteur a saisi ici (aucune
 *  ligne) ; `siens` vide : tout est l'exemple (mention d'exemple) ; `exemples` vide : tout est repris (`reprises`). */
export function originesValeurs(champs: MiniInput[], touched: Record<string, boolean>, reprises: string[], parLecteur: Record<string, boolean>): { siens: MiniInput[]; exemples: MiniInput[] } | null {
  if (!reprises.length && !resultatExemple(touched)) return null;
  const ex = champs.filter(exemplaire), sien = (i: MiniInput) => reprises.includes(i.id) || !!parLecteur[i.id];
  // D9 : un choix `choisir` repris (adresse, mémoire) est aussi le sien, dit à côté des valeurs d'exemple de la carte.
  const dits = ex.length ? champs.filter((i) => exemplaire(i) || sien(i)) : ex;
  return { siens: dits.filter(sien), exemples: dits.filter((i) => !sien(i)) };
}
/** Couleurs des tons (AVANT-APRES-3 §2), en hex : les sites n'ont pas tous la palette verte / ambre / rouge de Tailwind.
 *  Texte ≥ 7:1 sur blanc, ≥ 4,5:1 sur les fonds du résultat et de la pastille (tests/trame-2026-11-27f.test.ts). */
export const TONS: Record<Ton, { texte: string; fond: string }> = {
  favorable: { texte: '#166534', fond: '#dcfce7' }, attention: { texte: '#92400e', fond: '#fef3c7' }, defavorable: { texte: '#991b1b', fond: '#fee2e2' },
};
/** Champ rangé dans le repli des autres données : `avance`, jamais s'il est décisif (date, statut, défauts 43, 45). */
export const dansRepli = (i: MiniInput) => !!i.avance && !i.decisif && !i.dateExemple;
/** Séparateur de milliers : absent pour une année (entier 1900-2100 sans unité ni décimales), sauf `groupe` donné. */
export const groupeDe = (i: MiniInput) => i.groupe ?? !(!i.unit && !i.decimals && Number.isInteger(i.def) && i.def >= 1900 && i.def <= 2100);
/** Valeur d'un champ `dateExemple` pour ce jour : aujourd'hui moins `joursAvant` (heure locale du lecteur). */
export function dateDuJour(i: MiniInput, aujourdhui = new Date()): number | undefined {
  if (!i.dateExemple) return undefined;
  const d = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate() - i.dateExemple.joursAvant);
  const a = d.getFullYear(), m = d.getMonth() + 1, j = d.getDate();
  return { a, m, j, aaaammjj: a * 10000 + m * 100 + j, jours: Date.UTC(a, m - 1, j) / 86_400_000 }[i.dateExemple.partie];
}
/** Gros chiffre ou réponse en gros sans mot coupé (défaut 42, « Einzelunternehme / n ») : la plus grande taille, à partir
 *  de `depart`, où le mot le plus long tient sur une ligne d'une carte de téléphone.
 *  2026-11-27 (point 48, « pro-grammes ») : plus de `hyphens-auto` sur ces titres, la ligne se coupe entre les mots.
 *  2026-11-27 (point 50, arbeitnehmerrechner.de) : « Kündigungsschutzgesetz » (22 signes) débordait en text-xl avec
 *  0,6 em par signe sur 300 px. Mesure prudente : carte de 260 px (téléphone de 360 px), 0,68 em par signe en gras
 *  (ü, m, w, majuscules) ; la taille descend jusqu'à text-xs plutôt que de couper le mot (`TAILLES_PX`). Un mot de plus
 *  de 31 signes peut encore se couper (`overflow-wrap: break-word`, dernier recours contre le débordement). */
export const LARGEUR_TITRE = 260, SIGNE_EM = 0.68;
export const TAILLES_PX = [['text-4xl', 36], ['text-3xl', 30], ['text-2xl', 24], ['text-xl', 20], ['text-lg', 18], ['text-base', 16], ['text-sm', 14], ['text-xs', 12]] as const;
export function tailleTitre(texte: string, depart: 'text-4xl' | 'text-3xl' | 'text-2xl' = 'text-3xl'): string {
  const mot = Math.max(0, ...texte.split(/[\s-]+/).map((m) => [...m].length));
  const t = TAILLES_PX.slice(TAILLES_PX.findIndex(([c]) => c === depart));
  return (t.find(([, px]) => mot * SIGNE_EM * px <= LARGEUR_TITRE) ?? t[t.length - 1])[0];
}
/** Ce que suppose l'exemple, tel qu'affiché : une phrase fixe (page ou spec) n'est plus dite quand des valeurs viennent de
 *  l'adresse (elle contredirait l'écran, défaut 40) ; une fonction des valeurs l'est toujours. */
export function supposeAffiche(page: string | undefined, spec: MiniSpec['exemple'], v: Record<string, number>, parAdresse: boolean): string | undefined {
  if (parAdresse) return typeof spec === 'function' && !page ? spec(v)?.trim() || undefined : undefined;
  const t = page ?? (typeof spec === 'function' ? spec(v) : spec);
  return t?.trim() || undefined;
}
/** Un choix du lecteur (chiffre tapé, bouton, liste, bouton rapide) compte comme saisie, champ `choisir` compris. */
export const marquerSaisi = (o: Record<string, boolean>, id: string) => (o[id] ? o : { ...o, [id]: true });
/** Le lecteur a saisi ou choisi : un bloc `<Exemple>` de la page (Exemple.astro) se replie ; un exemple gardé dans le
 *  paragraphe (`<Exemple enLigne>`, exempleEnLigne) est caché ici même, sans script de page (D4, point 51). */
export const annoncerSaisie = (kind: string) => {
  try { window.dispatchEvent(new CustomEvent('trame:saisie', { detail: { kind } })); } catch { /* hors navigateur */ }
  try { document.querySelectorAll<HTMLElement>('[data-exemple-texte]').forEach((s) => { if (!s.dataset.exempleTexte || s.dataset.exempleTexte === kind) s.hidden = true; }); } catch { /* hors navigateur */ }
};

interface Opts { defaults?: Record<string, number>; locked?: string[]; saisiParLeLecteur?: boolean }

export function useMiniEtat(spec: MiniSpec, { defaults = {}, locked = [], saisiParLeLecteur = false }: Opts) {
  const [v, setV] = useState<Record<string, number>>(() => Object.fromEntries(spec.inputs.map((i) => [i.id, defaults[i.id] ?? i.def])));
  const [touched, setTouched] = useState<Record<string, boolean>>(() => (saisiParLeLecteur ? Object.fromEntries(spec.inputs.map((i) => [i.id, true])) : {}));
  const [libres, setLibres] = useState<string[]>([]);
  const [retenu, setRetenu] = useState<Record<string, number>>({});
  const [rapide, setParRapide] = useState<Record<string, boolean>>({});
  const [parAdresse, setParAdresse] = useState<Record<string, boolean>>({});
  const [parMemoire, setParMemoire] = useState<Record<string, boolean>>({});
  const [reprises, setReprises] = useState<string[]>([]);
  const fixe = (id: string) => locked.includes(id) && !libres.includes(id);
  useEffect(() => {
    const { retenu: r, rapide: rp } = lireMemoire(spec.inputs);
    setRetenu(r); setParRapide(rp);
    const repris = depart(spec.inputs, r, defaults, locked);
    const adresse = depuisAdresse(spec.inputs, window.location.search, locked);
    setParAdresse(Object.fromEntries(Object.keys(adresse).map((id) => [id, true])));
    const dates = Object.fromEntries(spec.inputs.flatMap((i) => { const x = dateDuJour(i); return x === undefined || defaults[i.id] !== undefined || locked.includes(i.id) ? [] : [[i.id, x]]; }));
    if (Object.keys(repris).length || Object.keys(adresse).length || Object.keys(dates).length) {
      const v0 = { ...Object.fromEntries(spec.inputs.map((i) => [i.id, defaults[i.id] ?? i.def])), ...dates, ...repris, ...adresse };
      const saisis = reprisSaisis(spec.inputs, v0, repris, adresse, locked);
      setV((o) => ({ ...o, ...dates, ...repris, ...adresse }));
      setTouched((o) => ({ ...o, ...Object.fromEntries(saisis.map((id) => [id, true])) }));
      setReprises(saisis);
      // Cas incomplet : les valeurs reprises restent les siennes à l'écran (bouton enfoncé), pas une saisie.
      setParMemoire(Object.fromEntries(Object.keys(repris).filter((id) => !saisis.includes(id)).map((id) => [id, true])));
    }
  }, [spec]); // eslint-disable-line react-hooks/exhaustive-deps
  const choisirValeur = (id: string, x: number, parRapide: boolean) => {
    const i = spec.inputs.find((n) => n.id === id);
    setV((o) => ({ ...o, [id]: x }));
    setTouched((o) => marquerSaisi(o, id)); // un clic vaut saisie (2026-11-27)
    setReprises([]); // saisi ici : plus « reprises de la page précédente »
    if (i?.remember) { ecrireChoix(i, x, parRapide); setRetenu((o) => ({ ...o, [id]: x })); setParRapide((o) => ({ ...o, [id]: parRapide })); }
  };
  const set = (id: string) => (x: number) => choisirValeur(id, x, false);
  /** Bouton rapide (« Texas ») : retenu pour les autres pages, sans « Show your choice » ailleurs. */
  const setRapide = (id: string) => (x: number) => choisirValeur(id, x, true);
  /** Valeur retenue à proposer (« Show your choice: Florida ») sur une page qui donne une autre valeur. */
  const retour = (id: string) => retourPropose(retenu, rapide, v, id);
  const debloquer = (id: string) => setLibres((o) => [...o, id]);
  const oublier = () => {
    for (const i of spec.inputs) ecrireChoix(i, null);
    setRetenu({}); setParRapide({}); setParMemoire({}); setReprises([]);
    setV((o) => ({ ...o, ...Object.fromEntries(spec.inputs.filter((i) => i.remember && !fixe(i.id)).map((i) => [i.id, defaults[i.id] ?? i.def])) }));
    setTouched({});
  };
  const visibles = spec.inputs.filter((i) => !fixe(i.id) && (!i.showIf || i.showIf(v)));
  const fixes = spec.inputs.filter((i) => fixe(i.id));
  const attente = visibles.find((i) => i.choisir && !v[i.id]);
  const out: MiniOut | null = useMemo(() => (attente ? null : spec.run(v, touched)), [v, spec, touched, attente?.id]);
  const memoire = spec.inputs.some((i) => i.remember && retenu[i.id] !== undefined && retenu[i.id] === v[i.id] && !fixe(i.id));
  const adresse = Object.keys(parAdresse).length > 0;
  // `parAdresse` rendu = valeurs du lecteur non saisies ici : adresse, et mémoire d'un cas incomplet (point 51).
  return { v, touched, set, setRapide, out, visibles, fixes, avances: visibles.filter(dansRepli), attente, retenu, retour, debloquer, oublier, memoire, adresse, parAdresse: { ...parMemoire, ...parAdresse }, reprises };
}
