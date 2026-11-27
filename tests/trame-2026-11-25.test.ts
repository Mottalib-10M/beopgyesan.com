/**
 * Phase B du 2026-11-25 (demande de l'éditeur : « corrige la trame », accord « Oui, fais tout ») :
 *  1. menu court par situation : au plus 7 entrées de premier niveau, 7 liens par rubrique, un seul choix d'État ;
 *  2. mention d'exemple en langage simple selon les champs (listes / chiffres / les deux), plus de « change any figure »
 *     ni de « Set by this page » ; une question Oui/Non ne dit jamais « Zahl » ;
 *  3. choix vide par défaut (« Choose your state »), mémoire entre pages, page d'un État : l'outil part de cet État ;
 *  4. replis « Details » / « Sources » fermés sous le résultat, contenu présent dans le HTML ;
 *  5. nombres formatés et lus dans la langue de la PAGE ;
 *  6. choix à 3 options qui ne déborde plus à 390 px (Toggle).
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mentionExemple } from '../src/lib/libelles-trame';
import { formatEcart, formatNumber, localeDe, parseLocaleNumber } from '../src/lib/format';
import { optionsDe, valeurRetenue } from '../src/lib/mini-etat';
import { LOCALE_TAG } from '../src/data/site-config';

// Six États : au-delà de 5 options, un choix vide reste une liste (2026-11-26 : 5 au plus → des boutons).
const ETATS = [{ value: '1', label: 'Texas' }, { value: '2', label: 'Ohio' }, { value: '3', label: 'Florida' }, { value: '4', label: 'Iowa' }, { value: '5', label: 'Utah' }, { value: '6', label: 'Maine' }];
const appels: Array<Record<string, number>> = [];
const autre: { spec: unknown } = { spec: null };
afterEach(() => { autre.spec = null; appels.length = 0; });
vi.mock('../src/lib/mini-specs', () => ({
  getSpec: () => autre.spec ?? ({
    title: 'Which order', cta: 'How to file',
    inputs: [
      { id: 'st', label: 'Your state', def: 0, options: ETATS, choisir: 'Choose your state', rapides: ['1', '3'], remember: 'test-etat' },
      { id: 'rel', label: 'The person', def: 1, options: [{ value: '1', label: 'Partner' }, { value: '2', label: 'Neighbor' }] },
    ],
    run: (v: Record<string, number>) => { appels.push(v); return { head: ['Order', `Order in ${ETATS[v.st - 1].label}`] as [string, string], rows: [['Fee', '$0']] as Array<[string, string]>,
      details: [['Step 3', 'Serve the papers']] as Array<[string, string]>, sources: 'Tex. Fam. Code § 85.001, read on 25 November 2026.' }; },
  }),
}));
const { default: MiniSim } = await import('../src/components/calc/MiniSim');
const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');
const { default: NumberField } = await import('../src/components/ui/NumberField');

describe('2. mention d’exemple selon les champs', () => {
  it('listes seules, chiffres seuls, les deux', () => {
    expect(mentionExemple('en', [{ options: [] }, { options: [] }])).toEqual({ titre: 'Example answers', aide: 'Change the answers to see your own result.' });
    expect(mentionExemple('en', [{}])).toEqual({ titre: 'Example figures', aide: 'Change the figures to see your own result.' });
    expect(mentionExemple('en', [{}, { options: [] }]).aide).toBe('Change the answers to see your own result.');
    expect(mentionExemple('en', [{ options: [] }], 'Example for a partner in Ohio').titre).toBe('Example for a partner in Ohio');
  });
  it('une question Oui/Non ne parle jamais de « Zahl » (steuernselbststaendige.de)', () => {
    const de = mentionExemple('de', [{ options: [] }]);
    expect(`${de.titre} ${de.aide}`).not.toMatch(/Zahl/);
  });
});

describe('3. choix vide, mémoire, page d’un État', () => {
  it('premier rendu : rien d’imposé, invite et choix rapides, aucun calcul', () => {
    for (const C of [MiniSim, MiniSimAutonome]) {
      const h = renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en' }));
      expect(h).toContain('data-attente');
      expect(h).toMatch(/<option value="0"[^>]*>Choose your state<\/option>/);
      expect(h).toMatch(/data-rapide[^>]*>Texas<\/button>/);
      expect(h).not.toContain('data-exemple');
      expect(h).not.toContain('Order in');
    }
    expect(appels).toHaveLength(0);
  });
  it('page d’un État : l’outil part de cet État, dit en clair, avec « Change »', () => {
    for (const C of [MiniSim, MiniSimAutonome]) {
      const h = renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en', locked: ['st'], defaults: { st: 2 } }));
      expect(h).toMatch(/data-fixe[^>]*><span>Showing Ohio on this page\.<\/span><button type="button" data-changer[^>]*>Change<\/button>/);
      expect(h).toContain('Order in Ohio');
      expect(h).not.toMatch(/Set by this page|change any figure/i);
      expect(h).toContain('Example answers</strong>. Change the answers to see your own result.');
    }
  });
  it('mémoire : valeur retenue relue seulement si elle est valable ; option vide ajoutée une fois', () => {
    const st = { id: 'st', label: 'S', def: 0, options: ETATS, choisir: 'Choose' };
    expect(valeurRetenue(st, '3')).toBe(3);
    expect(valeurRetenue(st, '9')).toBeUndefined();
    expect(valeurRetenue(st, null)).toBeUndefined();
    expect(valeurRetenue(st, '0')).toBeUndefined();
    expect(valeurRetenue({ id: 'n', label: 'N', def: 0 }, '1200')).toBe(1200);
    expect(optionsDe(st)!.map((o) => o.value)).toEqual(['0', '1', '2', '3', '4', '5', '6']);
    expect(optionsDe({ ...st, options: [{ value: '0', label: 'X' }, ...ETATS] })!).toHaveLength(7);
  });
  it('stockage absent ou bloqué : le rendu ne casse pas (node n’a pas de localStorage)', () => {
    expect(() => renderToStaticMarkup(createElement(MiniSim, { kind: 'k', lang: 'en', defaults: { st: 1 } }))).not.toThrow();
  });
});

describe('4. replis « Details » et « Sources » sous le résultat', () => {
  it('fermés par défaut, contenu dans le HTML', () => {
    for (const C of [MiniSim, MiniSimAutonome]) {
      const h = renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en', defaults: { st: 1 } }));
      expect(h).toMatch(/<details data-details="true"[^>]*><summary[^>]*>Details(?:<svg[\s\S]*?<\/svg>)?<\/summary>/); // 2026-11-27 : chevron
      expect(h).toMatch(/<details data-sources="true"[^>]*><summary[^>]*>Sources(?:<svg[\s\S]*?<\/svg>)?<\/summary>[\s\S]*read on 25 November 2026/);
      expect(h).not.toMatch(/<details[^>]*data-(details|sources)[^>]*\bopen/);
    }
  });
  it('Sources.astro : <details> fermé par défaut, titre daté', () => {
    const src = readFileSync(new URL('../src/components/Sources.astro', import.meta.url), 'utf8');
    expect(src).toMatch(/<details id="sources" data-sources open=\{ouvert\}/);
    expect(src).toContain('ouvert = false');
  });
});

describe('5. nombres dans la langue de la page', () => {
  it('anglais « 2,430 », néerlandais « 2.430 », lus de même', () => {
    expect(formatNumber(2430, 0, 'en')).toBe('2,430');
    expect(formatNumber(2430, 0, 'nl')).toBe('2.430');
    expect(parseLocaleNumber('2,430', 'en')).toBe(2430);
    expect(parseLocaleNumber('2.430', 'nl')).toBe(2430);
    expect(parseLocaleNumber('2,43', 'nl')).toBe(2.43);
    expect(parseLocaleNumber('2.5', 'en')).toBe(2.5);
    expect(parseLocaleNumber('2.5', 'nl')).toBe(2.5);
    expect(parseLocaleNumber('1.234,5', 'en')).toBe(1234.5);
    expect(parseLocaleNumber('1,234.5', 'nl')).toBe(1234.5);
  });
  it('écart signé : « +€120 » en anglais, « € +120 » en néerlandais', () => {
    expect(formatEcart(120, 0, true, 'en')).toMatch(/^\+\D*120$/);
    expect(formatEcart(120, 0, true, 'nl')).toMatch(/^\D*\s?\+120$/);
  });
  it('sans langue, ou dans la langue du site : la locale du site', () => {
    expect(localeDe()).toBe(LOCALE_TAG);
    expect(localeDe(LOCALE_TAG.split('-')[0])).toBe(LOCALE_TAG);
  });
  it('NumberField affiche selon la langue de la page et porte sa borne', () => {
    const h = renderToStaticMarkup(createElement(NumberField, { id: 'x', label: 'Amount', value: 2430, onChange: () => {}, lang: 'nl', max: 5000 }));
    expect(h).toContain('value="2.430"');
    expect(h).toContain('data-max="5000"');
  });
});

describe('6. choix à trois options sur téléphone (Toggle)', () => {
  it('jamais plus large que sa colonne, libellés qui passent à la ligne', () => {
    const src = readFileSync(new URL('../src/components/ui/Toggle.tsx', import.meta.url), 'utf8');
    expect(src).toContain('max-w-full');
    expect(src).not.toContain('whitespace-nowrap');
  });
});

describe('1. menu court par situation', () => {
  const src = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  it('le gabarit lit navChoix (un seul choix d’État) et des rubriques exclusives', () => {
    expect(src).toContain('navChoix');
    expect(src).toContain('select data-choix-nav');
    expect(src).toContain('<details name="menu"');
  });
  // Le menu du site (i18n/nav.ts, écrit par le site) : jugé quand il existe.
  const navs = import.meta.glob('../src/i18n/nav.ts');
  it.skipIf(!Object.keys(navs).length)('au plus 7 entrées de premier niveau, 7 liens par rubrique', async () => {
    const nav = (await Object.values(navs)[0]()) as Record<string, (l: string) => unknown>;
    const routes = (await import.meta.glob('../src/i18n/routes.ts', { eager: true })['../src/i18n/routes.ts']) as { LOCALES?: string[] } | undefined;
    for (const l of routes?.LOCALES ?? ['en']) {
      const cats = nav.navCategories(l) as Array<{ label: string; links: unknown[] }>;
      const direct = nav.navDirect(l) as unknown[];
      const choix = nav.navChoix ? nav.navChoix(l) : null;
      expect(cats.length + direct.length + (choix ? 1 : 0), `${l} : entrées de premier niveau`).toBeLessThanOrEqual(7);
      for (const c of cats) expect(c.links.length, `${l} · ${c.label}`).toBeLessThanOrEqual(7);
    }
  });
});
