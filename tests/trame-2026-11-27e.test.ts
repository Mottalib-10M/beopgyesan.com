/**
 * 2026-11-27 (AVANT-APRES-2 §2, validé par l'éditeur) : le repli des autres données du calcul dit ce qu'il contient,
 * combien, et que cela change le résultat : « Affiner le calcul : 3 autres données » / « Elles changent le résultat.
 * Pour l'instant : ». « valeurs d'exemple » sortait du titre lu « pas pour moi » (sites ko et de).
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LIBELLES_TRAME } from '../src/lib/libelles-trame';
import type { MiniInput, MiniSpec } from '../src/lib/mini-types';

// Mots des anciens titres (« exemple », « facultatif ») dans les 19 langues.
const ANCIENS = /exempl|example|ejemplo|beispiel|esempio|voorbeeld|przyk|exempel|eksempel|esimerk|örnek|contoh|παράδειγ|παραδείγ|示例|例|مثال|예시|optional|facultati|opcional|freiwillig|facoltativ|opcjonaln|valfri|valgfri|valinnai|isteğe|opsional|προαιρετ|可选|任意|اختياري|선택/i;
// Langues sans pluriel après un nombre : la forme « 1 » est la forme « 3 » (le test le vérifie aussi).
const SANS_PLURIEL = ['tr', 'id', 'ko'];

describe('titre du repli : « Affiner le calcul : N autres données »', () => {
  it('19 langues : plus de « exemple » ni « facultatif », le nombre, un singulier propre', () => {
    expect(Object.keys(LIBELLES_TRAME)).toHaveLength(19);
    for (const [c, l] of Object.entries(LIBELLES_TRAME)) {
      for (const n of [1, 2, 3, 5, 12, 22]) {
        expect(l.plusDeReglages(n), `${c} ${n}`).not.toMatch(ANCIENS);
        expect(l.actuellement(n), `${c} ${n}`).not.toMatch(ANCIENS);
        if (c !== 'ar' || n > 2) expect(l.plusDeReglages(n), `${c} ${n}`).toContain(String(n));
      }
      const forme = (n: number) => `${l.plusDeReglages(n)} | ${l.actuellement(n)}`.replace(String(n), '#');
      if (SANS_PLURIEL.includes(c)) expect(forme(1), c).toBe(forme(3));
      else expect(forme(1), c).not.toBe(forme(3));
    }
  });
  it('références de la maquette', () => {
    expect(LIBELLES_TRAME.fr.plusDeReglages(3)).toBe('Affiner le calcul : 3 autres données');
    expect(LIBELLES_TRAME.fr.plusDeReglages(1)).toBe('Affiner le calcul : 1 autre donnée');
    expect(LIBELLES_TRAME.fr.actuellement(3)).toBe('Elles changent le résultat. Pour l’instant');
    expect(LIBELLES_TRAME.de.plusDeReglages(3)).toBe('Genauer rechnen: 3 weitere Angaben');
    expect(LIBELLES_TRAME.de.actuellement(3)).toBe('Sie ändern das Ergebnis. Derzeit');
    expect(LIBELLES_TRAME.ko.plusDeReglages(3)).toBe('더 정확하게 계산하기: 다른 항목 3개');
    expect(LIBELLES_TRAME.ko.actuellement(3)).toBe('결과가 달라집니다. 지금 값');
    expect(LIBELLES_TRAME.en.plusDeReglages(3)).toBe('Refine the result: 3 more details');
    expect(LIBELLES_TRAME.en.actuellement(3)).toBe('They change the result. Right now');
    expect([2, 5, 12, 22].map((n) => LIBELLES_TRAME.pl.plusDeReglages(n).split(' ').pop())).toEqual(['informacje', 'informacji', 'informacji', 'informacje']);
  });
});

const champ = (id: string): MiniInput => ({ id, label: id.toUpperCase(), def: 1, avance: true });
const spec: { courant: MiniSpec | null } = { courant: null };
afterEach(() => { spec.courant = null; });
vi.mock('../src/lib/mini-specs', async (orig) => ({ ...(await orig<object>()), getSpec: () => spec.courant }));
const { default: MiniSim } = await import('../src/components/calc/MiniSim');
const { default: MiniSimAutonome } = await import('../src/components/calc/MiniSimAutonome');

describe('composants : N = nombre de champs du repli', () => {
  it('MiniSim et MiniSimAutonome passent N au titre et à la ligne dessous', () => {
    for (const [n, titre, ligne] of [[1, '1 autre donnée', 'Elle change'], [3, '3 autres données', 'Elles changent']] as const) {
      spec.courant = { title: 'T', cta: '', inputs: [{ id: 'rev', label: 'Revenu', def: 1500 }, ...['a', 'b', 'c'].slice(0, n).map(champ)], run: () => ({ head: ['X', '1'], rows: [] }) };
      for (const C of [MiniSim, MiniSimAutonome]) {
        const h = renderToStaticMarkup(createElement(C, { kind: 'k', lang: 'fr' }));
        expect(h).toMatch(new RegExp(`data-bouton-repli[^>]*>Affiner le calcul : ${titre}<`));
        expect(h).toContain(`${ligne} le résultat. Pour l’instant :`);
        expect(h.match(/data-suppose/g)).toHaveLength(n);
      }
    }
  });
});
