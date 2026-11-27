/**
 * 2026-11-26 (défauts relevés pendant la vague de portage, reports/trame-2026-11-26/DEFAUTS-A-CORRIGER.md) :
 *  1. l'outil lit les champs de l'adresse (lien `data-lien-outil` « /outil/?dette=30000 ») ;
 *  8. boutons de choix et boutons rapides portent leur valeur (gestes des captures) ;
 * 10. le repli du texte de fond ne se lit pas comme un doublon de « lire la suite » ;
 * 11. libellé de la mémoire rassurant, posé avec le résultat ;
 * 12. ligne de rappel : comportement testé dans trame-2026-11-26.test.ts (plus la chaîne du code) ;
 * 14. au plus 6 boutons rapides ; chaque spec part de params.exemple (2026-11-27 : valeurs non numériques, clé
 *     « <kind>.<champ> », champ `choisir` à 0, voir horsExemple).
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LIBELLES_TRAME } from '../src/lib/libelles-trame';
import { depuisAdresse } from '../src/lib/mini-etat';
import type { MiniInput, MiniSpec } from '../src/lib/mini-types';

const ETATS = ['Texas', 'Ohio', 'Florida', 'Iowa', 'Utah', 'Maine', 'Idaho', 'Kansas'].map((label, i) => ({ value: String(i + 1), label }));
const ST: MiniInput = { id: 'st', label: 'Your state', def: 0, options: ETATS, choisir: 'Choose your state', rapides: ['1', '2', '3', '4', '5', '6', '7', '8'] };
const DETTE: MiniInput = { id: 'dette', label: 'Debt', def: 12000, unit: '$' };
const spec: { courant: MiniSpec | null } = { courant: null };
afterEach(() => { spec.courant = null; });
vi.mock('../src/lib/mini-specs', async (orig) => ({
  ...(await orig<object>()),
  getSpec: () => spec.courant ?? ({ title: 'T', cta: '', inputs: [ST, DETTE], run: () => ({ head: ['Route', 'X'] as [string, string], rows: [] }) }),
}));
const { default: MiniSim } = await import('../src/components/calc/MiniSim');
const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');
const src = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');

describe('1. l’outil lit l’adresse', () => {
  it('champ présent dans l’adresse → valeur reprise ; option absente, 0, texte → ignorés ; champ donné par la page → jamais', () => {
    expect(depuisAdresse([ST, DETTE], '?dette=30000&st=3')).toEqual({ dette: 30000, st: 3 });
    expect(depuisAdresse([ST, DETTE], '?dette=abc&st=99')).toEqual({});
    expect(depuisAdresse([ST, DETTE], '?dette=0')).toEqual({});
    expect(depuisAdresse([ST, DETTE], '?dette=30000&st=3', ['st'])).toEqual({ dette: 30000 });
    expect(depuisAdresse([ST, DETTE], '')).toEqual({});
  });
  it('relu par l’état commun (MiniSim et MiniSimAutonome), après le premier rendu', () => {
    const m = src('lib/mini-etat.ts');
    expect(m.slice(m.indexOf('useEffect('), m.indexOf('}, [spec]'))).toContain('depuisAdresse(spec.inputs, window.location.search, locked)');
  });
});

describe('8. boutons qui portent leur valeur (gestes des captures)', () => {
  it('[data-boutons] button[data-choix=…] et [data-rapide=…]', () => {
    const statut: MiniInput = { id: 'statut', label: 'You are', def: 0, choisir: 'Choose', options: [{ value: '1', label: 'Employee' }, { value: '2', label: 'Self-employed' }] };
    spec.courant = { title: 'T', cta: '', inputs: [statut, DETTE], run: () => ({ head: ['Tax', '$1'], rows: [] }) };
    for (const C of [MiniSim, MiniSimAutonome]) expect(renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en' }))).toContain('data-choix="2"');
    spec.courant = null;
    for (const C of [MiniSim, MiniSimAutonome]) expect(renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en' }))).toContain('data-rapide="3"');
  });
});

describe('14. au plus 6 boutons rapides', () => {
  it('8 rapides dans la spec → 6 boutons', () => {
    for (const C of [MiniSim, MiniSimAutonome]) expect(renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en' })).match(/data-rapide=/g)).toHaveLength(6);
  });
});

describe('10. « lire la suite » (Clamp) et texte de fond (Fond) ne se lisent pas comme le même repli', () => {
  it('dans chaque langue, les deux libellés ne commencent ni ne finissent pareil', () => {
    for (const [code, l] of Object.entries(LIBELLES_TRAME)) {
      const a = l.lireTout.toLowerCase(), b = l.fond.toLowerCase();
      expect(a.split(/\s+/)[0], code).not.toBe(b.split(/\s+/)[0]);
      expect(a.slice(0, 2), code).not.toBe(b.slice(0, 2));
      expect(a.slice(-3), code).not.toBe(b.slice(-3)); // chinois, japonais, coréen : même verbe final
    }
  });
});

describe('11. mémoire : rien d’inquiétant, posée avec le résultat', () => {
  it('le libellé dit que rien ne quitte l’appareil (plus « This device remembers »)', () => {
    expect(LIBELLES_TRAME.en.memoire).not.toMatch(/remembers/);
    expect(LIBELLES_TRAME.en.memoire).toMatch(/never sent/);
    for (const l of Object.values(LIBELLES_TRAME)) expect(l.memoire.length).toBeGreaterThan(20);
  });
  it('la ligne data-memoire est dans la carte du résultat (aria-live), pas sous les champs', () => {
    for (const f of ['components/calc/MiniSim.tsx', 'components/calc/MiniSimAutonome.tsx']) {
      const s = src(f);
      expect(s.indexOf('data-memoire'), f).toBeGreaterThan(s.indexOf('aria-live'));
    }
  });
});

/** Champs dont la valeur de départ n'est pas celle du personnage d'exemple du site (params.exemple.valeurs).
 *  2026-11-27 (points 36, 49 ; arbeitnehmerrechner, schuldnerrechner, calcoloquinto, eigenanteilrechner) :
 *  - clé « <kind>.<champ> » prioritaire sur « <champ> » : même identifiant, valeur propre à un outil ;
 *  - valeur non numérique (date ISO, Land en lettres) : hors comparaison (le champ la tient sous une autre forme) ;
 *  - champ `choisir` parti à 0 : vide par construction, jamais comparé. */
