/**
 * 2026-11-27 (soir) — défauts du correctif D lui-même, vus au portage dans 5 sites (points 48, 49 de
 * reports/trame-2026-11-26/DEFAUTS-A-CORRIGER.md ; reports/trame-2026-11-27/ETAT-D3.md) :
 *  1. une valeur venue de l'adresse est le choix du lecteur : bouton enfoncé, pas de « Exemple : … » dessous ;
 *  2. `liste: true` garde un choix de nombres en liste ;
 *  4. PageLayout : prop `hero` (H1) ;
 *  5. « X: Y » sans second deux-points ; gros titre sans césure au milieu d'un mot.
 * (3 : trame-2026-11-26c.test.ts ; 8 : trame-2026-11-27.test.ts ; 6 : tests/unitaires/legal.sh de la factory.)
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { libelleDp } from '../src/lib/libelles-trame';
import { choixPresse, enBoutons, valeurDuLecteur } from '../src/lib/mini-etat';
import type { MiniInput, MiniSpec } from '../src/lib/mini-types';

const NON_OUI = [{ value: '1', label: 'No' }, { value: '2', label: 'Yes' }];
const MARIE: MiniInput = { id: 'mar', label: 'Married?', def: 1, options: NON_OUI };
const ANNEE: MiniInput = { id: 'an', label: 'Year', def: 2026, options: ['2024', '2025', '2026'].map((x) => ({ value: x, label: x })) };
const spec: { courant: MiniSpec | null } = { courant: null };
afterEach(() => { spec.courant = null; });
vi.mock('../src/lib/mini-specs', async (orig) => ({ ...(await orig<object>()), getSpec: () => spec.courant! }));
const { default: MiniSim } = await import('../src/components/calc/MiniSim');
const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');
const { Head } = await import('../src/components/calc/kit');
const src = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
const rendu = (C: typeof MiniSim, p: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en', ...p }));
const DEUX = [MiniSim, MiniSimAutonome];

describe('1. valeur venue de l’adresse = choix du lecteur', () => {
  it('bouton enfoncé, sans « Exemple : … », sans compter comme saisie', () => {
    // 27f (AVANT-APRES-3 §1) : la valeur montrée est toujours enfoncée ; l'adresse la fait « du lecteur » (pas `data-par-exemple`).
    expect(choixPresse(MARIE, { mar: 2 }, '2')).toBe(true);
    expect(choixPresse(MARIE, { mar: 2 }, '1')).toBe(false);
    expect(valeurDuLecteur(MARIE, {}, { mar: true })).toBe(true);
    expect(valeurDuLecteur(MARIE, {}, { autre: true })).toBe(false);
  });
  it('les deux composants passent `parAdresse` au bouton (`data-par-exemple`) ; plus de ligne « Exemple : … » (27f)', () => {
    for (const f of ['components/calc/MiniSim.tsx', 'components/calc/MiniSimAutonome.tsx']) {
      const s = src(f);
      expect(s, f).toContain('ex = oui && !valeurDuLecteur(i, touched, parAdresse)');
      expect(s, f).not.toContain('data-choix-exemple');
    }
    const m = src('lib/mini-etat.ts');
    expect(m.slice(m.indexOf('useEffect('), m.indexOf('}, [spec]'))).toContain('setParAdresse(Object.fromEntries(Object.keys(adresse)');
  });
});

describe('2. `liste: true` garde une liste', () => {
  it('3 années : liste avec le drapeau, boutons sans', () => {
    expect(enBoutons(ANNEE)).toBe(true);
    expect(enBoutons({ ...ANNEE, liste: true })).toBe(false);
    spec.courant = { title: 'T', cta: '', inputs: [{ ...ANNEE, liste: true }], run: () => ({ head: ['Tax', '€1'], rows: [] }) };
    for (const C of DEUX) { const h = rendu(C); expect(h).toContain('<select'); expect(h).not.toContain('data-boutons'); }
  });
});

describe('4. PageLayout : prop `hero`', () => {
  it('une page qui passe `hero=` à PageLayout : la prop est déclarée et son H1 rendu (sinon aucun H1, check-motcle « 0 page lue »)', async () => {
    const { readdirSync } = await import('node:fs');
    const racine = new URL('../src/', import.meta.url);
    const astro = (readdirSync(racine, { recursive: true }) as string[]).filter((f) => f.endsWith('.astro') && !f.includes('layouts'));
    const passeHero = astro.some((f) => /<PageLayout\b[^>]*\shero=\{/.test(src(f)));
    const p = src('layouts/PageLayout.astro');
    if (passeHero) expect(heroRecu(p), 'src/layouts/PageLayout.astro : prop `hero` (voir la trame du 2026-11-27)').toBe(true);
    else expect(heroRecu(p) || !/hero\?:/.test(p)).toBe(true);
  });
  it('cas témoin : layout sans prop → refusé ; layout de la trame → admis', () => {
    expect(heroRecu('interface Props { title: string }\n<slot />')).toBe(false);
    expect(heroRecu('hero?: { h1: string; intro: string }\nconst { hero } = Astro.props;\n{hero && (<div><h1 class="x">{hero.h1}</h1></div>)}')).toBe(true);
  });
});
/** PageLayout reçoit `hero` et en rend le H1. */
const heroRecu = (p: string) => /hero\?:\s*\{\s*h1: string/.test(p) && /\{hero && \([\s\S]*<h1[^>]*>\{hero\.h1\}<\/h1>/.test(p);

describe('5. ponctuation et gros titres', () => {
  it('libellé qui porte déjà un deux-points : pas de second deux-points', () => {
    expect(libelleDp('Scadenza: saldo', 'it')).toBe('Scadenza: saldo —');
    expect(libelleDp('Échéance : solde', 'fr')).toBe('Échéance : solde —');
    expect(libelleDp('Income', 'en')).toBe('Income:');
    spec.courant = { title: 'T', cta: '', inputs: [MARIE], run: () => ({ head: ['Scadenza: saldo', '30 giugno'], rows: [], reponse: 'Paga entro il 30 giugno' }) };
    for (const C of DEUX) expect(rendu(C, { saisiParLeLecteur: true })).not.toMatch(/saldo:/);
  });
  it('gros titre : coupure entre les mots seulement (plus de hyphens-auto, « pro-grammes »)', () => {
    spec.courant = { title: 'T', cta: '', inputs: [MARIE], run: () => ({ head: ['Route', 'Golden visa programmes'], rows: [], reponse: 'Three programmes fit' }) };
    for (const C of DEUX) {
      const h = rendu(C, { saisiParLeLecteur: true });
      expect(h).toMatch(/data-reponse="true" class="[^"]*"/);
      expect(h.match(/data-reponse="true" class="([^"]*)"/)![1]).not.toContain('hyphens-auto');
    }
    spec.courant = { title: 'T', cta: '', inputs: [MARIE], run: () => ({ head: ['Route', 'Golden visa programmes'], rows: [] }) };
    for (const C of DEUX) expect(rendu(C, { saisiParLeLecteur: true })).not.toMatch(/hyphens-auto[^"]*">Golden/);
    for (const v of [{ reponse: 'Three programmes fit' }, {}]) expect(renderToStaticMarkup(createElement(Head, { label: 'Route', value: 'Golden visa programmes', ...v }))).not.toContain('hyphens-auto');
  });
});
