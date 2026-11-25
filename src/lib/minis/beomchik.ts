import { P } from '../engine/params';
import * as M from '../engine/index';
import type { MiniSpec } from '../mini-types';
import { T, won, num, pct, type L } from './_kit';
import { zoneLabels, speedLabel, otherLabels } from './gwatae';

/** 범칙금 + 벌점 (경찰 현장 단속, 운전자에게 부과) : 금액, 2차 납부기한 가산, 벌점과 면허정지 기준. */
const Tr = P.traffic;
const INF = ['speed20', 'speed40', 'speed60', 'speed80', 'speed100', 'speedMax', 'signal', 'phone', 'parking'] as const;
const ZONES = ['normal', 'school', 'senior'] as const;

export default (l: L): MiniSpec => ({
  title: T(l, '범칙금·벌점 계산기', 'Korean traffic ticket and points calculator'),
  cta: '',
  exemple: T(l, '예: 일반 도로에서 시속 30km 초과로 경찰에게 단속된 승용차 운전자', 'Example: a car driver stopped by police for going 30 km/h over the limit on an ordinary road'),
  inputs: [
    { id: 'inf', label: T(l, '위반 내용', 'Offence'), def: 1, options: [0, 1, 2, 3, 4].map((i) => speedLabel(i, l)).concat(speedLabel(5, l, true), otherLabels(l)).map((label, i) => ({ value: String(i), label })) },
    { id: 'zone', label: T(l, '장소', 'Where'), def: 0, options: zoneLabels(l).map((label, i) => ({ value: String(i), label })) },
    { id: 'etape', label: T(l, '납부 시점', 'When you pay'), def: 1, options: [
      { value: '1', label: T(l, `1차 납부기한 (${num(Tr.beomchikDays1, l)}일) 안`, `Within the first ${num(Tr.beomchikDays1, l)} days`) },
      { value: '2', label: T(l, `2차 납부기한 (그 뒤 ${num(Tr.beomchikDays2, l)}일) 안`, `Within the next ${num(Tr.beomchikDays2, l)} days`) }] },
  ],
  run: ({ inf, zone, etape }) => {
    const key = INF[inf] ?? 'speed40';
    const a = M.amende(key, ZONES[zone] ?? 'normal');
    const base = a.beomchik ?? 0;
    const t = M.beomchikTotal(base, etape === 2 ? 2 : 1);
    const rows: Array<[string, string]> = [[T(l, '범칙금 (운전자에게 부과)', 'Fine (charged to the driver)'), won(base, l)]];
    if (etape === 2) rows.push([T(l, `2차 기한 가산 ${pct(Tr.beomchikSecondSurcharge, l, 0)}`, `Second-window surcharge ${pct(Tr.beomchikSecondSurcharge, l, 0)}`), won(t.total - base, l)]);
    rows.push([T(l, '벌점', 'Licence points'), T(l, `${num(a.points, l)}점`, `${num(a.points, l)} points`)]);
    rows.push([T(l, '면허정지', 'Licence suspension'), a.points >= Tr.pointsSuspendFrom
      ? T(l, `이 위반만으로 정지 (${num(Tr.pointsSuspendFrom, l)}점 이상)`, `Yes, this offence alone (${num(Tr.pointsSuspendFrom, l)}+ points)`)
      : T(l, `벌점이 모여 ${num(Tr.pointsSuspendFrom, l)}점이 되면 정지`, `From ${num(Tr.pointsSuspendFrom, l)} accumulated points`)]);
    rows.push([T(l, `두 기한을 다 넘기면 즉결심판으로 넘어갑니다. 그 전에 내면 (+${pct(Tr.beomchikSummarySurcharge, l, 0)})`, `Miss both windows and the case goes to a summary court; paying before the ruling costs (+${pct(Tr.beomchikSummarySurcharge, l, 0)})`), won(M.beomchikTotal(base, 3).total, l)]);
    if (a.gwatae) rows.push([T(l, '같은 위반이 카메라에 찍혔다면: 과태료', 'Same offence on camera: owner fine'), T(l, `${won(a.gwatae, l)}, 벌점 없음`, `${won(a.gwatae, l)}, no points`)]);
    return {
      head: [T(l, '낼 범칙금', 'Ticket to pay'), won(t.total, l)],
      rows,
      alert: key === 'speed100' || key === 'speedMax'
        ? T(l, `시속 ${num(Tr.speedBands[3].upTo, l)}km를 넘는 초과 속도는 범칙금 통고가 아니라 형사 입건으로 처리될 수 있습니다. 벌점은 그대로 부과됩니다.`, `Above ${num(Tr.speedBands[3].upTo, l)} km/h over the limit, police may book you as a criminal case instead of issuing a ticket. The points still apply.`)
        : zone > 0 && !a.zoneDouble ? T(l, '이 위반은 보호구역 가중 금액표에 없어 일반 도로 금액을 적용했습니다.', 'This offence has no protection-zone rate, so the ordinary-road amount applies.') : undefined,
      note: T(l, '승용자동차 기준. 도로교통법 제164조·제165조, 시행령 별표8·10, 시행규칙 별표28.', 'Passenger cars only. Road Traffic Act arts. 164 and 165, Enforcement Decree annexes 8 and 10, Rule annex 28.'),
    };
  },
});
