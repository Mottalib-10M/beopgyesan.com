/**
 * 2026-11-27 — les 5 reproches qui reviennent sur presque tous les sites (testeurs du 26/11 ; défauts 23 à 47 de
 * reports/trame-2026-11-26/DEFAUTS-A-CORRIGER.md), réglés à la source dans les composants de la trame :
 *  1. le gros chiffre est la réponse (`out.reponse`, `<Head reponse>`) ; un verdict tu ne laisse rien le contredire ;
 *  2. une ligne « Étape suivante » sous le résultat, que chaque spec fournit (ou déclare absente avec une raison) ;
 *     2026-11-27 (soir) : elle suit la réponse (`out.ensuite` par issue, ou `memeEnsuite` qui dit pourquoi) ;
 *  3. exemple qui ne reste pas figé : un clic vaut saisie, bloc <Exemple> qui se replie, exemple de la page, date
 *     d'exemple depuis aujourd'hui, mention cohérente avec l'adresse ;
 *  4. champ décisif jamais dans le repli, repli qui ne dit plus « facultatif » ;
 *  5. petits défauts d'écran communs.
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LIBELLES_TRAME, libelleDp } from '../src/lib/libelles-trame';
import { annoncerSaisie, choixPresse, dansRepli, dateDuJour, enBoutons, groupeDe, marquerSaisi, supposeAffiche, tailleTitre } from '../src/lib/mini-etat';
import { displayDate, formatNumber } from '../src/lib/format';
import type { MiniInput, MiniOut, MiniSpec } from '../src/lib/mini-types';

const NON_OUI = [{ value: '1', label: 'No' }, { value: '2', label: 'Yes' }];
const REVENU: MiniInput = { id: 'rev', label: 'Income', def: 1500, unit: '€/month' };
const MARIE: MiniInput = { id: 'mar', label: 'Married?', def: 1, options: NON_OUI, help: 'Civil partners count as married.' };
const spec: { courant: MiniSpec | null } = { courant: null };
afterEach(() => { spec.courant = null; });
const base = (out: Partial<MiniOut> = {}, extra: Partial<MiniSpec> = {}): MiniSpec => ({
  title: 'T', cta: '', inputs: [REVENU, MARIE], ...extra,
  run: () => ({ head: ['Minimum income', '€1,380 a month'], rows: [['Margin', '€120']], ...out }),
});
vi.mock('../src/lib/mini-specs', async (orig) => ({ ...(await orig<object>()), getSpec: () => spec.courant ?? base() }));
const { default: MiniSim } = await import('../src/components/calc/MiniSim');
const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');
const { Head, Shell, EtapeSuivante } = await import('../src/components/calc/kit');
const { default: NumberField } = await import('../src/components/ui/NumberField');
const src = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
const rendu = (C: typeof MiniSim, p: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en', ...p }));
const DEUX = [MiniSim, MiniSimAutonome];

describe('1. le gros chiffre est la réponse', () => {
  it('out.reponse en gros, le seuil (head) en ligne secondaire', () => {
    spec.courant = base({ reponse: 'Yes, €120 to spare' });
    for (const C of DEUX) {
      const h = rendu(C, { saisiParLeLecteur: true });
      expect(h).toMatch(/<p data-reponse="true"[^>]*text-3xl[^>]*>Yes, €120 to spare<\/p><p data-seuil="true"[^>]*>Minimum income: <span[^>]*>€1,380 a month<\/span>/);
    }
  });
  it('verdict tu (exemple) : ni alerte, ni lignes, ni étape suivante qui le contrediraient (défaut 23)', () => {
    // 27f : sans bouton d'exemple enfoncé (un bouton enfoncé montre le verdict sous la mention, voir 27f §1).
    spec.courant = base({ verdict: true, alert: 'Not eligible: income too low.', ensuite: { texte: 'Apply online.' } }, { inputs: [REVENU] });
    for (const C of DEUX) {
      const h = rendu(C);
      expect(h).toContain('data-verdict-attente');
      expect(h).not.toContain('data-alerte');
      expect(h).not.toContain('€120');
      expect(h).not.toContain('data-ensuite');
    }
  });
  it('kit : <Head reponse> en gros, label : valeur dessous', () => {
    const h = renderToStaticMarkup(createElement(Head, { label: 'Minimum income', value: '€1,380', reponse: 'No: €163 short' }));
    expect(h).toMatch(/data-reponse="true"[^>]*>No: €163 short<\/p><p data-seuil="true"[^>]*>Minimum income: <span[^>]*>€1,380<\/span>/);
  });
});

describe('2. étape suivante sous le résultat', () => {
  it('spec.ensuite affichée (texte + lien), out.ensuite la remplace', () => {
    spec.courant = base({}, { ensuite: { texte: 'Book an appointment at the consulate.', lien: ['Consulate page →', '/en/consulate/'] } });
    for (const C of DEUX) expect(rendu(C)).toMatch(/data-ensuite="true"[^>]*><span[^>]*>Next step:<\/span> Book an appointment at the consulate\. <a href="\/en\/consulate\/"[^>]*>Consulate page →<\/a>/);
    spec.courant = base({ ensuite: { texte: 'See which countries your income reaches.' } }, { ensuite: { texte: 'Generic.' } });
    for (const C of DEUX) { const h = rendu(C); expect(h).toContain('See which countries your income reaches.'); expect(h).not.toContain('Generic.'); }
  });
  it('kit : <EtapeSuivante>', () => {
    expect(renderToStaticMarkup(createElement(EtapeSuivante, { texte: 'File the form.' }))).toMatch(/data-ensuite="true"[^>]*><span[^>]*>Next step:<\/span> File the form\./);
  });
  it('libellé dans les 19 langues', () => {
    expect(Object.keys(LIBELLES_TRAME)).toHaveLength(19);
    for (const [c, l] of Object.entries(LIBELLES_TRAME)) { expect(l.ensuite, c).toBeTruthy(); expect(l.exempleTitre, c).toBeTruthy(); }
    expect(LIBELLES_TRAME.fr.ensuite).toBe('Étape suivante');
  });
  it('specs du site : chacune a une étape suivante, ou dit pourquoi elle n’en a pas (`sansEnsuite`)', async () => {
    const m = await vi.importActual<{ getSpec: (k: string, l: string) => MiniSpec; KINDS?: () => string[] }>('../src/lib/mini-specs');
    const { LANG_TAGS } = await import('../src/data/site-config');
    const sans: string[] = [];
    for (const k of m.KINDS?.() ?? []) for (const l of Object.keys(LANG_TAGS)) {
      let s: MiniSpec; try { s = m.getSpec(k, l); } catch { continue; }
      if (!s.ensuite?.texte.trim() && !s.sansEnsuite?.trim() && !ensuiteParReponse(s)) sans.push(`${k} (${l})`);
    }
    expect(sans, 'mini-specs : `ensuite: { texte, lien? }` ou `sansEnsuite: "raison"`').toEqual([]);
  });
  it('cas témoins (2026-11-27) : deux réponses, une seule étape → signalé ; une étape par issue, ou `memeEnsuite`, → admis', () => {
    const s = (ens: (v: Record<string, number>) => MiniOut['ensuite'], extra: Partial<MiniSpec> = {}) => (): MiniSpec => ({
      title: 'T', cta: '', inputs: [REVENU, MARIE], ensuite: { texte: 'Generic.' }, ...extra,
      run: (v) => ({ head: ['Min', '€1'], rows: [], reponse: v.mar === 2 ? 'Yes' : 'No', ensuite: ens(v) }) });
    expect(ensuiteFigee(['k'], s(() => undefined), ['en'])).toEqual(['k (en) : 2 réponses, 1 étape suivante']);
    expect(ensuiteFigee(['k'], s((v) => ({ texte: v.mar === 2 ? 'Apply.' : 'Appeal.' })), ['en'])).toEqual([]);
    expect(ensuiteFigee(['k'], s(() => undefined, { memeEnsuite: 'Both answers go to the same office.' }), ['en'])).toEqual([]);
    expect(ensuiteFigee(['k'], s(() => undefined, { sansEnsuite: 'List only.', ensuite: undefined }), ['en'])).toEqual([]);
    // D7 (site 25) : un montant dans `reponse` n'est pas une autre réponse.
    const montant = (): MiniSpec => ({ ...s(() => undefined)(), run: (v) => ({ head: ['Min', '€1'], rows: [], reponse: v.mar === 2 ? '€1,380 a month' : '€920 a month' }) });
    expect(ensuiteFigee(['k'], montant, ['en'])).toEqual([]);
    // D7 : étape donnée seulement par chaque réponse (`out.ensuite`), sans `spec.ensuite` → admise.
    expect(ensuiteParReponse(s((v) => ({ texte: v.mar === 2 ? 'Apply.' : 'Appeal.' }), { ensuite: undefined })())).toBeTruthy();
    expect(ensuiteParReponse(s(() => undefined, { ensuite: undefined })())).toBeFalsy();
  });
  it('specs du site : l’étape suivante suit la réponse (`out.ensuite` par issue, ou `memeEnsuite: "raison"`)', async () => {
    const m = await vi.importActual<{ getSpec: (k: string, l: string) => MiniSpec; KINDS?: () => string[] }>('../src/lib/mini-specs');
    const { LANG_TAGS } = await import('../src/data/site-config');
    expect(ensuiteFigee(m.KINDS?.() ?? [], m.getSpec, Object.keys(LANG_TAGS)), 'mini-specs : `ensuite` dans `run` selon la réponse, ou `memeEnsuite: "raison"`').toEqual([]);
  });
});

/** Valeurs d'exemple d'une spec (un champ `choisir` prend sa 1re option) et tous les champs marqués saisis. */
const exempleDe = (s: MiniSpec) => [Object.fromEntries(s.inputs.map((i) => [i.id, i.choisir && i.options ? Number(i.options[0].value) : i.def])), Object.fromEntries(s.inputs.map((i) => [i.id, true]))] as const;
/** D7 : étape suivante donnée par la réponse (`run(exemple).ensuite`), sans `spec.ensuite` ; ensuiteFigee vérifie chaque issue. */
const ensuiteParReponse = (s: MiniSpec) => { try { return s.run(...exempleDe(s))?.ensuite?.texte.trim(); } catch { return ''; } };
/** Réponse comparable : les chiffres sont effacés (D7, site 25 : un montant dans `reponse` n'est pas une autre réponse). */
const cleReponse = (o: MiniOut | null) => (o ? o.reponse ?? (o.verdict ? o.head[1] : undefined) : undefined)?.replace(/\d[\d\s.,'’\u00a0\u202f]*/g, '#');

/** Specs dont la réponse change selon un choix (liste, boutons) alors que l'étape suivante reste la même (gruendungsrechner.de :
 *  le test passait avec une étape fixe). Ne lit que les champs à options ; une spec sans étape relève du test au-dessus. */
function ensuiteFigee(kinds: string[], getSpec: (k: string, l: string) => MiniSpec, langues: string[]) {
  const fautes: string[] = [];
  const cle = cleReponse;
  for (const k of kinds) for (const l of langues) {
    let s: MiniSpec; try { s = getSpec(k, l); } catch { continue; }
    if (s.memeEnsuite?.trim() || s.sansEnsuite?.trim()) continue;
    const v0 = Object.fromEntries(s.inputs.map((i) => [i.id, i.choisir && i.options ? Number(i.options[0].value) : i.def]));
    const tous = Object.fromEntries(s.inputs.map((i) => [i.id, true]));
    const reponses = new Set<string>(), etapes = new Set<string>();
    const essai = (v: Record<string, number>) => {
      let o: MiniOut | null; try { o = s.run(v, tous); } catch { return; }
      const r = cle(o), e = (o?.ensuite ?? s.ensuite)?.texte;
      if (r !== undefined && e) { reponses.add(r); etapes.add(e); }
    };
    essai(v0);
    for (const i of s.inputs.filter((x) => x.options && (!x.showIf || x.showIf(v0)))) for (const o of i.options!) essai({ ...v0, [i.id]: Number(o.value) });
    if (reponses.size > 1 && etapes.size === 1) fautes.push(`${k} (${l}) : ${reponses.size} réponses, 1 étape suivante`);
  }
  return fautes;
}

describe('3. l’exemple ne reste pas figé', () => {
  it('(a) un choix par bouton ou par liste vaut saisie, champ parti vide (`choisir`) compris', () => {
    expect(marquerSaisi({}, 'st')).toEqual({ st: true });
    const t = { st: true }; expect(marquerSaisi(t, 'st')).toBe(t); // inchangé : pas de rendu inutile
    const m = src('lib/mini-etat.ts');
    const corps = m.slice(m.indexOf('const choisirValeur'), m.indexOf('const set ='));
    expect(corps).toContain('marquerSaisi(o, id)');
    expect(corps).not.toContain('exemplaire(i)');
  });
  it('(a) une fois saisi : ni mention d’exemple ni « Enter your own details »', () => {
    spec.courant = base({ verdict: true });
    for (const C of DEUX) { const h = rendu(C, { saisiParLeLecteur: true }); expect(h).not.toContain('data-exemple='); expect(h).not.toContain('data-verdict-attente'); }
  });
  it('(b) bloc <Exemple> de la page : étiqueté, ouvert, se replie à la première saisie (événement des outils)', () => {
    const a = src('components/Exemple.astro');
    expect(a).toContain('exempleTitre');
    expect(a).toMatch(/<details data-exemple-page=\{kind\} open/);
    expect(a).toContain("addEventListener('trame:saisie'");
    expect(a).toContain('d.open = false');
    // 27f : une valeur reprise (mémoire, adresse) cache aussi la phrase d'exemple de la page.
    for (const f of ['components/calc/MiniSim.tsx', 'components/calc/MiniSimAutonome.tsx']) expect(src(f), f).toMatch(/useEffect\(\(\) => \{ if \(saisi \|\| Object\.keys\(parAdresse\)\.length\) annoncerSaisie\(kind\); \}, \[saisi, parAdresse, kind\]\)/);
    const vu: unknown[] = [];
    const w = new EventTarget(); w.addEventListener('trame:saisie', (e) => vu.push((e as CustomEvent).detail));
    vi.stubGlobal('window', w); annoncerSaisie('krone'); vi.unstubAllGlobals();
    expect(vu).toEqual([{ kind: 'krone' }]);
  });
  it('(c) l’exemple de la page l’emporte sur celui de la spec', () => {
    expect(supposeAffiche('Example for a divorce in Seoul', 'Example for an estate', {}, false)).toBe('Example for a divorce in Seoul');
    spec.courant = base({}, { exemple: 'Example for an estate' });
    for (const C of DEUX) { const h = rendu(C, { exemple: 'Example for a divorce in Seoul' }); expect(h).toContain('Example for a divorce in Seoul'); expect(h).not.toContain('estate'); }
  });
  it('(d) date d’exemple calculée depuis aujourd’hui, hors du repli', () => {
    const d = (partie: 'a' | 'm' | 'j' | 'aaaammjj'): MiniInput => ({ id: 'd', label: 'Date', def: 15, dateExemple: { joursAvant: 10, partie }, avance: true });
    const auj = new Date(2027, 0, 5);
    expect([dateDuJour(d('a'), auj), dateDuJour(d('m'), auj), dateDuJour(d('j'), auj), dateDuJour(d('aaaammjj'), auj)]).toEqual([2026, 12, 26, 20261226]);
    expect(dansRepli(d('j'))).toBe(false);
    const m = src('lib/mini-etat.ts');
    expect(m.slice(m.indexOf('useEffect('), m.indexOf('}, [spec]'))).toContain('dateDuJour(i)');
  });
  it('(e) valeurs venues de l’adresse : la phrase fixe d’exemple n’est plus dite (elle contredirait l’écran)', () => {
    expect(supposeAffiche(undefined, 'Example for a £180,000 mortgage', {}, true)).toBeUndefined();
    expect(supposeAffiche('Example for Texas', undefined, {}, true)).toBeUndefined();
    expect(supposeAffiche(undefined, (v) => `Example for a £${v.m} mortgage`, { m: 30000 }, true)).toBe('Example for a £30000 mortgage');
    expect(supposeAffiche(undefined, 'Example for a £180,000 mortgage', {}, false)).toBe('Example for a £180,000 mortgage');
  });
});

describe('4. champ décisif jamais dans le repli', () => {
  it('`decisif` sort le champ du repli, même avec `avance`', () => {
    const STATUT: MiniInput = { id: 'sta', label: 'Status', def: 1, options: [{ value: '1', label: 'Employee' }, { value: '2', label: 'Self-employed' }, { value: '3', label: 'Retired' }, { value: '4', label: 'Student' }, { value: '5', label: 'Other' }, { value: '6', label: 'None' }], avance: true, decisif: true };
    const FRAIS: MiniInput = { id: 'fr', label: 'Fees', def: 90, unit: '€', avance: true };
    expect([dansRepli(STATUT), dansRepli(FRAIS)]).toEqual([false, true]);
    spec.courant = base({}, { inputs: [REVENU, STATUT, FRAIS] });
    for (const C of DEUX) {
      const h = rendu(C);
      const repli = h.slice(h.indexOf('data-repli'));
      expect(repli).not.toContain('m-k-sta');
      expect(h).toContain('id="m-k-sta"');
      expect(repli).toContain('m-k-fr');
    }
  });
  it('le repli ne dit plus « facultatif » dans aucune langue', () => {
    for (const [c, l] of Object.entries(LIBELLES_TRAME)) expect(l.plusDeReglages(3), c).not.toMatch(/optional|facultati|opcional|freiwillig|facoltativ|opcjonaln|valfri|valgfri|valinnai|isteğe|opsional|προαιρετ|可选|任意|اختياري|선택/i);
  });
  it('specs du site : un champ du repli qui renverse la réponse est marqué `decisif`', async () => {
    const m = await vi.importActual<{ getSpec: (k: string, l: string) => MiniSpec; KINDS?: () => string[] }>('../src/lib/mini-specs');
    const { LANG_TAGS } = await import('../src/data/site-config');
    expect(renverseurs(m.KINDS?.() ?? [], m.getSpec, Object.keys(LANG_TAGS)), 'mettre `decisif: true` à ces champs').toEqual([]);
  });
  it('cas témoin : un Oui / Non replié qui change la réponse est signalé', () => {
    const s = (): MiniSpec => ({ title: 'T', cta: '', inputs: [REVENU, { ...MARIE, avance: true }], run: (v) => ({ head: ['Min', '€1'], rows: [], reponse: v.mar === 2 ? 'Yes' : 'No' }) });
    expect(renverseurs(['k'], s, ['en'])).toEqual(['k.mar (en)']);
    const m = (): MiniSpec => ({ ...s(), run: (v) => ({ head: ['Min', '€1'], rows: [], reponse: v.mar === 2 ? 'You pay €1,380' : 'You pay €920' }) });
    expect(renverseurs(['k'], m, ['en']), 'D7 : un montant qui change n’est pas une réponse renversée').toEqual([]);
  });
});

/** Champs rangés dans le repli dont une autre option change la réponse (`reponse`, ou le gros chiffre d'un verdict). */
function renverseurs(kinds: string[], getSpec: (k: string, l: string) => MiniSpec, langues: string[]) {
  const fautes: string[] = [];
  const cle = cleReponse;
  for (const k of kinds) for (const l of langues) {
    let s: MiniSpec; try { s = getSpec(k, l); } catch { continue; }
    const v0 = Object.fromEntries(s.inputs.map((i) => [i.id, i.choisir && i.options ? Number(i.options[0].value) : i.def]));
    const tous = Object.fromEntries(s.inputs.map((i) => [i.id, true]));
    const essai = (v: Record<string, number>) => { try { return s.run(v, tous); } catch { return null; } };
    const ref = cle(essai(v0));
    if (ref === undefined) continue;
    for (const i of s.inputs.filter((x) => dansRepli(x) && x.options && (!x.showIf || x.showIf(v0)))) {
      if (i.options!.some((o) => { const r = cle(essai({ ...v0, [i.id]: Number(o.value) })); return r !== undefined && r !== ref; })) fautes.push(`${k}.${i.id} (${l})`);
    }
  }
  return fautes;
}

describe('5. petits défauts d’écran communs', () => {
  it('unité longue : la marge droite suit sa longueur (plus de pr-14 fixe)', () => {
    const h = renderToStaticMarkup(createElement(NumberField, { id: 'a', label: 'Income', value: 1500, onChange: () => {}, unit: '€/month', lang: 'en' }));
    expect(h).toContain('padding-right:4.75rem');
    expect(h).not.toContain('pr-14');
    spec.courant = { ...base(), inputs: [REVENU] };
    expect(rendu(MiniSimAutonome)).toContain('padding-right:4.75rem');
  });
  it('« Details » et « Sources » : des boutons avec chevron', () => {
    spec.courant = base({ details: 'Long text.', sources: 'Law 1.' });
    for (const C of DEUX) {
      const h = rendu(C, { saisiParLeLecteur: true });
      for (const t of ['Details', 'Sources']) expect(h).toMatch(new RegExp(`<summary class="[^"]*rounded-md border[^"]*"[^>]*>${t}<svg`));
    }
  });
  it('libellé-question : pas de « ?: »', () => {
    expect(libelleDp('Married?', 'en')).toBe('Married?');
    expect(libelleDp('Income', 'fr')).toBe('Income :');
    spec.courant = base({}, { inputs: [REVENU, { ...MARIE, avance: true }] });
    for (const C of DEUX) expect(rendu(C)).not.toContain('?:');
  });
  it('mémoire : mots simples et rassurants dans les 19 langues', () => {
    expect(LIBELLES_TRAME.fr.oublier).toBe('Effacer mon choix');
    expect(LIBELLES_TRAME.en.oublier).toBe('Clear my choice');
    expect(LIBELLES_TRAME.fr.memoire).toMatch(/reste sur cet appareil.*envoyé nulle part/);
    expect(LIBELLES_TRAME.en.memoire).toMatch(/stays on this device.*never sent anywhere/);
    for (const [c, l] of Object.entries(LIBELLES_TRAME)) {
      expect(l.memoire, c).not.toMatch(/can use it|s’en servent|la usan|nutzen sie|la usano|usam-na|gebruiken haar|korzystają z niego/);
      expect(['Forget it', 'L’oublier', 'Olvidarla', 'Vergessen', 'Dimentica'], c).not.toContain(l.oublier);
    }
  });
  it('année : sans séparateur de milliers par défaut', () => {
    const AN: MiniInput = { id: 'an', label: 'Year of arrival', def: 2026 };
    expect([groupeDe(AN), groupeDe(REVENU), groupeDe({ ...AN, groupe: true })]).toEqual([false, true, true]);
    spec.courant = base({}, { inputs: [AN, { ...AN, id: 'an2', avance: true }] });
    for (const C of DEUX) { const h = rendu(C); expect(h).not.toContain('2,026'); expect(h).toContain('2026'); }
  });
  it('format : 4 chiffres groupés en italien ; date dans la langue-pays du site', async () => {
    expect(formatNumber(4000, 0, 'it')).toBe('4.000');
    const { LOCALE_TAG } = await import('../src/data/site-config');
    const langue = LOCALE_TAG.split('-')[0];
    expect(displayDate('2026-11-05', langue)).toBe(displayDate('2026-11-05', LOCALE_TAG));
    expect(displayDate('2026-11-05', langue)).toBe(new Date('2026-11-05T00:00:00Z').toLocaleDateString(LOCALE_TAG, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^1 /, LOCALE_TAG.startsWith('fr') ? '1er ' : '1 '));
  });
  it('Oui / Non (≤ 5 options) en boutons même avec une valeur d’exemple : enfoncé par l’exemple (27f), aide affichée, mention', () => {
    expect(enBoutons(MARIE)).toBe(true);
    expect(choixPresse(MARIE, { mar: 1 }, '1')).toBe(true);
    for (const C of DEUX) {
      const h = rendu(C);
      expect(h).toContain('data-boutons');
      expect(h).not.toContain('<select');
      expect(h).toMatch(/aria-pressed="true" data-par-exemple=""[^>]*>No</);
      expect(h).toContain('Civil partners count as married.');
      expect(h).not.toContain('Example: No');
      expect(h).toContain('data-exemple=');
      const s = rendu(C, { saisiParLeLecteur: true });
      expect(s).toMatch(/aria-pressed="true"[^>]*>No</);
      expect(s).not.toContain('data-par-exemple');
    }
  });
  it('spec mémoïsée (rendus en boucle, défauts 34, 37) : getSpec appelé dans un useMemo qui dépend de kind et lang, plus au besoin d’autres valeurs simples (jour du lecteur)', async () => {
    // 2026-11-27 (D4, point 50) : on teste le comportement, plus le texte exact (arbeitnehmerrechner.de devait doubler le useMemo).
    const deps: Array<unknown[] | null> = []; let dansMemo: unknown[] | null = null;
    vi.resetModules();
    vi.doMock('react', async (orig) => { const R = await orig<typeof import('react')>();
      const useMemo = <T,>(f: () => T, d: unknown[]) => R.useMemo(() => { const avant = dansMemo; dansMemo = d; try { return f(); } finally { dansMemo = avant; } }, d);
      return { ...R, default: { ...R, useMemo }, useMemo }; });
    vi.doMock('../src/lib/mini-specs', async (orig) => ({ ...(await orig<object>()), getSpec: () => { deps.push(dansMemo); return base(); } }));
    for (const f of ['../src/components/calc/MiniSim', '../src/components/calc/MiniSimAutonome']) {
      const { default: C } = await import(f);
      deps.length = 0; renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'en' }));
      expect(deps.length, f).toBeGreaterThan(0);
      for (const d of deps) {
        expect(d, `${f} : getSpec hors d’un useMemo (spec neuve à chaque rendu → rendus en boucle)`).not.toBeNull();
        expect(d).toEqual(expect.arrayContaining(['k', 'en']));
        expect(d!.every((x) => x === null || typeof x !== 'object'), `${f} : dépendance objet ou fonction (neuve à chaque rendu)`).toBe(true);
      }
    }
    vi.doUnmock('react'); vi.doUnmock('../src/lib/mini-specs'); vi.resetModules();
  });
  it('gros chiffre sans mot coupé : la taille suit le mot le plus long', () => {
    expect(tailleTitre('€1,380')).toBe('text-3xl');
    expect(tailleTitre('Einzelunternehmen')).toBe('text-xl'); // 2026-11-27 (D4, point 50) : mesure prudente, voir 27c §3
    expect(tailleTitre('Kündigungsschutzklagefrist')).toBe('text-sm');
    expect(tailleTitre('€1,380', 'text-4xl')).toBe('text-4xl');
    spec.courant = { ...base(), run: () => ({ head: ['Rechtsform', 'Einzelunternehmen'], rows: [] }) };
    for (const C of DEUX) { const h = rendu(C, { saisiParLeLecteur: true }); expect(h).toMatch(/text-xl"[^>]*>Einzelunternehmen</); expect(h).not.toContain('overflow-wrap:anywhere]">Einzel'); }
    const k = renderToStaticMarkup(createElement(Shell, { id: 'c', lang: 'de', form: null, result: createElement(Head, { label: 'Rechtsform', value: 'Einzelunternehmen' }) }));
    expect(k).toMatch(/text-xl[^"]*">Einzelunternehmen</);
  });
});
