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
 */
import { useEffect, useMemo, useState } from 'react';
import type { MiniInput, MiniOut, MiniSpec } from './mini-types';

const lire = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k: string, x: number | null) => { try { if (x) localStorage.setItem(k, String(x)); else localStorage.removeItem(k); } catch { /* stockage bloqué : rien retenu */ } };
/** Valeur retenue utilisable pour ce champ (option existante non vide, ou nombre positif). */
export function valeurRetenue(i: MiniInput, brut: string | null): number | undefined {
  const x = Number(brut);
  if (!brut || !Number.isFinite(x) || x === 0) return undefined;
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
  ecrire(i.remember, x); ecrire(`${i.remember}-rapide`, x && parRapide ? 1 : null);
}
/** « Show your choice: Florida » : seulement un choix fait dans la liste, différent de la valeur montrée. */
export const retourPropose = (retenu: Record<string, number>, rapide: Record<string, boolean>, v: Record<string, number>, id: string) =>
  (retenu[id] !== undefined && retenu[id] !== v[id] && !rapide[id] ? retenu[id] : undefined);
/** Un champ parti vide (`choisir`) n'a pas de valeur d'exemple : le choisir ne rend pas le résultat « le sien ». */
const exemplaire = (i?: MiniInput) => !!i && !i.choisir;

/** Choix décisif (`choisir`, sans valeur d'avance) de 5 options au plus : des boutons, pas une liste (2026-11-26 :
 *  métier ou statut dans une liste réglée d'avance passaient inaperçus). */
export const enBoutons = (i: MiniInput) => !!(i.choisir && i.options && i.options.length <= 5);

interface Opts { defaults?: Record<string, number>; locked?: string[]; saisiParLeLecteur?: boolean }

export function useMiniEtat(spec: MiniSpec, { defaults = {}, locked = [], saisiParLeLecteur = false }: Opts) {
  const [v, setV] = useState<Record<string, number>>(() => Object.fromEntries(spec.inputs.map((i) => [i.id, defaults[i.id] ?? i.def])));
  const [touched, setTouched] = useState<Record<string, boolean>>(() => (saisiParLeLecteur ? Object.fromEntries(spec.inputs.map((i) => [i.id, true])) : {}));
  const [libres, setLibres] = useState<string[]>([]);
  const [retenu, setRetenu] = useState<Record<string, number>>({});
  const [rapide, setParRapide] = useState<Record<string, boolean>>({});
  const fixe = (id: string) => locked.includes(id) && !libres.includes(id);
  useEffect(() => {
    const { retenu: r, rapide: rp } = lireMemoire(spec.inputs);
    setRetenu(r); setParRapide(rp);
    const repris = depart(spec.inputs, r, defaults, locked);
    if (Object.keys(repris).length) {
      setV((o) => ({ ...o, ...repris }));
      setTouched((o) => ({ ...o, ...Object.fromEntries(spec.inputs.filter((i) => repris[i.id] !== undefined && exemplaire(i)).map((i) => [i.id, true])) }));
    }
  }, [spec]); // eslint-disable-line react-hooks/exhaustive-deps
  const choisirValeur = (id: string, x: number, parRapide: boolean) => {
    const i = spec.inputs.find((n) => n.id === id);
    setV((o) => ({ ...o, [id]: x }));
    if (exemplaire(i)) setTouched((o) => (o[id] ? o : { ...o, [id]: true }));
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
    setRetenu({}); setParRapide({});
    setV((o) => ({ ...o, ...Object.fromEntries(spec.inputs.filter((i) => i.remember && !fixe(i.id)).map((i) => [i.id, defaults[i.id] ?? i.def])) }));
    setTouched({});
  };
  const visibles = spec.inputs.filter((i) => !fixe(i.id) && (!i.showIf || i.showIf(v)));
  const fixes = spec.inputs.filter((i) => fixe(i.id));
  const attente = visibles.find((i) => i.choisir && !v[i.id]);
  const out: MiniOut | null = useMemo(() => (attente ? null : spec.run(v, touched)), [v, spec, touched, attente?.id]);
  const memoire = spec.inputs.some((i) => i.remember && retenu[i.id] !== undefined && retenu[i.id] === v[i.id] && !fixe(i.id));
  return { v, touched, set, setRapide, out, visibles, fixes, avances: visibles.filter((i) => i.avance), attente, retenu, retour, debloquer, oublier, memoire };
}
