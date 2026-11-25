import * as M from '../engine/index';
import { P } from '../engine/params';
import { T, won, man, num, U, type L } from './_kit';

/** 해고예고수당 (근로기준법 제26조) : 30일분 이상의 통상임금, sauf moins de 3 mois de service. */
export default (l: L) => ({
  title: T(l, '해고예고수당 계산', 'Dismissal notice pay'),
  cta: '',
  exemple: (v: Record<string, number>) => T(l, `예: 월 통상임금 ${man(v.mensuel, l)}, 주 ${num(v.heures, l)}시간, ${num(v.mois, l)}개월 일하고 예고 없이 해고된 사람`, `Example for a worker on ${won(v.mensuel, l)} a month, ${num(v.heures, l)} hours a week, dismissed without notice after ${num(v.mois, l)} months`),
  inputs: [
    { id: 'mensuel', label: T(l, '월 통상임금', 'Monthly ordinary wage'), def: 2_800_000, unit: U(l), max: 1_000_000_000, help: T(l, '기본급과 매달 고정으로 받는 수당. 연장·야간수당은 빼고 넣습니다', 'Base pay plus fixed monthly allowances, without overtime or night pay') },
    { id: 'mois', label: T(l, '일한 기간', 'Time worked there'), def: 8, unit: T(l, '개월', 'months'), max: 600 },
    { id: 'prevenus', label: T(l, '해고일 며칠 전에 통보받았나요', 'Days of notice you were given'), def: 0, unit: T(l, '일', 'days'), max: 365, help: T(l, '당일 통보면 0', 'Enter 0 if you were told on the day') },
    { id: 'heures', label: T(l, '1주 소정근로시간', 'Contract hours per week'), def: P.labor.weeklyHoursMax, unit: T(l, '시간', 'hours'), max: P.labor.weeklyHoursMax, avance: true, help: T(l, '근로계약서의 주당 근무시간 (주휴 제외)', 'Weekly hours in your contract, without paid weekly rest') },
  ],
  run: ({ mensuel, mois, prevenus, heures }: Record<string, number>) => {
    const r = M.preavis(mensuel, heures, mois, prevenus);
    const hm = M.heuresMois(heures);
    const regle = r.du
      ? T(l, `${num(r.jours, l)}일분 통상임금 (근로기준법 제26조)`, `${num(r.jours, l)} days of ordinary wage (LSA art. 26)`)
      : r.motif === 'moins3mois'
        ? T(l, `계속 근로 ${num(P.labor.noticeMinMonths, l)}개월 미만: 예외 (제26조 단서 1호)`, `Under ${num(P.labor.noticeMinMonths, l)} months of service: exempt (art. 26, proviso 1)`)
        : T(l, `${num(r.jours, l)}일 이상 전에 예고함: 수당 없음`, `${num(r.jours, l)} or more days of notice given: nothing owed`);
    return {
      head: [T(l, '받을 해고예고수당', 'Notice pay owed'), won(r.montant, l)] as [string, string],
      rows: [
        [T(l, `통상시급 (월 ${num(hm, l)}시간 기준)`, `Ordinary hourly wage (${num(hm, l)} paid hours a month)`), won(r.horaire, l)],
        [T(l, '1일 통상임금', 'Ordinary daily wage'), won(r.journalier, l)],
        [regle, won(r.montant, l)],
      ] as [string, string][],
      alert: r.du && prevenus > 0
        ? T(l, `${num(prevenus, l)}일 전에 알렸어도 ${num(r.jours, l)}일에 못 미치면 ${num(r.jours, l)}일분 전액을 줘야 합니다.`, `Notice of ${num(prevenus, l)} days falls short of ${num(r.jours, l)}, so the full ${num(r.jours, l)} days are owed.`)
        : undefined,
      note: T(l, `천재지변 등으로 사업을 계속할 수 없거나, 고의로 사업에 큰 손해를 입혀 시행규칙 별표가 정한 사유에 해당하면 예고 의무가 없습니다(제26조 단서 2·3호). ${num(P.labor.minEmployees, l)}인 미만 사업장에도 적용됩니다.`, `No notice is owed if a disaster makes the business impossible, or for deliberate serious harm listed in the Enforcement Rule table (art. 26, provisos 2 and 3). The rule also covers workplaces with fewer than ${num(P.labor.minEmployees, l)} employees.`),
    };
  },
});
