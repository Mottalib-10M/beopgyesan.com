import { describe, it, expect } from 'vitest';
import { citationsHorsResultat as c } from '../src/lib/minis/_loi';
import { MINIS, getSpec } from '../src/lib/mini-specs';

describe('citations de loi hors du résultat (§17.3)', () => {
  it('parenthèse, phrase finale, ligne « 적용 법조 »', () => {
    const o = c({ head: ['공소시효 (제249조, 첫날 포함)', '7년'], rows: [['적용 법조', '형법 제347조'], ['상한 (형법 제1조 ①: 행위 당시 법)', 'x']],
      note: '판사가 정합니다. 형법 제347조, 특경법 제3조.' });
    expect(o.head[0]).toBe('공소시효 (첫날 포함)');
    expect(o.rows).toEqual([['상한 (행위 당시 법)', 'x']]);
    expect(o.note).toBe('판사가 정합니다.');
    expect(o.sources).toContain('형법 제347조, 특경법 제3조');
    expect(o.sources).toContain('적용 법조: 형법 제347조');
  });
  it('« 근거: » et phrase anglaise de références', () => {
    expect(c({ head: ['a', 'b'], rows: [], note: '돌려받습니다. 근거: 인지법 제9조.' }).note).toBe('돌려받습니다.');
    expect(c({ head: ['a', 'b'], rows: [], note: 'Passenger cars only. Road Traffic Act arts. 164 and 165, Rule annex 28.' }).note).toBe('Passenger cars only.');
    expect(c({ head: ['a', 'b'], rows: [], note: 'It moves to the next day (CPA art. 66).' }).note).toBe('It moves to the next day.');
  });
  it('aucune mini coréenne ne garde « 제N조 » dans le résultat (valeurs par défaut)', () => {
    for (const k of Object.keys(MINIS)) {
      const s = getSpec(k, 'ko');
      const v = Object.fromEntries(s.inputs.map((i) => [i.id, Number(i.def)]));
      const o = s.run(v);
      const vu = [o.head[0], ...o.rows.flat(), o.note ?? '', o.alert ?? ''].join(' ');
      expect(vu, k).not.toMatch(/제\s*\d+\s*조/);
    }
  });
});
