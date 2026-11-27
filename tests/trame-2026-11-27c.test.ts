/**
 * 2026-11-27 (nuit) — défauts du correctif D vus aux tours 02 (points 50, 51 de reports/trame-2026-11-26/DEFAUTS-A-CORRIGER.md ;
 * reports/trame-2026-11-27/ETAT-D4.md) :
 *  1. mémoire entre pages partielle : jamais un mélange « son salaire + le loyer de l'exemple » présenté comme son résultat ;
 *     deux outils qui partagent une clé `remember` lui donnent le même sens ;
 *  2. verdict tu : le libellé du seuil (`head[0]`) ne reste pas seul ;
 *  3. gros titre : taille réduite (mesure prudente) plutôt qu’un mot coupé ;
 *  5. `dateExemple` d’un champ date en jours depuis 1970 ;
 *  7. `<Exemple enLigne>` / exempleEnLigne : l’exemple reste dans le paragraphe citable, caché à la 1re saisie.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { reprisSaisis } from '../src/lib/mini-etat';
import type { MiniInput, MiniSpec } from '../src/lib/mini-types';

const src = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
const NON_OUI = [{ value: '1', label: 'Nej' }, { value: '2', label: 'Ja' }];
const LON: MiniInput = { id: 'lon', label: 'Lön', def: 30000, unit: 'kr', remember: 'ndc-lon' };
const HYRA: MiniInput = { id: 'hyra', label: 'Hyra', def: 8000, unit: 'kr' };
const BARN: MiniInput = { id: 'barn', label: 'Barn?', def: 2, options: NON_OUI };
const LAND: MiniInput = { id: 'land', label: 'Land', def: 0, choisir: 'Välj land', options: [{ value: '1', label: 'SE' }, { value: '2', label: 'NO' }], remember: 'ndc-land' };

describe('1. mémoire entre pages : tout ou exemple, jamais un mélange silencieux', () => {
  it('un champ d’exemple manque (loyer, enfants) : la valeur reprise ne compte pas comme saisie → résultat annoncé comme exemple', () => {
    const v = { lon: 23500, hyra: 8000, barn: 2, land: 1 };
    expect(reprisSaisis([LAND, LON, HYRA, BARN], v, { lon: 23500, land: 1 })).toEqual([]);
  });
  it('tous les champs d’exemple viennent du lecteur (mémoire ou adresse) : saisie, son résultat', () => {
    const tous = [LAND, LON, { ...HYRA, remember: 'ndc-hyra' }, { ...BARN, remember: 'ndc-barn' }];
    const v = { lon: 23500, hyra: 6000, barn: 1, land: 1 };
    expect(reprisSaisis(tous, v, { lon: 23500, hyra: 6000, barn: 1, land: 1 })).toEqual(['lon', 'hyra', 'barn']);
    expect(reprisSaisis([LON, HYRA], v, { lon: 23500 }, { hyra: 6000 })).toEqual(['lon']);
  });
  it('champ donné par la page (`locked`) ou caché (`showIf`) : ne manque pas', () => {
    const v = { lon: 23500, hyra: 8000, barn: 1 };
    expect(reprisSaisis([LON, HYRA], v, { lon: 23500 }, {}, ['hyra'])).toEqual(['lon']);
    expect(reprisSaisis([LON, { ...BARN, showIf: () => false }], v, { lon: 23500 })).toEqual(['lon']);
  });
  it('câblage : le hook s’en sert ; valeurs reprises d’un cas incomplet montrées comme les siennes ; phrase fixe d’exemple tue', () => {
    const m = src('lib/mini-etat.ts');
    const effet = m.slice(m.indexOf('useEffect('), m.indexOf('}, [spec]'));
    expect(effet).toContain('reprisSaisis(spec.inputs, v0, repris, adresse, locked)');
    expect(effet).toMatch(/setTouched\(\(o\) => \(\{ \.\.\.o, \.\.\.Object\.fromEntries\(saisis\.map/);
    expect(effet).not.toMatch(/repris\[i\.id\] !== undefined && adresse\[i\.id\] === undefined && exemplaire\(i\)\)\.map\(\(i\) => \[i\.id, true\]\)/);
    expect(m).toContain('parAdresse: { ...parMemoire, ...parAdresse }');
    for (const f of ['components/calc/MiniSim.tsx', 'components/calc/MiniSimAutonome.tsx']) expect(src(f), f).toContain('supposeAffiche(exemple, spec.exemple, v, adresse || memoire)');
  });
  it('specs du site : une clé `remember` partagée garde le même sens (unité, options) d’un outil à l’autre', async () => {
    const m = await vi.importActual<{ getSpec: (k: string, l: string) => MiniSpec; KINDS?: () => string[] }>('../src/lib/mini-specs');
    const { LANG_TAGS } = await import('../src/data/site-config');
    expect(rememberDivergents(m.KINDS?.() ?? [], m.getSpec, Object.keys(LANG_TAGS)), 'même clé `remember`, sens différent : changer la clé de l’un des deux').toEqual([]);
  });
  it('cas témoins : loyer en kr/mois et en kr/an sous la même clé → signalé ; même sens → admis', () => {
    const specs: Record<string, MiniSpec> = {
      a: { title: 'A', cta: '', inputs: [{ ...HYRA, unit: 'kr/mån', remember: 'ndc-hyra' }], run: () => ({ head: ['x', '1'], rows: [] }) },
      b: { title: 'B', cta: '', inputs: [{ ...HYRA, id: 'boende', unit: 'kr/år', remember: 'ndc-hyra' }], run: () => ({ head: ['x', '1'], rows: [] }) },
      c: { title: 'C', cta: '', inputs: [{ ...HYRA, unit: 'kr/mån', remember: 'ndc-hyra' }, { ...BARN, remember: 'ndc-barn' }], run: () => ({ head: ['x', '1'], rows: [] }) },
      d: { title: 'D', cta: '', inputs: [{ ...BARN, options: [{ value: '0', label: '0' }, { value: '1', label: '1' }, { value: '2', label: '2' }], remember: 'ndc-barn' }], run: () => ({ head: ['x', '1'], rows: [] }) },
    };
    const g = (k: string) => specs[k];
    expect(rememberDivergents(['a', 'c'], g, ['sv'])).toEqual([]);
    expect(rememberDivergents(['a', 'b'], g, ['sv'])).toEqual(['ndc-hyra (sv) : a.hyra [kr/mån] ≠ b.boende [kr/år]']);
    expect(rememberDivergents(['c', 'd'], g, ['sv'])).toEqual(['ndc-barn (sv) : c.barn [1,2] ≠ d.barn [0,1,2]']);
  });
});

/** Clés `remember` portées par des champs de sens différent (unité, valeurs d'options) dans une même langue : la valeur
 *  retenue sur une page serait relue avec un autre sens sur l'autre (kr/mois relu en kr/an, « 1 » = Non relu « 1 enfant »). */
