import { P } from '../engine/params';
import * as M from '../engine/index';
import { aujourdhui } from '../today';
import { T, won, num, date, U, type L, champsDate } from './_kit';
import type { MiniSpec } from '../mini-types';

/** 부당해고 구제신청 : date limite (근로기준법 제28조 ②), recevabilité (5인 이상, 제11조), et salaire perdu
 *  depuis le licenciement, ESTIMATION (mensuel × mois écoulés) : la base minimale du 금전보상 (제30조 ③). */
const W = P.labor;

export default (l: L): MiniSpec => ({
  title: T(l, '부당해고 구제신청 기한 계산기', 'Unfair dismissal deadline calculator'),
  cta: '',
  lignesLibres: "Outil de délai : la réponse est une date (마감일) ; le salaire perdu n'est qu'une estimation en fin de liste.",
  exemple: (v) => T(l, `예: 직원 ${num(v.n, l)}명 회사에서 월급 ${won(v.salaire, l)}을 받다 ${date(M.isoDe(v.a, v.m, v.j), l)} 해고된 사람`,
    `Example for a worker on ${won(v.salaire, l)} a month, dismissed on ${date(M.isoDe(v.a, v.m, v.j), l)} by a firm of ${num(v.n, l)}`),
  inputs: [
    ...champsDate(l, T(l, '해고일', 'Dismissal date'), [2026, 10, 15], T(l, '해고 통지서에 적힌 해고 날짜입니다.', 'The date written on the dismissal notice.')),
    { id: 'n', label: T(l, '상시 근로자 수', 'Regular employees at the workplace'), def: 12, max: 1_000_000, unit: T(l, '명', 'people'),
      help: T(l, '아르바이트·단시간 근로자도 포함한 평균 인원입니다.', 'Average headcount, part-timers included.') },
    { id: 'salaire', label: T(l, '세전 월급', 'Gross monthly pay'), def: 3_000_000, unit: U(l), max: 1_000_000_000 },
  ],
  run: ({ a, m, j, n, salaire }) => {
    const iso = M.isoDe(a, m, j);
    const limite = M.limiteRecours(iso);
    const reste = M.joursEntre(aujourdhui(), limite);
    const ecoules = Math.max(0, M.joursEntre(iso, aujourdhui()));
    // shortcut: mois moyens de 365/12 jours, estimation seulement ; le montant réel du 금전보상 est fixé par le 노동위원회.
    const perte = Math.max(0, salaire) * ecoules * 12 / 365;
    if (n < W.minEmployees) return {
      head: [T(l, '노동위원회 구제신청', 'Labor Relations Commission claim'), T(l, '대상 아님', 'Not available')],
      alert: T(l, `상시 근로자 ${num(W.minEmployees, l)}명 미만 사업장에는 근로기준법 제23조 ①, 제28조가 적용되지 않습니다.`,
        `Arts. 23(1) and 28 of the Labor Standards Act do not apply below ${num(W.minEmployees, l)} regular employees.`),
      rows: [
        [T(l, '적용 기준 (근로기준법 제11조)', 'Threshold (Labor Standards Act art. 11)'), T(l, `${num(W.minEmployees, l)}명 이상`, `${num(W.minEmployees, l)} or more`)],
        [T(l, '그래도 적용되는 것', 'Still applies'), T(l, '해고예고(제26조), 해고 금지 기간(제23조 ②)', 'Notice (art. 26), protected periods (art. 23(2))')],
      ],
      note: T(l, '직원 수는 해고일 직전 기간에 일한 사람의 평균으로 셉니다(시행령 제7조의2).',
        'Headcount is the average over the period just before the dismissal (Enforcement Decree art. 7-2).'),
      // Sous 5 personnes, le dépôt au 노동위원회 n'est pas ouvert : l'étape générale ne vaut pas.
      ensuite: { texte: T(l, '직원 수가 경계에 있다면 노동위원회에 먼저 문의하세요.', 'If the headcount is near the line, ask the Labor Relations Commission first.') },
    };
    return {
      head: [T(l, `구제신청 마감일 (해고일부터 ${num(W.remedyMonths, l)}개월)`, `Last day to file (${num(W.remedyMonths, l)} months from dismissal)`), date(limite, l)],
      alert: reste < 0 ? T(l, `${num(W.remedyMonths, l)}개월이 지나 노동위원회 구제신청 기간이 끝났습니다. 법원 소송은 별개입니다.`, `The ${num(W.remedyMonths, l)}-month window has closed; a court action is a separate route.`) : undefined,
      rows: [
        [T(l, `남은 기간 (${date(aujourdhui(), l)} 기준)`, `Time left (as of ${date(aujourdhui(), l)})`), reste < 0 ? T(l, '지남', 'Passed') : T(l, `${num(reste, l)}일`, `${num(reste, l)} days`)],
        [T(l, '노동위원회 구제 (근로기준법 제11조, 제28조)', 'Commission route (Labor Standards Act arts. 11, 28)'), reste < 0 ? T(l, '적용 사업장, 기한 지남', 'Covered, but too late') : T(l, `신청 가능: 상시 ${num(W.minEmployees, l)}명 이상`, `Open: ${num(W.minEmployees, l)} or more employees`)],
        [T(l, '해고 뒤 지난 날', 'Days since dismissal'), T(l, `${num(ecoules, l)}일`, `${num(ecoules, l)} days`)],
        [T(l, '받지 못한 임금 추정 (월급 × 지난 개월 수)', 'Lost wages, estimate (monthly pay × months elapsed)'), won(perte, l)],
      ],
      note: T(l, '임금 추정은 금전보상의 최저선(근로기준법 제30조 ③)을 가늠하는 참고값이며, 실제 금액은 노동위원회가 정합니다.',
        'The wage figure only gauges the floor of monetary compensation (art. 30(3)); the commission fixes the real amount.'),
    };
  },
});
