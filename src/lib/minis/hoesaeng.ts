import * as M from '../engine/index';
import { P } from '../engine/params';
import type { Annee } from '../engine/debt';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, pct, U, type L } from './_kit';

/** 개인회생 : 월 변제금 = 월 소득 − 생계비 (기준중위소득 × 60 %), 3년 ; total, part remboursée (M.rehab) et frais (M.fraisRehab). */
const R = P.debt.rehab;
const ANNEES = Object.keys(P.debt.medianIncome) as Annee[];
export default (l: L): MiniSpec => ({
  title: T(l, '개인회생 월 변제금 계산', 'Individual rehabilitation monthly payment'),
  cta: '',
  exemple: (v) => T(l, `예: 월 실수령 ${man(v.revenu, l)}, ${num(v.taille, l)}인 가구, 무담보 채무 ${man(v.dettes, l)}`, `Example for take-home pay of ${won(v.revenu, l)}, a ${num(v.taille, l)}-person household and ${won(v.dettes, l)} of unsecured debt`),
  inputs: [
    { id: 'revenu', label: T(l, '월 평균 소득 (실수령)', 'Average monthly income (take-home)'), def: 3_000_000, unit: U(l), max: 1_000_000_000, help: T(l, '세금과 4대보험을 뺀 금액입니다. 최근 1년 원천징수영수증이나 급여명세서로 확인합니다.', 'After income tax and social insurance; check your payslips or annual withholding statement.') },
    { id: 'taille', label: T(l, '가구원 수 (본인 포함)', 'Household size (including you)'), def: 1, options: P.debt.medianIncome['2026'].map((_, i) => ({ value: String(i + 1), label: T(l, `${i + 1}인`, `${i + 1} ${i ? 'people' : 'person'}`) })), help: T(l, '본인이 실제로 부양하는 가족만 셉니다.', 'Count only the family members you actually support.') },
    { id: 'dettes', label: T(l, '무담보 채무 합계', 'Total unsecured debt'), def: 80_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '신용대출·카드값·보증채무 등 담보 없는 빚의 원금과 이자입니다.', 'Credit loans, card balances and guarantees: anything not secured on property.') },
    { id: 'annee', label: T(l, '신청 시기', 'Filing date'), def: Number(P.debt.currentYear), avance: true, options: ANNEES.map((a) => ({ value: a, label: T(l, `${a}년 신청`, `Filed in ${a}`) })) },
    { id: 'creanciers', label: T(l, '채권자 수', 'Number of creditors'), def: 8, unit: T(l, '곳', 'creditors'), max: 500, avance: true, help: T(l, '신청 비용(송달료)이 채권자 수에 따라 달라집니다.', 'The court service fee depends on the number of creditors.') },
  ],
  run: ({ revenu, taille, dettes, annee, creanciers }) => {
    const a = (ANNEES.includes(String(annee) as Annee) ? String(annee) : P.debt.currentYear) as Annee;
    const r = M.rehab(revenu, taille, dettes, 0, a);
    const fees = M.fraisRehab(creanciers);
    const alert = !r.plafondOk
      ? T(l, `무담보 채무가 ${man(R.unsecuredMax, l)}을 넘어 개인회생을 신청할 수 없습니다 (채무자회생법 제579조).`, `Unsecured debt above ${won(R.unsecuredMax, l)}: individual rehabilitation is not available (art. 579).`)
      : !r.possible
        ? T(l, '소득이 생계비 이하라 갚을 돈이 남지 않습니다. 개인파산·면책을 함께 검토하십시오.', 'Your income does not exceed the living allowance, so nothing is left to repay: look at personal bankruptcy too.')
        : r.total >= dettes
          ? T(l, `${num(r.mois, l)}개월 안에 채무 전액을 갚을 수 있는 소득이라 개인회생으로 줄일 빚이 없습니다.`, `Your income would clear the whole debt within ${num(r.mois, l)} months, so rehabilitation would not reduce it.`)
          : undefined;
    return {
      head: [T(l, '월 변제금', 'Monthly repayment'), won(r.mensualite, l)],
      alert,
      rows: [
        [T(l, `인정 생계비 (${a}년 기준중위소득 × ${pct(R.livingShare, l, 0)})`, `Living allowance (${a} median income × ${pct(R.livingShare, l, 0)})`), won(r.vie, l)],
        [T(l, `${num(r.mois, l)}개월 총 변제액 (원칙 ${num(R.months / 12, l)}년)`, `Total over ${num(r.mois, l)} months (${num(R.months / 12, l)}-year rule)`), won(r.total, l)],
        [T(l, '무담보 채무 중 갚는 비율', 'Share of unsecured debt repaid'), pct(r.part, l)],
        [T(l, '변제 완료 후 면책되는 금액', 'Left to be discharged at the end'), won(Math.max(0, dettes - r.total), l)],
        [T(l, '신청 비용 (인지대 + 송달료)', 'Filing cost (stamp + service fees)'), won(fees.total, l)],
      ],
      note: T(l, `추가 생계비(주거비·의료비·교육비), 청산가치 보장, 최저변제액 기준은 반영하지 않은 기본값입니다. 법원이 정하는 금액과 다를 수 있습니다. 근거: 채무자회생법 제579조·제611조.`, `A baseline: extra allowances (housing, medical, education), the liquidation-value test and the minimum-repayment rule are not applied, and the court sets the final figure. Basis: Debtor Rehabilitation and Bankruptcy Act arts. 579 and 611.`),
    };
  },
});