function rememberDivergents(kinds: string[], getSpec: (k: string, l: string) => MiniSpec, langues: string[]) {
  const fautes: string[] = [];
  for (const l of langues) {
    const vu = new Map<string, [string, string]>();
    for (const k of kinds) {
      let s: MiniSpec; try { s = getSpec(k, l); } catch { continue; }
      for (const i of s.inputs) {
        if (!i.remember) continue;
        const sens = [i.unit, (i.options ?? []).map((o) => o.value).filter((x) => x !== '0' || !i.choisir).sort().join(',')].filter(Boolean).join(' ; ');
        const avant = vu.get(i.remember);
        if (!avant) vu.set(i.remember, [`${k}.${i.id}`, sens]);
        else if (avant[1] !== sens) fautes.push(`${i.remember} (${l}) : ${avant[0]} [${avant[1]}] ≠ ${k}.${i.id} [${sens}]`);
      }
    }
  }
  return fautes;
}

describe('2. verdict tu : pas de ligne secondaire orpheline (point 50)', () => {
  it('réponse tue (exemple) : le libellé du seuil (« Nötig ») n’est pas affiché seul ; un verdict sans `reponse` garde son libellé', async () => {
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const etat = { spec: null as MiniSpec | null };
    vi.doMock('../src/lib/mini-specs', async (orig) => ({ ...(await orig<object>()), getSpec: () => etat.spec! }));
    const { default: MiniSim } = await import('../src/components/calc/MiniSim');
    const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');
    for (const C of [MiniSim, MiniSimAutonome]) {
      etat.spec = { title: 'T', cta: '', inputs: [HYRA], run: () => ({ head: ['Nötig', '3 Wochen'], rows: [], verdict: true, reponse: 'Ja, rechtzeitig' }) };
      const h = renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'de' }));
      expect(h).toContain('data-verdict-attente');
      expect(h).not.toContain('Nötig');
      etat.spec = { title: 'T', cta: '', inputs: [HYRA], run: () => ({ head: ['Berechtigt?', 'Ja'], rows: [], verdict: true }) };
      expect(renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'de' }))).toContain('Berechtigt?');
    }
    vi.doUnmock('../src/lib/mini-specs');
  });
});

