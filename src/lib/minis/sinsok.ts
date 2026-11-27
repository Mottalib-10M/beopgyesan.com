import { P } from '../engine/params';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, pct, U, type L } from './_kit';

/** 신속채무조정 : taux réduit de rateCutMin à rateCutMax, borné à rateMax et au plancher rateFloor (jamais au-dessus du
 *  taux actuel), principal intact, remboursé en annuités constantes (원리금균등). */
const F = P.debt.programs.fast;
// shortcut: le moteur n'a pas d'annuité, formule standard ici ; à déplacer dans engine/debt.ts si une autre page en a besoin.
export const annuite = (capital: number, tauxAn: number, mois: number) => {
  const r = tauxAn / 12;
  return r > 0 ? (capital * r) / (1 - (1 + r) ** -mois) : capital / mois;
};
export const nouveau = (taux: number, cut: number) => Math.min(taux, Math.min(F.rateMax, Math.max(F.rateFloor, taux * (1 - cut))));

export default (l: L): MiniSpec => ({
  title: T(l, '신속채무조정 금리·월 상환액 계산', 'Fast-track debt adjustment: new rate and payment'),
  cta: '',
  exemple: (v) => T(l, `예: 신용대출 ${man(v.dette, l)}, 연 ${num(v.taux, l, 1)}%, ${num(v.mois, l)}개월 분할`, `Example for a ${won(v.dette, l)} loan at ${num(v.taux, l, 1)}% a year, repaid over ${num(v.mois, l)} months`),
  inputs: [
    { id: 'dette', label: T(l, '조정할 빚의 원금', 'Principal to adjust'), def: 20_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '여러 금융회사 빚이면 합계를 넣습니다.', 'Add up all lenders if you owe several.') },
    { id: 'taux', label: T(l, '지금 약정 금리 (연)', 'Current contract rate (yearly)'), def: 14, unit: '%', max: 100, decimals: 1, help: T(l, '대출 약정서나 카드 명세서에 적힌 연 이자율입니다.', 'The yearly rate on your loan contract or card statement.') },
    { id: 'mois', label: T(l, '상환 기간', 'Repayment period'), def: F.years * 12, unit: T(l, '개월', 'months'), max: 600 },
  ],
  run: ({ dette, taux, mois }) => {
    const t = Math.max(0, taux) / 100;
    const n = Math.min(Math.max(1, Math.round(mois)), F.years * 12);
    const tBas = nouveau(t, F.rateCutMax), tHaut = nouveau(t, F.rateCutMin);
    const mBas = annuite(dette, tBas, n), mHaut = annuite(dette, tHaut, n), mAvant = annuite(dette, t, n);
    return {
      head: [T(l, '조정 후 월 상환액', 'Monthly payment after adjustment'), mBas === mHaut ? won(mBas, l) : `${won(mBas, l)} ~ ${won(mHaut, l)}`],
      rows: [
        [T(l, '같은 기간, 지금 금리일 때', 'Same term at today\'s rate'), won(mAvant, l)],
        [T(l, '총 이자 (조정 후)', 'Total interest after adjustment'), mBas === mHaut ? won(mBas * n - dette, l) : `${won(mBas * n - dette, l)} ~ ${won(mHaut * n - dette, l)}`],
      ],
      details: [
        [T(l, `새 금리 (${pct(F.rateCutMin, l, 0)}~${pct(F.rateCutMax, l, 0)} 인하, 최고 ${pct(F.rateMax, l, 0)}·최저 ${pct(F.rateFloor, l, 2)})`, `New rate (${pct(F.rateCutMin, l, 0)} to ${pct(F.rateCutMax, l, 0)} lower, ${pct(F.rateMax, l, 0)} cap, ${pct(F.rateFloor, l, 2)} floor)`), tBas === tHaut ? pct(tBas, l, 2) : `${pct(tBas, l, 2)} ~ ${pct(tHaut, l, 2)}`],
        [T(l, '원금 감면', 'Principal cut'), T(l, '없음', 'none')],
        [n < mois ? T(l, `상환 기간 (최장 ${num(F.years, l)}년 적용)`, `Term (capped at ${num(F.years, l)} years)`) : T(l, '상환 기간', 'Term'), T(l, `${num(n, l)}개월`, `${num(n, l)} months`)],
      ],
      alert: t <= F.rateFloor ? T(l, `지금 금리가 최저 ${pct(F.rateFloor, l, 2)} 이하라 금리는 그대로입니다.`, `Your rate is already at or below the ${pct(F.rateFloor, l, 2)} floor, so it stays the same.`) : T(l, '인하 폭은 심사로 정해지는 범위이며, 보장되지 않습니다.', 'The cut is decided case by case within this range; nothing is guaranteed.'),
      note: T(l, `신용회복위원회 안내 기준(2026년 초 공시), 원리금균등 상환 가정. 연체 ${num(F.maxDays, l)}일 이하이거나 연체 우려가 있어야 합니다. 현재 조건은 ccrs.or.kr, 1600-5500에서 확인하십시오.`, `Credit Counseling and Recovery Service terms published in early 2026, equal instalments of principal and interest. You must be no more than ${num(F.maxDays, l)} days late or at risk of default. Check ccrs.or.kr or call 1600-5500.`),
    };
  },
});
