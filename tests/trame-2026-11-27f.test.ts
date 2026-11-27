/**
 * 2026-11-27 (AVANT-APRES-3, « ok pour la version après pour les 3 ») :
 *  1. le bouton qui porte la valeur d'exemple est ENFONCÉ dès l'arrivée (`aria-pressed="true"`, `data-par-exemple`),
 *     plus de ligne « Exemple : Non » ; la mention d'exemple part au premier clic, même sur ce bouton ; un verdict
 *     d'exemple n'est montré qu'avec la mention ;
 *  2. la réponse en gros prend le ton de la spec (`ton` : favorable, attention, defavorable), doublé d'une pastille
 *     (« Oui », « Attention », « Non ») ; sans ton : neutre, sans pastille ;
 *  3. la mention suit ce qui vient du lecteur : tout repris → « Vos réponses, reprises de la page précédente : … » ;
 *     une partie → « Votre réponse : … . Encore un exemple : … ».
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LIBELLES_TRAME, ligneOrigines } from '../src/lib/libelles-trame';
import { boutonExemple, choixPresse, originesValeurs, reprisSaisis, TONS } from '../src/lib/mini-etat';
import type { MiniInput, MiniOut, MiniSpec, Ton } from '../src/lib/mini-types';

const NON_OUI = [{ value: '1', label: 'No' }, { value: '2', label: 'Yes' }];
const REVENU: MiniInput = { id: 'rev', label: 'Income', def: 1500, unit: '€' };
const MARIE: MiniInput = { id: 'mar', label: 'Married?', def: 1, options: NON_OUI };
const STATUT: MiniInput = { id: 'st', label: 'You are', def: 0, choisir: 'Choose', options: NON_OUI };
const spec: { courant: MiniSpec | null } = { courant: null };
afterEach(() => { spec.courant = null; });
const base = (out: Partial<MiniOut> = {}, inputs: MiniInput[] = [REVENU, MARIE]): MiniSpec => ({ title: 'T', cta: '', inputs, run: () => ({ head: ['Limit', '€1,380'], rows: [], ...out }) });
vi.mock('../src/lib/mini-specs', async (orig) => ({ ...(await orig<object>()), getSpec: () => spec.courant ?? base() }));
const { default: MiniSim } = await import('../src/components/calc/MiniSim');
const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');
const { Head } = await import('../src/components/calc/kit');
const DEUX = [MiniSim, MiniSimAutonome];
const rendu = (C: typeof MiniSim, p: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en', ...p }));
const src = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');

describe('1. bouton de la valeur d’exemple enfoncé', () => {
  it('choixPresse : la valeur montrée est enfoncée, exemple ou non ; un champ `choisir` vide ne l’est pas', () => {
    expect(choixPresse(MARIE, { mar: 1 }, '1')).toBe(true);
    expect(choixPresse(MARIE, { mar: 1 }, '2')).toBe(false);
    expect(choixPresse(STATUT, { st: 0 }, '1')).toBe(false);
  });
  it('à l’arrivée : « No » enfoncé, marqué `data-par-exemple`, plus de ligne « Example: No », mention gardée', () => {
    for (const C of DEUX) {
      const h = rendu(C);
      expect(h).toMatch(/aria-pressed="true"[^>]*data-par-exemple=""[^>]*>No</);
      expect(h).toMatch(/aria-pressed="false"[^>]*>Yes</);
      expect(h).not.toContain('data-choix-exemple');
      expect(h).not.toContain('Example: No');
      expect(h).toContain('data-exemple=');
    }
  });
  it('choix du lecteur : enfoncé sans `data-par-exemple`, plus de mention', () => {
    for (const C of DEUX) {
      const h = rendu(C, { saisiParLeLecteur: true });
      expect(h).toMatch(/aria-pressed="true"[^>]*>No</);
      expect(h).not.toContain('data-par-exemple');
      expect(h).not.toContain('data-exemple=');
    }
  });
  it('champ `choisir` : aucun bouton enfoncé', () => {
    spec.courant = base({}, [STATUT, REVENU]);
    for (const C of DEUX) expect(rendu(C)).not.toMatch(/aria-pressed="true"/);
  });
  it('un clic sur le bouton déjà enfoncé vaut réponse : le clic appelle `set`, qui marque la saisie', () => {
    for (const f of ['components/calc/MiniSim.tsx', 'components/calc/MiniSimAutonome.tsx']) {
      expect(src(f), f).toMatch(/data-par-exemple=\{ex \? '' : undefined\} onClick=\{\(\) => set\(i\.id\)\(Number\(o\.value\)\)\}/);
    }
    expect(src('lib/mini-etat.ts')).toContain('setTouched((o) => marquerSaisi(o, id))');
  });
  it('verdict d’exemple avec un bouton d’exemple enfoncé : montré, sous la mention ; sans bouton : toujours tu', () => {
    expect(boutonExemple([MARIE], {}, {})).toBe(true);
    expect(boutonExemple([MARIE], { mar: true }, {})).toBe(false);
    expect(boutonExemple([MARIE], {}, { mar: true })).toBe(false);
    expect(boutonExemple([REVENU, STATUT], {}, {})).toBe(false);
    expect(boutonExemple([{ ...MARIE, avance: true }], {}, {})).toBe(false);
    for (const C of DEUX) {
      spec.courant = base({ verdict: true, reponse: 'Yes, eligible' }, [MARIE]);
      const h = rendu(C);
      expect(h).toContain('Yes, eligible');
      expect(h).not.toContain('data-verdict-attente');
      expect(h.indexOf('data-exemple=')).toBeGreaterThan(-1);
      expect(h.indexOf('data-exemple=')).toBeLessThan(h.indexOf('Yes, eligible'));
      spec.courant = base({ verdict: true, reponse: 'Yes, eligible' }, [REVENU]);
      expect(rendu(C)).toContain('data-verdict-attente');
    }
  });
});

describe('2. ton du verdict', () => {
  const tons: Ton[] = ['favorable', 'attention', 'defavorable'];
  it('19 langues : trois mots courts et distincts', () => {
    expect(Object.keys(LIBELLES_TRAME)).toHaveLength(19);
    for (const [c, l] of Object.entries(LIBELLES_TRAME)) {
      const m = tons.map((t) => l.tons[t]);
      expect(new Set(m).size, c).toBe(3);
      for (const x of m) expect(x.length, `${c} ${x}`).toBeLessThanOrEqual(12);
    }
    expect(LIBELLES_TRAME.fr.tons).toEqual({ favorable: 'Oui', attention: 'Attention', defavorable: 'Non' });
  });
  it('MiniSim, MiniSimAutonome, <Head> : pastille + couleur du ton ; sans ton, ni pastille ni couleur', () => {
    for (const t of tons) {
      spec.courant = base({ reponse: 'Expired since September 2026', ton: t });
      const hs = [...DEUX.map((C) => rendu(C, { saisiParLeLecteur: true })), renderToStaticMarkup(createElement(Head, { label: 'L', value: '1', reponse: 'Expired since September 2026', ton: t }))];
      for (const h of hs) {
        expect(h).toMatch(new RegExp(`data-pastille="${t}"[^>]*>${LIBELLES_TRAME.en.tons[t]}<`));
        expect(h).toMatch(new RegExp(`data-reponse="true"[^>]*data-ton="${t}"[^>]*style="color:${TONS[t].texte}"`));
      }
    }
    spec.courant = base({ reponse: 'Expired since September 2026' });
    const hs = [...DEUX.map((C) => rendu(C, { saisiParLeLecteur: true })), renderToStaticMarkup(createElement(Head, { label: 'L', value: '1', reponse: 'Expired since September 2026' }))];
    for (const h of hs) {
      expect(h).not.toContain('data-pastille');
      expect(h).not.toContain('data-ton');
      for (const t of tons) expect(h).not.toContain(TONS[t].texte);
    }
  });
  it('contrastes AA (4,5:1, texte petit compris) sur les fonds du résultat et de la pastille', () => {
    const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    // Fonds : blanc, navy-50 (MiniSim), --color-surface par défaut (Autonome), accent-50 (Shell du kit, le plus foncé).
    for (const t of tons) for (const fond of ['#ffffff', '#f8fafc', '#ecf1fd', TONS[t].fond]) expect(ratio(TONS[t].texte, fond), `${t} sur ${fond}`).toBeGreaterThanOrEqual(4.5);
  });
});

describe('3. la mention suit ce qui vient du lecteur', () => {
  const KW: MiniInput = { id: 'kw', label: 'Power', def: 4, unit: 'kW', remember: 's-kw' };
  const DEVIS: MiniInput = { id: 'devis', label: 'Quote', def: 6000, unit: '€', remember: 's-devis' };
  it('originesValeurs : rien du lecteur, une partie, tout repris, saisi ici', () => {
    expect(originesValeurs([KW, DEVIS], {}, [], {})).toEqual({ siens: [], exemples: [KW, DEVIS] });
    expect(originesValeurs([KW, DEVIS], {}, [], { kw: true })).toEqual({ siens: [KW], exemples: [DEVIS] });
    expect(originesValeurs([KW, DEVIS], { kw: true, devis: true }, ['kw', 'devis'], {})).toEqual({ siens: [KW, DEVIS], exemples: [] });
    expect(originesValeurs([KW, DEVIS, STATUT], { kw: true }, ['kw'], { devis: true })).toEqual({ siens: [KW, DEVIS], exemples: [] });
    expect(originesValeurs([KW, DEVIS], { kw: true }, [], {})).toBeNull();
  });
  it('reprisSaisis : un cas complet par mémoire ET adresse compte aussi les valeurs de l’adresse (toutes du lecteur)', () => {
    expect(reprisSaisis([KW, DEVIS], { kw: 5, devis: 7400 }, { kw: 5 }, { devis: 7400 })).toEqual(['kw', 'devis']);
    expect(reprisSaisis([KW, DEVIS], { kw: 5, devis: 7400 }, {}, { kw: 5, devis: 7400 })).toEqual(['kw', 'devis']);
    expect(reprisSaisis([KW, DEVIS], { kw: 5, devis: 6000 }, {}, { kw: 5 })).toEqual([]);
  });
  it('références de la maquette (fr) ; singulier et pluriel', () => {
    expect(ligneOrigines('fr', ['5 kW', 'devis de 7 400 €'], [])).toEqual([['Vos réponses, reprises de la page précédente :', '5 kW · devis de 7 400 €.']]);
    expect(ligneOrigines('fr', ['5 kW'], ['devis de 6 000 €'])).toEqual([['Votre réponse :', '5 kW.'], ['Encore un exemple :', 'devis de 6 000 €.']]);
    expect(ligneOrigines('fr', ['5 kW'], [])[0][0]).toBe('Votre réponse, reprise de la page précédente :');
    expect(ligneOrigines('ja', ['5 kW'], ['x'])[1][1]).toBe('x。');
  });
  it('19 langues : trois libellés, sans mot de position', () => {
    const POSITION = /\b(?:above|below|ci-dessus|ci-dessous|plus haut|plus bas|oben|unten|hierboven|hieronder|arriba|abajo|sopra|sotto|acima|abaixo|powyżej|poniżej|ovan|nedan|ovenfor|nedenfor|yllä|di atas|di bawah|παραπάνω|παρακάτω)\b|위에|아래|上方|下方|上で|上に|أعلاه|أدناه/i;
    for (const [c, l] of Object.entries(LIBELLES_TRAME)) for (const n of [1, 3]) for (const x of [l.votreReponse(n), l.encoreExemple(n), l.reprises(n)]) {
      expect(x, `${c} ${n}`).toBeTruthy();
      expect(x, `${c} ${n}`).not.toMatch(POSITION);
    }
  });
  it('câblage : la ligne remplace la mention, une valeur du lecteur cache la phrase d’exemple de la page, un clic efface « reprises »', () => {
    for (const f of ['components/calc/MiniSim.tsx', 'components/calc/MiniSimAutonome.tsx']) {
      const s = src(f);
      expect(s, f).toContain('originesValeurs(visibles, touched, reprises, parAdresse)');
      expect(s, f).toContain('ligneOrigines(lang,');
      expect(s, f).toMatch(/if \(saisi \|\| Object\.keys\(parAdresse\)\.length\) annoncerSaisie\(kind\)/);
    }
    const e = src('lib/mini-etat.ts');
    expect(e).toContain('setReprises(saisis)');
    expect(e).toMatch(/choisirValeur = [\s\S]{0,300}setReprises\(\[\]\)/);
  });
  it('repli : après saisie, son résumé ne parle ni d’exemple ni de supposé (les 19 langues sont vérifiées par 27e)', () => {
    spec.courant = base({}, [REVENU, { ...DEVIS, avance: true }]);
    for (const C of DEUX) {
      const h = rendu(C, { saisiParLeLecteur: true, lang: 'fr' });
      const r = h.slice(h.indexOf('data-repli'), h.indexOf('</summary>'));
      expect(r).toContain('Pour l’instant');
      expect(r).not.toMatch(/exemple|supposé|example|assumed/i);
    }
  });
});
