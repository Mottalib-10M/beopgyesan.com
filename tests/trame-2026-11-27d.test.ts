/**
 * 2026-11-27 (D5) — ordre des lignes du résultat, version « Après » de reports/trame-2026-11-27/AVANT-APRES-2.html §3,
 * validée par l'éditeur (testeurs d'eigenanteilrechner.de : « je cherche ce que je paie et ce que la caisse paie, je lis
 * d'abord des codes »). `rows` = l'argent payé ou reçu (3 lignes au plus) ; barème et calcul (codes, taux) dans `details`.
 * Outil qui ne rend pas d'argent (dates, délais, verdicts) : `lignesLibres: "raison"` dans la spec.
 */
import { describe, expect, it, vi } from 'vitest';
import type { MiniInput, MiniOut, MiniSpec } from '../src/lib/mini-types';

/** Montant en devise : symbole ou code de devise à côté d'un chiffre.
 *  beopgyesan.com (défaut de factory, l. 11) : « 72,680원 », « 5,500만 원 » (won en suffixe coréen) n'étaient pas une devise. */
const DEVISE = /\d[\d\s.,'’  ]*\s?(?:[만억]?\s?원|[€$£¥₹₩₺₪₱฿₫₽]|kr\b|zł|Kč|Ft\b|lei\b|CHF|EUR|USD|GBP|AUD|CAD|NZD|SGD|ZAR)|(?:[€$£¥₹₩₺₪₱฿₫₽]|\bkr\.?|CHF|EUR|USD|GBP|AUD|CAD|NZD|SGD|ZAR|\bR|\bRs\.?|\bS\$|\bA\$|\bC\$|\bNZ\$)\s?-?\d/;
const TAUX = /\d\s?%/;
/** Code ou tarif de référence sans devise : une seule « forme » avec un chiffre (« 1.1 », « LOC020 », « 2.0 »). */
const CODE = /^[\p{L}\d.\-/]*\d[\p{L}\d.\-/]*$/u;

/** Nature d'une ligne : 'devise', 'taux', 'code' ou 'texte' (d'après la valeur, 2e colonne). */
function nature(valeur: string): 'devise' | 'taux' | 'code' | 'texte' {
  const v = valeur.trim();
  if (DEVISE.test(v)) return 'devise';
  // D7 (site 24) : « 90% in under a week » est une phrase (délai), pas un taux ; un taux a deux mots au plus (« 70 % des Einkommens »).
  if (TAUX.test(v) && (v.match(/\p{L}+/gu) ?? []).length <= 2) return 'taux';
  return CODE.test(v) ? 'code' : 'texte';
}

/** Fautes d'une réponse : taux ou code avant la 1re ligne en devise ; plus de 3 lignes quand `details` existe. */
function fautesLignes(o: MiniOut): string[] {
  const f: string[] = [];
  const premiere = o.rows.findIndex(([, v]) => nature(v) === 'devise');
  for (const [l, v] of o.rows.slice(0, premiere < 0 ? o.rows.length : premiere)) {
    const n = nature(v);
    if (n === 'taux' || n === 'code') f.push(`« ${l} : ${v} » (${n}) avant l’argent : la mettre dans \`details\``);
  }
  if (o.details && o.rows.length > 3) f.push(`${o.rows.length} lignes avec \`details\` : 3 au plus, le reste dans \`details\``);
  return f;
}

/** Parcourt chaque spec du site (valeurs d'exemple, puis chaque option des champs à choix). */
function lignesHorsRegle(kinds: string[], getSpec: (k: string, l: string) => MiniSpec, langues: string[]) {
  const fautes = new Set<string>();
  for (const k of kinds) for (const l of langues) {
    let s: MiniSpec; try { s = getSpec(k, l); } catch { continue; }
    if (s.lignesLibres?.trim()) continue;
    const v0 = Object.fromEntries(s.inputs.map((i) => [i.id, i.choisir && i.options ? Number(i.options[0].value) : i.def]));
    const tous = Object.fromEntries(s.inputs.map((i) => [i.id, true]));
    const essai = (v: Record<string, number>) => {
      let o: MiniOut; try { o = s.run(v, tous); } catch { return; }
      if (o && !o.vide) for (const x of fautesLignes(o)) fautes.add(`${k} (${l}) : ${x}`);
    };
    essai(v0);
    for (const i of s.inputs.filter((x) => x.options && (!x.showIf || x.showIf(v0)))) for (const o of i.options!) essai({ ...v0, [i.id]: Number(o.value) });
  }
  return [...fautes];
}

// Témoin : la couronne d'eigenanteilrechner.de, avant et après (maquette §3).
const BONUS: MiniInput = { id: 'bonus', label: 'Bonusheft', def: 1, options: [{ value: '1', label: 'Nein' }, { value: '2', label: '5 Jahre' }] };
const AVANT: MiniOut = { head: ['Ihr Eigenanteil', '512 €'], rows: [['Befund', '1.1'], ['Regelversorgung', '834 €'], ['Festzuschuss (60 % der Regelversorgung)', '500 €'], ['Mit Bonus (70 %)', '584 €'], ['Kasse zahlt', '500 €'], ['Rechnung gesamt', '1 012 €']] };
const APRES: MiniOut = { head: ['Sie zahlen', '512 €'], rows: [['Die Kasse zahlt', '500 €'], ['Rechnung gesamt', '1 012 €'], ['Mit Bonusheft (5 Jahre)', 'Sie zahlen 428 €']],
  details: [['Befund', '1.1'], ['Regelversorgung', '834 €'], ['Festzuschuss: 60 % von 834 €', '500 €'], ['Mit Bonus: 70 %', '584 €']] };
const specDe = (out: MiniOut, extra: Partial<MiniSpec> = {}) => (): MiniSpec => ({ title: 'Krone', cta: '', inputs: [BONUS], run: () => out, ...extra });

describe('D5. argent d’abord, barème dans « Détails »', () => {
  it('nature d’une ligne : devise, taux, code, texte', () => {
    for (const v of ['500 €', '€1,012', '1 012 €', 'Sie zahlen 428 €', '£95', '12 500 kr', '300 zł', 'CHF 40', 'R 1 200', '$0']) expect(nature(v), v).toBe('devise');
    for (const v of ['60 %', '70%', '7,5 %', '70 % des Einkommens', 'bis 30 %']) expect(nature(v), v).toBe('taux');
    for (const v of ['1.1', 'LOC020', '2026-12-01', '14']) expect(nature(v), v).toBe('code');
    for (const v of ['Included', 'No fee: write 0 under fees paid', '3 Wochen', 'HM Land Registry', '90% in under a week']) expect(nature(v), v).toBe('texte');
  });
  it('témoin : l’ordre d’avant (Befund, taux, puis la caisse) est refusé ; celui d’après passe', () => {
    const avant = lignesHorsRegle(['krone'], specDe(AVANT), ['de']);
    expect(avant).toEqual(['krone (de) : « Befund : 1.1 » (code) avant l’argent : la mettre dans `details`']);
    expect(lignesHorsRegle(['krone'], specDe(APRES), ['de'])).toEqual([]);
  });
  it('un taux avant la 1re ligne en devise est refusé, après elle il est admis ; plus de 3 lignes avec `details` refusé', () => {
    expect(fautesLignes({ head: ['x', '1 €'], rows: [['Taux', '60 %'], ['Caisse', '500 €']] })).toHaveLength(1);
    expect(fautesLignes({ head: ['x', '1 €'], rows: [['Caisse', '500 €'], ['Taux', '60 %']] })).toEqual([]);
    expect(fautesLignes({ ...APRES, rows: [...APRES.rows, ['Autre', 'Texte']] })).toEqual(['4 lignes avec `details` : 3 au plus, le reste dans `details`']);
    expect(fautesLignes({ ...APRES, details: undefined, rows: [...APRES.rows, ['Autre', 'Texte']] })).toEqual([]);
  });
  it('outil sans argent (dates, délais) : refusé sans raison, admis avec `lignesLibres: "raison"`', () => {
    const dates: MiniOut = { head: ['Nächster Zahltag', '30.12.2026'], rows: [['Tage bis dahin', '33'], ['Danach', '29.01.2027']] };
    expect(lignesHorsRegle(['zahltag'], specDe(dates), ['de'])).toHaveLength(2);
    expect(lignesHorsRegle(['zahltag'], specDe(dates, { lignesLibres: 'Zahltermine: kein Geldbetrag' }), ['de'])).toEqual([]);
  });
  it('specs du site : argent d’abord, 3 lignes au plus avec `details` (ou `lignesLibres: "raison"`)', async () => {
    const m = await vi.importActual<{ getSpec: (k: string, l: string) => MiniSpec; KINDS?: () => string[] }>('../src/lib/mini-specs');
    const { LANG_TAGS } = await import('../src/data/site-config');
    expect(lignesHorsRegle(m.KINDS?.() ?? [], m.getSpec, Object.keys(LANG_TAGS)), 'mini-specs : barème et calcul dans `details` (MiniOut.rows), ou `lignesLibres: "raison"`').toEqual([]);
  });
  it('rendu : la 1re ligne sous le gros chiffre est en valeur (MiniSim, MiniSimAutonome), pas les lignes de « Détails »', async () => {
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    vi.doMock('../src/lib/mini-specs', async (orig) => ({ ...(await orig<object>()), getSpec: specDe(APRES) }));
    const { default: MiniSim } = await import('../src/components/calc/MiniSim');
    const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');
    for (const C of [MiniSim, MiniSimAutonome]) {
      const h = renderToStaticMarkup(createElement(C, { kind: 'krone', lang: 'de' }));
      expect(h.match(/data-fort/g), C.name).toHaveLength(1);
      expect(h.slice(h.indexOf('data-fort'), h.indexOf('data-fort') + 400)).toContain('Die Kasse zahlt');
    }
    vi.doUnmock('../src/lib/mini-specs');
  });
});
