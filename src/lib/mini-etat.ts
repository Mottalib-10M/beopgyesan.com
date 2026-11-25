/**
 * État commun de MiniSim et MiniSimAutonome (2026-11-25, demande de l'éditeur : corrige la trame).
 * - Choix vide par défaut (`choisir`, valeur 0) : tant qu'un champ obligatoire est vide, pas de calcul (`attente`).
 * - Mémoire entre pages (`remember`) : relue APRÈS le premier rendu (le HTML du build reste celui des valeurs par
 *   défaut, l'hydratation ne diffère pas), écrite à chaque choix ; localStorage dans try/catch : bloqué (navigation
 *   privée), tout marche sans mémoire.
 * - Page d'un État ou d'un pays (`locked` + `defaults`) : l'outil part de la valeur de la page, qui n'écrase jamais le
 *   choix retenu ; « Change » rend le champ modifiable, « Back to Texas » reprend le choix retenu.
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

interface Opts { defaults?: Record<string, number>; locked?: string[]; saisiParLeLecteur?: boolean }

export function useMiniEtat(spec: MiniSpec, { defaults = {}, locked = [], saisiParLeLecteur = false }: Opts) {
  const [v, setV] = useState<Record<string, number>>(() => Object.fromEntries(spec.inputs.map((i) => [i.id, defaults[i.id] ?? i.def])));
  const [touched, setTouched] = useState<Record<string, boolean>>(() => (saisiParLeLecteur ? Object.fromEntries(spec.inputs.map((i) => [i.id, true])) : {}));
  const [libres, setLibres] = useState<string[]>([]);
  const [retenu, setRetenu] = useState<Record<string, number>>({});
  const fixe = (id: string) => locked.includes(id) && !libres.includes(id);
  useEffect(() => {
    const r: Record<string, number> = {};
    for (const i of spec.inputs) { if (i.remember) { const x = valeurRetenue(i, lire(i.remember)); if (x !== undefined) r[i.id] = x; } }
    setRetenu(r);
    // La page qui donne la valeur (État de la page) l'emporte ; ailleurs, le choix retenu devient celui du lecteur.
    const repris = Object.entries(r).filter(([id]) => defaults[id] === undefined && !locked.includes(id));
    if (repris.length) { setV((o) => ({ ...o, ...Object.fromEntries(repris) })); setTouched((o) => ({ ...o, ...Object.fromEntries(repris.map(([id]) => [id, true])) })); }
  }, [spec]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (id: string) => (x: number) => {
    setV((o) => ({ ...o, [id]: x })); setTouched((o) => (o[id] ? o : { ...o, [id]: true }));
    const k = spec.inputs.find((i) => i.id === id)?.remember;
    if (k) { ecrire(k, x); setRetenu((o) => ({ ...o, [id]: x })); }
  };
  const debloquer = (id: string) => setLibres((o) => [...o, id]);
  const oublier = () => {
    for (const i of spec.inputs) if (i.remember) ecrire(i.remember, null);
    setRetenu({});
    setV((o) => ({ ...o, ...Object.fromEntries(spec.inputs.filter((i) => i.remember && !fixe(i.id)).map((i) => [i.id, defaults[i.id] ?? i.def])) }));
    setTouched({});
  };
  const visibles = spec.inputs.filter((i) => !fixe(i.id) && (!i.showIf || i.showIf(v)));
  const fixes = spec.inputs.filter((i) => fixe(i.id));
  const attente = visibles.find((i) => i.choisir && !v[i.id]);
  const out: MiniOut | null = useMemo(() => (attente ? null : spec.run(v, touched)), [v, spec, touched, attente?.id]);
  const memoire = spec.inputs.some((i) => i.remember && retenu[i.id] && touched[i.id]);
  return { v, touched, set, out, visibles, fixes, avances: visibles.filter((i) => i.avance), attente, retenu, debloquer, oublier, memoire };
}
