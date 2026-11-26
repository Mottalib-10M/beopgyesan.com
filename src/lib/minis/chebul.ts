import * as M from '../engine/index';
import { P } from '../engine/params';
import { T, won, man, num, pct, date, U, type L, champsDate } from './_kit';
import { BUILD_TODAY } from '../today';

/** Jours écoulés depuis la date saisie jusqu'à aujourd'hui (Séoul), jamais négatifs. */
const ecoules = (v: Record<string, number>) => Math.max(0, M.joursEntre(M.isoDe(v.a, v.m, v.j), BUILD_TODAY));

/** 임금체불 : 지연이자 (근로기준법 제37조, 시행령 제17조) et 간이대지급금 (임금채권보장법 제7조). */
export default (l: L) => ({
  title: T(l, '임금체불 지연이자·간이대지급금 계산', 'Unpaid wages: late interest and state substitute payment'),
  cta: '',
  exemple: (v: Record<string, number>) => v.statut === 1
    ? T(l, `예: ${date(M.isoDe(v.a, v.m, v.j), l)} 월급날에 ${man(v.montant, l)}을 못 받은 재직자`, `Example for a current employee who missed ${won(v.montant, l)} on payday, ${date(M.isoDe(v.a, v.m, v.j), l)}`)
    : T(l, `예: ${date(M.isoDe(v.a, v.m, v.j), l)}에 퇴직하고 임금 ${man(v.montant, l)}을 못 받은 사람`, `Example for a worker who left on ${date(M.isoDe(v.a, v.m, v.j), l)} and is still owed ${won(v.montant, l)} in wages`),
  inputs: [
    { id: 'statut', label: T(l, '지금 상황', 'Your situation'), def: 0, options: [
      { value: '0', label: T(l, '퇴직했습니다', 'I have left the job') },
      { value: '1', label: T(l, '아직 다니는데 월급이 밀렸습니다 (재직자도 이자를 받습니다)', 'I still work there and my pay is late (interest applies too)') }] },
    { id: 'montant', label: T(l, '못 받은 임금', 'Unpaid wages'), def: 6_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '급여명세서와 통장 입금액의 차이. 월급은 다 받고 퇴직금만 못 받았다면 0', 'The gap between your payslips and what reached your bank account; 0 if only severance is unpaid') },
    // Date en trois champs, comme sur la page 부당해고 (testeurs du tour 4 : compter les jours à la main rebutait).
    ...champsDate(l, T(l, '퇴직한 날 (재직 중이면 못 받은 월급날)', 'Date you left (or the missed payday)'), [2026, 7, 29], T(l, '날짜만 넣으면 지난 날수는 자동으로 셉니다.', 'Enter the date; the days are counted for you.')),
    { id: 'severance', label: T(l, '못 받은 퇴직금 (없으면 0)', 'Unpaid severance pay (0 if none)'), def: 0, unit: U(l), max: 10_000_000_000, showIf: (v: Record<string, number>) => v.statut !== 1, help: T(l, '1년 이상, 주 15시간 이상 일했다면 퇴직금 대상입니다 (아르바이트 포함)', 'You are entitled after a year or more at 15+ hours a week, part-timers included') },
  ],
  run: (v: Record<string, number>) => {
    const { statut, montant, severance } = v;
    const jours = ecoules(v);
    const enPoste = statut === 1;
    const sev = enPoste ? 0 : severance;
    // 재직자 : l'intérêt court dès le jour de paie (제37조 ① 2호) ; le moteur retire les 14 jours de 제36조, on les rajoute.
    const r = M.interetsRetard(montant + sev, jours + (enPoste ? P.labor.paymentDeadlineDays : 0));
    const d = M.daejigeupSimple(enPoste, montant, sev);
    return {
      head: [T(l, '사장이 끝내 안 주면 나라가 대신 먼저 주는 돈 (간이대지급금)', 'What the state can advance (gani daejigeupgeum)'), won(d.total, l)] as [string, string],
      rows: [
        [T(l, `${enPoste ? '월급날' : '퇴직한 날'}부터 오늘(${date(BUILD_TODAY, l)})까지`, `From that date to today (${date(BUILD_TODAY, l)})`), T(l, `${num(jours, l)}일`, `${num(jours, l)} days`)],
        [T(l, '사장이 줘야 할 돈 (못 받은 돈 + 이자)', 'What the employer owes (arrears + interest)'), won(montant + sev + r.interets, l)],
        [T(l, '못 받은 금액 합계', 'Total owed'), won(montant + sev, l)],
        [T(l, `이자 붙는 날수 (${enPoste ? '정기 지급일부터' : `퇴직 ${num(P.labor.paymentDeadlineDays, l)}일 뒤부터`})`, `Days of interest (${enPoste ? 'from the missed payday' : `from day ${num(P.labor.paymentDeadlineDays + 1, l)} after leaving`})`), T(l, `${num(r.jours, l)}일`, `${num(r.jours, l)} days`)],
        [T(l, `사장에게 따로 받을 이자: 연 ${pct(r.taux, l, 0)} (나라가 주는 대지급금에는 포함 안 됨)`, `Late interest at ${pct(r.taux, l, 0)} a year (LSA art. 37)`), won(r.interets, l)],
        [T(l, `간이대지급금 상한 (${enPoste ? '재직자' : '퇴직자'})`, `State substitute payment cap (${enPoste ? 'current employee' : 'leaver'})`), enPoste ? man(P.labor.daejigeup.simpleEmployed, l) : T(l, `월급 최대 ${man(P.labor.daejigeup.simpleRetiredWage, l)}, 퇴직금 최대 ${man(P.labor.daejigeup.simpleRetiredSeverance, l)}. 단, 둘을 합쳐 ${man(P.labor.daejigeup.simpleRetired, l)}까지`, `wages ${won(P.labor.daejigeup.simpleRetiredWage, l)} + severance ${won(P.labor.daejigeup.simpleRetiredSeverance, l)}, ${won(P.labor.daejigeup.simpleRetired, l)} in total`)],
        [T(l, '받는 순서', 'Next steps'), T(l, '① 고용노동부에 "월급 못 받았다"고 신고(진정, 온라인 가능) ② 체불 확인서 받기 ③ 근로복지공단에 나라가 먼저 주는 돈(간이대지급금) 신청', '① File a wage complaint with the Ministry of Employment and Labor (online) ② get the unpaid-wage confirmation ③ apply to the Workers’ Compensation and Welfare Service for the substitute payment')],
      ] as [string, string][],
      details: [
        [T(l, '작은 가게·아르바이트도 받을 수 있나요?', 'Small shop or part-time job?'), T(l, '예, 직원 5명 미만 사업장도 같습니다', 'Yes, workplaces with under 5 staff too')],
      ] as [string, string][],
      alert: enPoste
        ? T(l, `재직자는 ${date(P.labor.lateInterestFrom, l)} 이후 생긴 체불분부터 지연이자가 붙고, 간이대지급금은 저임금 재직자만 받을 수 있습니다.`, `For current employees, interest only runs on arrears arising from ${date(P.labor.lateInterestFrom, l)}, and the substitute payment is limited to low-paid workers.`)
        : undefined,
      go: [T(l, '그래도 안 주면: 지급명령 비용 계산', 'Still unpaid? Work out a payment order'), T(l, '/ko/jigeup-myeongnyeong/', '/en/payment-order/')] as [string, string],
      note: T(l, '지연이자는 사업주가 파산·회생 중이거나 임금 존부를 법원·노동위원회에서 다투는 기간에는 붙지 않을 수 있습니다(근로기준법 시행령 제18조). 간이대지급금은 체불 확인서나 판결이 있어야 하고, 이미 받은 돈은 빼고 지급됩니다(임금채권보장법 제7조).', 'Interest may not run while the employer is in bankruptcy or rehabilitation, or while the wage claim is reasonably disputed before a court or labour commission (LSA Enforcement Decree art. 18). The substitute payment needs a labour-office arrears certificate or a judgment, and anything already paid is deducted (Wage Claim Guarantee Act art. 7).'),
    };
  },
});