function horsExemple(kinds: string[], spec: (k: string, l: string) => MiniSpec, langues: string[], valeurs: Record<string, unknown>) {
  const fautes: string[] = [];
  for (const k of kinds) for (const l of langues) {
    let s: MiniSpec; try { s = spec(k, l); } catch { continue; }  // langue sans ce sujet
    for (const i of s.inputs) {
      const cle = `${k}.${i.id}` in valeurs ? `${k}.${i.id}` : i.id, x = valeurs[cle];
      if (typeof x !== 'number' || (i.choisir && i.def === 0)) continue;
      if (i.def !== x) fautes.push(`${k}.${i.id} (${l}) : def ${i.def} ≠ params.exemple.valeurs.${cle} = ${x}`);
    }
  }
  return fautes;
}
describe('14. chaque spec part de params.exemple', () => {
  it('cas témoin : un champ qui part d’une autre valeur est signalé', () => {
    const s = (): MiniSpec => ({ title: 'T', cta: '', inputs: [DETTE, ST], run: () => ({ head: ['', ''], rows: [] }) });
    expect(horsExemple(['k'], s, ['en'], { dette: 12000 })).toEqual([]);
    expect(horsExemple(['k'], s, ['en'], { dette: 30000 })).toHaveLength(1);
  });
  it('cas témoins (2026-11-27) : date ISO et texte ignorés, clé <kind>.<champ>, champ `choisir` à 0', () => {
    const DATE: MiniInput = { id: 'date', label: 'Date', def: 20470 };
    const s = (): MiniSpec => ({ title: 'T', cta: '', inputs: [DETTE, ST, DATE], run: () => ({ head: ['', ''], rows: [] }) });
    expect(horsExemple(['k'], s, ['en'], { date: '2026-01-15', st: 'HH' })).toEqual([]);
    expect(horsExemple(['k'], s, ['en'], { st: 3 })).toEqual([]);
    expect(horsExemple(['k', 'j'], s, ['en'], { dette: 30000, 'k.dette': 12000, 'j.dette': 12000 })).toEqual([]);
    expect(horsExemple(['k', 'j'], s, ['en'], { dette: 12000, 'j.dette': 5000 })).toEqual(['j.dette (en) : def 12000 ≠ params.exemple.valeurs.j.dette = 5000']);
  });
  it('specs du site : def = params.exemple.valeurs.<champ>', async () => {
    const m = await vi.importActual<{ getSpec: (k: string, l: string) => MiniSpec; KINDS?: () => string[] }>('../src/lib/mini-specs');
    const P = (await import('../src/data/params-2026.json')).default as unknown as { exemple?: { valeurs?: Record<string, unknown> } };
    const { LANG_TAGS } = await import('../src/data/site-config');
    // Site d'avant le 2026-11-26 : mini-specs sans KINDS → ajouter `export const KINDS = () => Object.keys(SPECS);`.
    expect(m.KINDS, 'src/lib/mini-specs.ts : exporter KINDS').toBeTypeOf('function');
    expect(horsExemple(m.KINDS!(), m.getSpec, Object.keys(LANG_TAGS), P.exemple?.valeurs ?? {}), 'partir de P.exemple.valeurs (§9.3)').toEqual([]);
  });
});