describe('3. gros titre : taille réduite plutôt qu’un mot coupé (point 50)', () => {
  it('« Kündigungsschutzgesetz » (22 signes) tient sur une carte de 260 px ; chaque taille choisie tient à 0,68 em par signe', async () => {
    const { tailleTitre, TAILLES_PX, LARGEUR_TITRE, SIGNE_EM } = await import('../src/lib/mini-etat');
    const px = (c: string) => TAILLES_PX.find(([t]) => t === c)![1];
    expect(['text-xl', 'text-2xl', 'text-3xl']).not.toContain(tailleTitre('Kündigungsschutzgesetz'));
    expect(22 * SIGNE_EM * px(tailleTitre('Kündigungsschutzgesetz'))).toBeLessThanOrEqual(LARGEUR_TITRE);
    for (let n = 1; n <= 31; n++) for (const d of ['text-4xl', 'text-3xl', 'text-2xl'] as const) expect(n * SIGNE_EM * px(tailleTitre('x'.repeat(n), d)), `${n} signes`).toBeLessThanOrEqual(LARGEUR_TITRE);
    expect(tailleTitre('Nein: Es fehlen 220 € im Monat')).toBe('text-3xl');
    expect(tailleTitre('Sozialversicherungs-Pflicht')).toBe(tailleTitre('Sozialversicherungs')); // coupure admise au trait d'union
  });
});

describe('5. date d’exemple en jours depuis 1970 (DateField des sites allemands)', () => {
  it('`partie: "jours"` : aujourd’hui moins `joursAvant`, en jours depuis le 1970-01-01 (jour du lecteur, pas l’heure UTC)', async () => {
    const { dateDuJour } = await import('../src/lib/mini-etat');
    const d: MiniInput = { id: 'zugang', label: 'Zugang der Kündigung', def: 20400, dateExemple: { joursAvant: 10, partie: 'jours' } };
    expect(dateDuJour(d, new Date(2027, 0, 5))).toBe(Date.UTC(2026, 11, 26) / 86_400_000);
    expect(dateDuJour(d, new Date(2027, 0, 5, 23, 59))).toBe(Date.UTC(2026, 11, 26) / 86_400_000);
    expect(new Date(dateDuJour(d, new Date(2026, 10, 27))! * 86_400_000).toISOString().slice(0, 10)).toBe('2026-11-17');
  });
});

describe('7. exemple gardé dans le paragraphe citable (check-seo §21, 120 mots)', () => {
  it('exempleEnLigne : étiquette « Exemple : », même paragraphe (aucune balise de bloc), texte échappé', async () => {
    const { exempleEnLigne } = await import('../src/lib/exemple-page');
    const r = exempleEnLigne('Kronofogden lämnar ett förbehållsbelopp. <!--ex-->Maria tjänar 23 500 kr & betalar 8 000 kr i hyra.<!--/ex--> Resten går till skulden.', 'se-lon', 'sv');
    expect(r).toBe('Kronofogden lämnar ett förbehållsbelopp. <span data-exemple-texte="se-lon"><strong>Exempel:</strong> Maria tjänar 23 500 kr &amp; betalar 8 000 kr i hyra.</span> Resten går till skulden.');
    expect(r).not.toMatch(/<\/?(p|div|details)\b/);
    expect(exempleEnLigne('Sans exemple <b>ici</b>.', 'k', 'fr')).toBe('Sans exemple ici.');
    expect(exempleEnLigne('A <!--ex-->B<!--/ex-->', 'k', 'fr')).toMatch(/<strong>Exemple[\s\u00a0\u202f]:<\/strong> B/);
  });
  it('<Exemple enLigne> : un <span> dans le paragraphe, même étiquette ; le bloc replié reste la forme par défaut', () => {
    const a = src('components/Exemple.astro');
    expect(a).toMatch(/\{enLigne \? <span data-exemple-texte=\{kind\}><strong>\{libelleDp\(libellesTrame\(lang\)\.exempleTitre, lang\)\}<\/strong>\{' '\}<slot \/><\/span> : <details data-exemple-page=\{kind\} open/);
  });
  it('première saisie : le texte d’exemple de CE sujet est caché (sans script de page), celui d’un autre outil reste', async () => {
    const { annoncerSaisie } = await import('../src/lib/mini-etat');
    const spans = [{ dataset: { exempleTexte: 'se-lon' }, hidden: false }, { dataset: { exempleTexte: 'no-inkasso' }, hidden: false }, { dataset: { exempleTexte: '' }, hidden: false }];
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('document', { querySelectorAll: (s: string) => (s === '[data-exemple-texte]' ? spans : []) });
    annoncerSaisie('se-lon'); vi.unstubAllGlobals();
    expect(spans.map((s) => s.hidden)).toEqual([true, false, true]);
  });
});
