import * as M from '../engine/index';
import { P } from '../engine/params';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, pct, U, type L } from './_kit';

/** 개인워크아웃 : principal restant après la réduction demandée (bornée au maximum publié par le 신복위),
 *  remboursé en mensualités égales ; les intérêts et intérêts de retard sont effacés. */
const W = P.debt.programs.workout;
export default (l: L): MiniSpec => ({
  title: T(l, '개인워크아웃 월 상환액 계산', 'Personal workout monthly payment'),
  cta: '',
  exemple: (v) => T(l, `예: 카드빚과 신용대출 원금 ${man(v.dette, l)}, ${v.ecrit ? '상각채권' : '미상각채권'}, ${num(v.mois, l)}개월 분할`, `Example for ${won(v.dette, l)} of card and loan principal, ${v.ecrit ? 'written-off' : 'not written-off'} debt, repaid over ${num(v.mois, l)} months`),
  inputs: [
    { id: 'dette', label: T(l, '연체된 빚의 원금 합계', 'Overdue principal, all lenders'), def: 30_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '이자·연체이자는 빼고 원금만 넣습니다. 신용정보원 「크레딧포유」에서 확인할 수 있습니다.', 'Principal only, without interest; your lenders or the credit bureau list it.') },
    { id: 'ecrit', label: T(l, '채권이 상각되었나요?', 'Has the lender written the debt off?'), def: 0, options: [
      { value: '0', label: T(l, '미상각 (연체 1년 미만이 보통)', 'Not written off (usually under a year overdue)') },
      { value: '1', label: T(l, '상각 (오래 연체된 채권)', 'Written off (long overdue)') }], help: T(l, '모르면 채권자나 신용회복위원회에 물어보십시오.', 'Ask the lender or the Credit Counseling and Recovery Service if unsure.') },
    { id: 'reduction', label: T(l, '원금 감면율 (가정)', 'Principal cut (assumed)'), def: 20, unit: '%', max: 100, help: T(l, '심사로 정해지는 값입니다. 공표된 최대치를 넘으면 최대치로 계산합니다.', 'Set case by case; anything above the published maximum is capped.') },
    { id: 'mois', label: T(l, '상환 기간', 'Repayment period'), def: W.years * 12, unit: T(l, '개월', 'months'), max: 600 },
  ],
  run: ({ dette, ecrit, reduction, mois }) => {
    const plafond = ecrit ? W.principalCutWrittenMax : W.principalCutUnwritten;
    const r = Math.min(Math.max(reduction, 0) / 100, plafond);
    const n = Math.min(Math.max(1, Math.round(mois)), W.years * 12);
    const m = M.mensualite(dette, r, n);
    return {
      head: [T(l, '월 상환액 (원금만)', 'Monthly payment (principal only)'), won(m.mensualite, l)],
      rows: [
        [T(l, '연체 원금', 'Overdue principal'), won(dette, l)],
        [r < reduction / 100 ? T(l, `원금 감면 (최대 ${pct(plafond, l, 0)} 적용)`, `Principal cut (capped at the ${pct(plafond, l, 0)} maximum)`) : T(l, `원금 감면 (${pct(r, l, 0)} 가정)`, `Principal cut (${pct(r, l, 0)} assumed)`), won(m.efface, l)],
        [T(l, '갚을 원금', 'Principal left to repay'), won(m.reste, l)],
        [n < mois ? T(l, `상환 기간 (최장 ${num(W.years, l)}년 적용)`, `Term (capped at ${num(W.years, l)} years)`) : T(l, '상환 기간', 'Term'), T(l, `${num(n, l)}개월`, `${num(n, l)} months`)],
        [T(l, '이자·연체이자', 'Interest and late interest'), T(l, '전액 감면', 'waived in full')],
      ],
      alert: T(l, '감면율은 신용회복위원회 심사로 정해지며, 입력한 값이 보장되지 않습니다.', 'The cut is set by the Credit Counseling and Recovery Service; the figure you enter is not guaranteed.'),
      note: T(l, `신용회복위원회 안내 기준(2026년 초 공시): 연체 ${num(W.fromDays, l)}일 이상, 미상각 원금 최대 ${pct(W.principalCutUnwritten, l, 0)}, 상각 원금 ${pct(W.principalCutWrittenMin, l, 0)}~${pct(W.principalCutWrittenMax, l, 0)}, 무담보 최장 ${num(W.years, l)}년. 현재 조건은 ccrs.or.kr, 1600-5500에서 확인하십시오.`, `Credit Counseling and Recovery Service terms as published in early 2026: ${num(W.fromDays, l)}+ days overdue, up to ${pct(W.principalCutUnwritten, l, 0)} off principal not written off, ${pct(W.principalCutWrittenMin, l, 0)} to ${pct(W.principalCutWrittenMax, l, 0)} off written-off principal, unsecured term up to ${num(W.years, l)} years. Check ccrs.or.kr or call 1600-5500.`),
    };
  },
});
