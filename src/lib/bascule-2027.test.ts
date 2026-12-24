// Bascule par la date du build (2026-12-24) : limite du 새출발기금 et salaire minimum 2027.
import { describe, it, expect } from 'vitest';
import { helpers } from './helpers';
import fonds from '../content/outils/saechulbal-gigeum';
import preavis from '../content/outils/haego-yego-sudang';
const h = (lang: 'ko' | 'en', today: string) => ({ ...helpers(lang), today });
describe('textes selon la date', () => {
  it('새출발기금 : « bientôt » jusqu’au 31/12/2026, « passé » ensuite', () => {
    expect(fonds.ko.body(h('ko', '2026-12-31'))).toContain('기한이 얼마 남지 않았으므로');
    expect(fonds.ko.body(h('ko', '2027-01-01'))).toContain('발표된 신청기한은 지났습니다');
    expect(fonds.ko.body(h('ko', '2027-01-01'))).not.toContain('얼마 남지');
    expect(fonds.en.body(h('en', '2027-01-01'))).toContain('The announced deadline has passed');
  });
  it('해고예고수당 : salaire minimum 10 320 en 2026, 10 700 dès le 1er janvier 2027', () => {
    expect(preavis.ko.body(h('ko', '2026-12-31'))).toContain('2026년 최저임금');
    expect(preavis.ko.body(h('ko', '2027-01-01'))).toContain('2027년 최저임금');
    expect(preavis.ko.body(h('ko', '2027-01-01'))).toContain('10,700');
  });
});
