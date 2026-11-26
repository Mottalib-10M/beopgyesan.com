import { P } from '../engine/params';
import * as M from '../engine/index';
import type { MiniSpec } from '../mini-types';
import { T, won, num, pct, yesNo, type L } from './_kit';

/** 과태료 (무인 단속, 차 소유자 부과, 벌점 없음) : 금액, 별표39 자진납부 감경, 체납 가산금. */
const Tr = P.traffic;
const INF = ['speed20', 'speed40', 'speed60', 'speed80', 'signal', 'phone', 'parking'] as const;
const ZONES = ['normal', 'school', 'senior'] as const;

const sb = Tr.speedBands;
/** Libellé de la tranche de vitesse i de `P.traffic.speedBands` ; `open` : tranche ouverte vers le haut. */
export const speedLabel = (i: number, l: L, open = false) => i === 0
  ? T(l, `속도위반 (제한속도보다) 시속 ${num(sb[0].upTo, l)}km 이하 초과`, `Speeding, up to ${num(sb[0].upTo, l)} km/h over`)
  : open ? T(l, `속도위반 (제한속도보다) 시속 ${num(sb[i - 1].upTo, l)}km 넘게 초과`, `Speeding, more than ${num(sb[i - 1].upTo, l)} km/h over`)
    : T(l, `속도위반 시속 ${num(sb[i - 1].upTo, l)}km 초과 ${num(sb[i].upTo, l)}km 이하`, `Speeding, ${num(sb[i - 1].upTo, l)} to ${num(sb[i].upTo, l)} km/h over`);
export const otherLabels = (l: L) => [
  T(l, '신호·지시 위반', 'Red light or traffic sign'),
  T(l, '운전 중 휴대전화 사용', 'Using a phone while driving'),
  T(l, '주정차 위반', 'Illegal stopping or parking'),
];
// Les tranches au-delà de 60 km/h ont le même 과태료 (별표6·7) : une seule option ouverte.
const infLabels = (l: L) => [speedLabel(0, l), speedLabel(1, l), speedLabel(2, l), speedLabel(3, l, true), ...otherLabels(l)];
export const zoneLabels = (l: L) => [
  T(l, '일반 도로', 'Ordinary road'),
  T(l, '어린이보호구역 (08~20시)', 'Child protection zone (8 am to 8 pm)'),
  T(l, '노인·장애인보호구역 (08~20시)', 'Senior or disability zone (8 am to 8 pm)'),
];

export default (l: L): MiniSpec => ({
  title: T(l, '과태료 계산기: 감경과 가산금', 'Korean traffic fine calculator: discount and late surcharge'),
  cta: '',
  exemple: T(l, '예: 일반 도로에서 신호위반으로 카메라에 찍힌 승용차', 'Example: a car caught running a red light by a camera on an ordinary road'),
  inputs: [
    { id: 'inf', label: T(l, '위반 내용', 'Offence'), def: 4, options: infLabels(l).map((label, i) => ({ value: String(i), label })) },
    { id: 'zone', label: T(l, '장소', 'Where'), def: 0, options: zoneLabels(l).map((label, i) => ({ value: String(i), label })) },
    { id: 'retard', label: T(l, '납부 기한이 지났나요? (지난 달 수)', 'Past the deadline? (months)'), def: 0, unit: T(l, '개월', 'months'), max: 120,
      help: T(l, '기한이 안 지났으면 0, 지났으면 몇 달째인지 (한 달이 안 됐어도 1)', '0 if paid on time; 1 within the first month after the deadline') },
    { id: 'early', label: T(l, '처음 받은 사전통지서의 기한 안에 내나요?', 'Paying by the date on the first notice?'), def: 1, options: yesNo(l), showIf: (v) => v.retard <= 0 },
  ],
  run: ({ inf, zone, retard, early }) => {
    const a = M.amende(INF[inf] ?? 'signal', ZONES[zone] ?? 'normal');
    const base = a.gwatae ?? 0;
    const tot = retard <= 0 && early === 1;
    const t = M.gwataeTotal(base, retard, tot, a.reductible);
    const rows: Array<[string, string]> = [[T(l, '과태료 (차 소유자에게 부과)', 'Fine (charged to the vehicle owner)'), won(base, l)]];
    if (tot) rows.push(a.reductible
      ? [T(l, `자진납부 감경 ${pct(Tr.earlyDiscount, l, 0)} (시행규칙 별표39)`, `Early-payment cut of ${pct(Tr.earlyDiscount, l, 0)} (Rule annex 39)`), won(t.reduction, l)]
      : [T(l, '자진납부 감경', 'Early-payment cut'), T(l, '이 위반은 법으로 감경이 없습니다. 기한 안에 내도 금액 그대로입니다', 'The law gives no reduction for this offence: the amount stays the same even if paid on time')]);
    if (retard > 0) rows.push([T(l, `가산금 ${pct(Tr.lateFirst, l, 0)} + 월 ${pct(Tr.lateMonthly, l)} (최대 ${pct(Tr.lateCap, l, 0)})`, `Surcharge ${pct(Tr.lateFirst, l, 0)} + ${pct(Tr.lateMonthly, l)} a month (cap ${pct(Tr.lateCap, l, 0)})`), won(t.majoration, l)]);
    rows.push([T(l, '벌점', 'Licence points'), T(l, '없음', 'None')]);
    if (a.beomchik && a.points) rows.push([T(l, '운전자를 밝히면: 범칙금과 벌점', 'If the driver is named: ticket and points'), T(l, `${won(a.beomchik, l)} + 벌점 ${num(a.points, l)}점`, `${won(a.beomchik, l)} + ${num(a.points, l)} points`)]);
    return {
      head: [T(l, '내야 할 과태료', 'Amount to pay'), won(t.total, l)],
      rows,
      alert: zone > 0 && !a.zoneDouble ? T(l, '이 위반은 보호구역 가중 금액표에 없어 일반 도로 금액을 적용했습니다.', 'This offence has no protection-zone rate, so the ordinary-road amount applies.') : T(l, '승용차 금액입니다. 오토바이·승합·화물차는 금액이 다릅니다. 우편으로 온 카메라 단속 고지서라면 과태료이고, 과태료로 내면 벌점이 붙지 않습니다.', 'A camera notice by post is an owner fine (gwataeryo): paying it adds no licence points.'),
      note: T(l, `승용자동차 기준. 납부기한은 부과 고지 뒤 ${num(Tr.gwataeDays, l)}일입니다. 도로교통법 시행령 별표6·7, 시행규칙 별표39, 질서위반행위규제법 제24조.`,
        `Passenger cars only. The payment deadline is ${num(Tr.gwataeDays, l)} days after the notice. Enforcement Decree annexes 6 and 7, Rule annex 39, Act on the Regulation of Violations of Public Order art. 24.`),
    };
  },
});
