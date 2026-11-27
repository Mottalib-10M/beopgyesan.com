/**
 * 2026-11-26 (demande de l'éditeur : corriger la factory à la source, audit AUDIT-PROBLEMES-FACTORY.md §5) :
 *  1. aucun verdict avant la première saisie ; la mention d'exemple est posée par Shell/MiniSim, à une place fixe ;
 *     pas de ligne de rappel tant que c'est l'exemple ; choisir le pays ne compte pas comme une saisie ;
 *  2. libellés de trame sans position (« above », « ci-dessus »…), dans les 19 langues ;
 *  3. texte de fond replié par défaut (<Fond>), sources repliées partout, mémoire d'un montant ;
 *  6. un bouton rapide ne crée jamais de « Show your choice » ailleurs ; la page d'un État garde son calcul ;
 *  9. repli des réglages en bouton, Clamp qui accepte le HTML, lien du menu sans couleur en dur, année sans séparateur ;
 * 10. chaque dictionnaire de libellés couvre les langues de libelles-trame.
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LIBELLES_TRAME, mentionExemple } from '../src/lib/libelles-trame';
import { depart, ecrireChoix, enBoutons, lireMemoire, retourPropose } from '../src/lib/mini-etat';
import type { MiniInput } from '../src/lib/mini-types';
import { itDist, lireDist, pagesDist } from './_dist';

const src = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
const ETATS = ['Texas', 'Ohio', 'Florida', 'Iowa', 'Utah', 'Maine'].map((label, i) => ({ value: String(i + 1), label }));
const ST: MiniInput = { id: 'st', label: 'Your state', def: 0, options: ETATS, choisir: 'Choose your state', rapides: ['1', '3'], remember: 't-etat' };
const MONTANT: MiniInput = { id: 'dette', label: 'Debt', def: 12000, unit: '$', remember: 't-dette' };
const spec: { courant: unknown } = { courant: null };
afterEach(() => { spec.courant = null; });
vi.mock('../src/lib/mini-specs', () => ({
  getSpec: () => spec.courant ?? ({
    title: 'Which route', cta: 'Full tool', inputs: [ST, MONTANT],
    run: (v: Record<string, number>) => ({ head: ['Best route', 'Debt relief order'] as [string, string], rows: [['Fee', '$90']] as Array<[string, string]>, verdict: true }),
  }),
}));
const { default: MiniSim } = await import('../src/components/calc/MiniSim');
const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');
const { Shell, Head, montrerRappel } = await import('../src/components/calc/kit');
const { default: NumberField } = await import('../src/components/ui/NumberField');

// Mots de position, mêmes que POSITION de scripts/check-trame.py.
const POSITION = /\b(?:above|below|ci-dessus|ci-dessous|plus haut|plus bas|oben|unten|hierboven|hieronder|arriba|abajo|sopra|sotto|acima|abaixo|powyżej|poniżej|ovan|nedan|ovenfor|nedenfor|yllä|di atas|di bawah|παραπάνω|παρακάτω)\b|위에|아래|上方|下方|上で|上に|أعلاه|أدناه/i;

describe('1. aucun verdict avant la première saisie', () => {
  it('MiniSim et MiniSimAutonome : verdict tu, mention posée, tant que les montants sont ceux de l’exemple', () => {
    for (const C of [MiniSim, MiniSimAutonome]) {
      // Page d'un État : le pays est donné, le montant est l'exemple → mention + pas de verdict.
      const h = renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en', locked: ['st'], defaults: { st: 3 } }));
      expect(h).toContain('data-exemple');
      expect(h).toContain('data-verdict-attente');
      expect(h).toContain('Enter your own details to see the answer.');
      expect(h).not.toContain('Debt relief order');
    }
  });
  it('choisir le pays ne compte pas comme une saisie : la mention parle encore des chiffres', () => {
    expect(mentionExemple('en', [ST, MONTANT])).toEqual({ titre: 'Example figures', aide: 'Change the figures to see your own result.' });
    // Un outil fait seulement d'un choix vide : aucune valeur d'exemple, aucune mention.
    spec.courant = { title: 'T', cta: '', inputs: [ST], run: () => ({ head: ['Route', 'X'], rows: [] }) };
    expect(renderToStaticMarkup(createElement(MiniSim, { kind: 'k', lang: 'en', defaults: { st: 1 } }))).not.toContain('data-exemple');
  });
  it('Shell pose la mention en tête de la carte du résultat, la ligne « le résultat suit la frappe », tait un verdict', () => {
    const rendu = (touched: Record<string, boolean>) => renderToStaticMarkup(createElement(Shell, {
      id: 'c', lang: 'en', exemple: { touched, champs: [{}] }, form: createElement('input', { id: 'x' }),
      result: createElement(Head, { label: 'Best route', value: 'Debt relief order', verdict: true }),
    }));
    const avant = rendu({});
    const carte = avant.slice(avant.indexOf('data-resultat'));
    expect(carte.indexOf('data-exemple')).toBeGreaterThan(-1);
    expect(carte.indexOf('data-exemple')).toBeLessThan(carte.indexOf('Best route'));
    expect(avant).toContain('data-en-direct');
    expect(avant).toContain('The result changes as soon as you type.');
    expect(avant).not.toContain('Debt relief order');
    const apres = rendu({ x: true });
    expect(apres).toContain('Debt relief order');
    expect(apres).not.toContain('data-exemple');
  });
  it('ligne de rappel : masquée pendant l’exemple, jamais en nowrap', () => {
    // Comportement (défauts du 2026-11-26, point 12) : plus la chaîne exacte du code.
    const cle = { label: 'Fee', value: '$90' };
    expect(montrerRappel(true, cle, false)).toBe(true);
    expect(montrerRappel(true, cle, true)).toBe(false);
    expect(montrerRappel(false, cle, false)).toBe(false);
    expect(montrerRappel(true, null, false)).toBe(false);
    const k = src('components/calc/kit.tsx');
    expect(k.slice(k.indexOf('data-rappel-resultat'), k.indexOf('</button>', k.indexOf('data-rappel-resultat')))).not.toContain('whitespace-nowrap');
  });
  // Le site construit : chaque outil (MiniSim, Shell) porte au premier rendu la mention d'exemple ou une attente.
  itDist('dist/ : chaque [data-mini] et chaque [data-calc] porte [data-exemple] ou [data-attente] au premier rendu', () => {
    const fautes: string[] = [];
    for (const p of pagesDist()) {
      const h = lireDist(p);
      const debuts = [...h.matchAll(/data-(?:mini|calc)="([^"]*)"/g)];
      debuts.forEach((m, n) => {
        const bloc = h.slice(m.index, debuts[n + 1]?.index ?? m.index! + 40000);
        const champs = /<input\b(?![^>]*type="(?:hidden|checkbox|radio)")|<select\b|aria-pressed=/.test(bloc);
        if (champs && !/data-(?:exemple|attente)\b/.test(bloc)) fautes.push(`${p} · ${m[1]}`);
      });
    }
    expect(fautes, 'outil sans mention d’exemple : passer `exemple` à <Shell> (kit.tsx)').toEqual([]);
  });
});

describe('2. libellés sans position, dans les 19 langues', () => {
  it('aucun libellé de trame ne dit où se trouve un autre élément', () => {
    expect(Object.keys(LIBELLES_TRAME)).toHaveLength(19);
    for (const [code, l] of Object.entries(LIBELLES_TRAME)) {
      for (const [k, x] of Object.entries(l)) expect(String(x), `${code}.${k}`).not.toMatch(POSITION);
      for (const k of ['enDirect', 'verdictAttente', 'fond', 'sourcesIntro'] as const) expect(l[k], `${code}.${k}`).toBeTruthy();
      expect(l.sourcesDates, code).toHaveLength(3);
    }
  });
});

describe('3. texte de fond replié, sources repliées, un exemple commun', () => {
  it('<Fond> : <details> fermé par défaut, posé par GuideLayout et PageLayout (slot « fond »)', () => {
    expect(src('components/Fond.astro')).toMatch(/<details data-fond open=\{ouvert\}/);
    expect(src('components/Fond.astro')).toContain('ouvert = false');
    for (const f of ['components/GuideLayout.astro', 'layouts/PageLayout.astro']) expect(src(f), f).toContain('<Fond lang={lang}><slot name="fond" /></Fond>');
  });
  it('PageLayout replie les sources comme Sources.astro (un seul comportement)', () => {
    const p = src('layouts/PageLayout.astro');
    expect(p).toMatch(/<details data-chrome data-sources/);
    expect(p).not.toMatch(/<section[^>]*>\s*<h2[^>]*>\{ui\.sourcesTitle\}/);
  });
  it('un seul personnage d’exemple par site : params.exemple (description par langue, valeurs des champs)', async () => {
    const P = (await import('../src/data/params-2026.json')).default as { exemple?: { description?: object; valeurs?: object } };
    expect(P.exemple, 'params-2026.json : ajouter "exemple": { "description": {…}, "valeurs": {…} }').toBeDefined();
    expect(typeof P.exemple!.description).toBe('object');
    expect(typeof P.exemple!.valeurs).toBe('object');
  });
  it('un montant retenu l’emporte sur l’exemple de la page, jamais sur la valeur que la page donne', () => {
    const retenu = { st: 1, dette: 30000 };
    expect(depart([ST, MONTANT], retenu, { dette: 8000 })).toEqual({ st: 1, dette: 30000 });
    expect(depart([ST, MONTANT], retenu, {}, ['dette'])).toEqual({ st: 1 });
  });
});

describe('6. mémoire : bouton rapide et page d’un État', () => {
  const stock = new Map<string, string>();
  globalThis.localStorage = { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, x: string) => { stock.set(k, x); }, removeItem: (k: string) => { stock.delete(k); } } as unknown as Storage;
  it('la page d’un État affiche TOUJOURS son propre calcul, quel que soit le choix retenu', () => {
    expect(depart([ST, MONTANT], { st: 1 }, { st: 2 })).toEqual({});        // defaults d'un champ `choisir`
    expect(depart([ST, MONTANT], { st: 1 }, { st: 2 }, ['st'])).toEqual({}); // locked
    for (const C of [MiniSim, MiniSimAutonome]) expect(renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en', locked: ['st'], defaults: { st: 2 } }))).toContain('Showing Ohio on this page.');
  });
  it('un appui sur un bouton rapide est retenu, mais ne crée pas de « Show your choice » sur une autre page', () => {
    ecrireChoix(ST, 1, true);
    let m = lireMemoire([ST]);
    expect(m.retenu.st).toBe(1);
    expect(retourPropose(m.retenu, m.rapide, { st: 2 }, 'st')).toBeUndefined();
    ecrireChoix(ST, 1, false); // choix fait dans la liste
    m = lireMemoire([ST]);
    expect(retourPropose(m.retenu, m.rapide, { st: 2 }, 'st')).toBe(1);
    expect(retourPropose(m.retenu, m.rapide, { st: 1 }, 'st')).toBeUndefined();
    ecrireChoix(ST, null);
    expect(lireMemoire([ST]).retenu).toEqual({});
  });
  it('libellé clair : « Show your choice: Florida », plus « Back to »', () => {
    expect(LIBELLES_TRAME.en.retourA).toBe('Show your choice: {x}');
    for (const l of Object.values(LIBELLES_TRAME)) expect(l.retourA).not.toMatch(/^Back to/);
  });
});

describe('choix décisif de 5 options au plus : des boutons, aucun réglé d’avance', () => {
  it('boutons sans valeur pressée, pas de liste', () => {
    const statut: MiniInput = { id: 'statut', label: 'You are', def: 0, choisir: 'Choose', options: [{ value: '1', label: 'Employee' }, { value: '2', label: 'Self-employed' }] };
    expect(enBoutons(statut)).toBe(true);
    expect(enBoutons(ST)).toBe(false);
    spec.courant = { title: 'T', cta: '', inputs: [statut, MONTANT], run: () => ({ head: ['Tax', '$1'], rows: [] }) };
    for (const C of [MiniSim, MiniSimAutonome]) {
      const h = renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en' }));
      expect(h).toContain('data-boutons');
      expect(h).not.toContain('id="m-k-statut"');
      expect(h).not.toMatch(/aria-pressed="true"/);
      expect(h).toContain('data-attente');
    }
  });
});

describe('9. composants de détail', () => {
  it('repli des réglages : un titre qui a l’air d’un bouton (bordure, chevron)', () => {
    spec.courant = { title: 'T', cta: '', inputs: [MONTANT, { ...MONTANT, id: 'age', avance: true, remember: undefined }], run: () => ({ head: ['X', '1'], rows: [] }) };
    for (const C of [MiniSim, MiniSimAutonome]) expect(renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en' }))).toMatch(/<summary[^>]*><span data-bouton-repli="true" class="inline-flex[^"]*border[^"]*"[^>]*>[^<]*<svg/);
  });
  it('Clamp accepte le HTML (balises rendues, pas échappées) ; lien « Read the rest of this answer »', () => {
    const c = src('components/Clamp.astro');
    expect(c).toContain('<Fragment set:html={tete} />');
    expect(LIBELLES_TRAME.en.lireTout).toBe('Read the rest of this answer');
  });
  it('lien direct du menu : couleur héritée de la barre, pas text-navy-600 en dur', () => {
    const b = src('layouts/BaseLayout.astro');
    expect(b).toMatch(/data-nav-liens class="hidden items-center gap-1 text-[\w/-]+ lg:flex"/); // la couleur de la charte, une fois
    expect(b).not.toMatch(/direct\.map\(\(l\) => <a [^>]*text-navy-600/);
    expect(b).toContain("['navChoix'.toString()]"); // site d'un seul pays : pas d'avertissement de Vite
  });
  it('NumberField groupe={false} : une année s’écrit « 2026 »', () => {
    expect(renderToStaticMarkup(createElement(NumberField, { id: 'a', label: 'Year', value: 2026, onChange: () => {}, lang: 'en', groupe: false }))).toContain('value="2026"');
    expect(renderToStaticMarkup(createElement(NumberField, { id: 'a', label: 'Amount', value: 2026, onChange: () => {}, lang: 'en' }))).toContain('value="2,026"');
  });
});

describe('10. couverture des langues', () => {
  const langues = Object.keys(LIBELLES_TRAME).sort();
  it('LegalIdentity couvre les langues de libelles-trame', () => {
    const t = src('components/LegalIdentity.astro');
    const cles = [...t.slice(t.indexOf('const LABELS'), t.indexOf('};', t.indexOf('const LABELS'))).matchAll(/^\s{2}(\w\w): \{/gm)].map((m) => m[1]).sort();
    expect(cles).toEqual(langues);
  });
  it('Sources.astro lit ses textes dans libelles-trame (plus de dictionnaire à 9 langues)', () => {
    const t = src('components/Sources.astro');
    expect(t).toContain('libellesTrame(lang)');
    expect(t).not.toMatch(/const (INTRO|H2|DATES)\b/);
  });
});
