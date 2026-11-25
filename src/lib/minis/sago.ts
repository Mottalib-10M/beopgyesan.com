import * as M from '../engine/index';
import { P } from '../engine/params';
import { T, won, man, num, pct, U, type L } from './_kit';

/** 교통사고 대인배상 (자동차보험 표준약관) : 부상 위자료 par 상해급수 + 휴업손해, moins la faute de la victime. */
const GRADES = P.accident.injuryConsolation.map((_, i) => i + 1);
export default (l: L) => ({
  title: T(l, '교통사고 보험 합의금 (약관 기준) 계산', 'Car accident insurance payout (standard terms)'),
  cta: '',
  exemple: (v: Record<string, number>) => T(l, `예: ${num(v.grade, l)}급 부상, ${num(v.jours, l)}일 일을 못 한 월 소득 ${man(v.perte, l)}인 피해자, 내 과실 ${num(v.faute, l)}%`, `Example for a grade ${num(v.grade, l)} injury, ${num(v.jours, l)} days off work on ${won(v.perte, l)} a month, ${num(v.faute, l)}% your fault`),
  inputs: [
    { id: 'grade', label: T(l, '상해급수 (진단서 기준)', 'Injury grade (from the diagnosis)'), def: 12, options: GRADES.map((g) => ({ value: String(g), label: T(l, `${g}급`, `Grade ${g}`) })), help: T(l, `보험사가 진단명으로 정합니다. 염좌·타박상은 보통 ${P.accident.minorGradesFrom}~${GRADES.length}급`, `The insurer sets it from the diagnosis; sprains and bruises are usually grades ${P.accident.minorGradesFrom} to ${GRADES.length}`) },
    { id: 'perte', label: T(l, '사고로 줄어든 월 소득', 'Monthly income lost'), def: 3_000_000, unit: U(l), max: 100_000_000, help: T(l, '원천징수영수증·소득금액증명으로 증명되는 금액', 'As shown on your tax withholding statement or income certificate') },
    { id: 'jours', label: T(l, '일하지 못한 날수', 'Days off work'), def: 14, unit: T(l, '일', 'days'), max: 3_650 },
    { id: 'faute', label: T(l, '내 과실 비율', 'Your share of fault'), def: 0, unit: '%', max: 100, help: T(l, '보험사가 알려 주는 과실 비율 (예: 20:80이면 20)', 'The ratio the insurer gives you (20 for a 20:80 split)') },
  ],
  run: ({ grade, perte, jours, faute }: Record<string, number>) => {
    const r = M.indemnite(grade, perte, jours, faute);
    const mineur = r.grade >= P.accident.minorGradesFrom;
    return {
      head: [T(l, '보험사 기준 위자료 + 휴업손해', 'Insurer’s figure: solatium + lost income'), won(r.net, l)] as [string, string],
      rows: [
        [T(l, `부상 위자료 (${num(r.grade, l)}급)`, `Injury solatium (grade ${num(r.grade, l)})`), won(r.solatium, l)],
        [T(l, `휴업손해 (실제 감소 소득의 ${pct(P.accident.lostIncomeShare, l, 0)})`, `Lost income (${pct(P.accident.lostIncomeShare, l, 0)} of the proven loss)`), won(r.travail, l)],
        [T(l, '과실상계 전 합계', 'Total before fault reduction'), won(r.brut, l)],
        [T(l, `과실상계 (내 과실 ${pct(r.faute, l, 0)})`, `Fault reduction (${pct(r.faute, l, 0)} yours)`), won(r.net - r.brut, l)],
        [T(l, '자동차보험 표준약관 별표 기준 금액', 'Amount under the standard motor insurance terms'), won(r.net, l)],
      ] as [string, string][],
      alert: mineur
        ? T(l, `${num(P.accident.minorGradesFrom, l)}~${num(GRADES.length, l)}급 경상환자는 치료비가 ${num(P.accident.minorWeeks, l)}주를 넘으면 진단서가 필요하고, ${num(P.accident.reviewWeeks, l)}주를 넘기면 별도 심사를 거쳐야 합니다.`, `Grades ${num(P.accident.minorGradesFrom, l)} to ${num(GRADES.length, l)} count as minor: treatment beyond ${num(P.accident.minorWeeks, l)} weeks needs a medical certificate, and beyond ${num(P.accident.reviewWeeks, l)} weeks a separate review.`)
        : undefined,
      note: T(l, '보험사가 약관으로 주는 금액이며, 소송에서 법원이 인정할 위자료와는 다릅니다. 치료비, 후유장애, 향후치료비는 빠져 있고, 형사합의금은 이와 별개입니다.', 'This is what the insurer pays under its standard terms, not what a court would award. Medical costs, permanent disability and future treatment are left out, and a criminal settlement is a separate matter.'),
    };
  },
});
