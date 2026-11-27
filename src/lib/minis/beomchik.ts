import { P } from '../engine/params';
import * as M from '../engine/index';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, pct, type L } from './_kit';
import { zoneLabels, speedLabel, otherLabels } from './gwatae';

/** 범칙금 + 벌점 (경찰 현장 단속, 운전자에게 부과) : 금액, 2차 납부기한 가산, 벌점과 면허정지 기준. */
const Tr = P.traffic;
const INF = ['speed20', 'speed40', 'speed60', 'speed80', 'speed100', 'speedMax', 'signal', 'phone', 'parking'] as const;
const ZONES = ['normal', 'school', 'senior'] as const;
/** Libellés des infractions, dans l'ordre des options (le résultat nomme l'infraction choisie : tour 11). */
const noms = (l: L) => [0, 1, 2, 3, 4].map((i) => speedLabel(i, l)).concat(speedLabel(5, l, true), otherLabels(l));

export default (l: L): MiniSpec => ({
  title: T(l, '범칙금·벌점 계산기', 'Korean traffic ticket and points calculator'),
  cta: '',
  exemple: T(l, '예: 일반 도로에서 제한속도보다 시속 20~40km 빨리 달려 경찰에게 단속된 승용차 운전자', 'Example: a car driver stopped by police for going 30 km/h over the limit on an ordinary road'),
  inputs: [
    { id: 'inf', label: T(l, '위반 내용', 'Offence'), def: 1, options: noms(l).map((label, i) => ({ value: String(i), label })) },
    { id: 'zone', label: T(l, '장소', 'Where'), def: 0, options: zoneLabels(l).map((label, i) => ({ value: String(i), label })) },
    { id: 'etape', label: T(l, '딱지 받고 며칠째에 내나요?', 'Paying how many days after the ticket?'), def: 1, showIf: (v: Record<string, number>) => v.inf !== 4 && v.inf !== 5, options: [
      { value: '1', label: T(l, `1차 납부기한 (${num(Tr.beomchikDays1, l)}일) 안`, `Within the first ${num(Tr.beomchikDays1, l)} days`) },
      { value: '2', label: T(l, `2차 납부기한 (그 뒤 ${num(Tr.beomchikDays2, l)}일) 안`, `Within the next ${num(Tr.beomchikDays2, l)} days`) }] },
  ],
  run: ({ inf, zone, etape }) => {
    const key = INF[inf] ?? 'speed40';
    const a = M.amende(key, ZONES[zone] ?? 'normal');
    const base = a.beomchik ?? 0;
    const t = M.beomchikTotal(base, etape === 2 ? 2 : 1);
    // 시속 80km 초과 : 범칙행위가 아님 (도로교통법 제162조) ; 형사 벌금 (제154조 제9호, 제153조 제2항 제2호).
    const crim = (Tr.criminalSpeed as unknown as Record<string, number>)[key];
    if (!base && crim) {
      const C = Tr.criminalSpeed;
      return {
        head: [T(l, '범칙금 딱지로 끝나지 않습니다: 형사 처벌 대상', 'No ticket: this is a criminal offence'), T(l, `벌금 최대 ${man(crim, l)}`, `Fine up to ${won(crim, l)}`)],
        alert: T(l, `제한속도보다 시속 ${num(key === 'speedMax' ? Tr.speedBands[4].upTo : Tr.speedBands[3].upTo, l)}km 넘게 빨리 달리면 경찰 딱지(범칙금)로 끝나지 않고, 법원이 벌금이나 구류를 정합니다. ${man(crim, l)}은 최대 한도이고, 실제 금액은 법원이 그 안에서 정합니다.`, `More than ${num(Tr.speedBands[3].upTo, l)} km/h over the limit, police cannot issue a ticket: a court sets a fine or short detention.`),
        rows: [
          [T(l, '처벌', 'Penalty'), T(l, `${man(crim, l)} 이하 벌금 또는 구류 (1일 이상 30일 미만 가두는 형)`, `Fine up to ${won(crim, l)} or detention of 1 to 29 days`)],
          [T(l, '앞으로의 절차', 'What happens next'), T(l, '① 경찰 조사(진술) ② 수사기관이 사건을 법원에 넘김 ③ 법원이 벌금 등을 정해 알림(약식명령 등). 이 금액은 10일 안에 내는 딱지가 아닙니다', '① police interview ② the case goes to court ③ the court sets the fine and notifies you by post. This is not a ticket paid within 10 days')],
          [T(l, '벌점', 'Licence points'), T(l, `${num(a.points, l)}점: 이 위반만으로 면허정지`, `${num(a.points, l)} points: licence suspended for this offence alone`)],
          ...(key === 'speedMax' ? [[T(l, `시속 ${num(Tr.speedBands[4].upTo, l)}km 넘게 과속해 ${num(C.repeatTimes, l)}번 이상 걸리면`, `Caught ${num(C.repeatTimes, l)} times or more`), T(l, `${num(C.repeatPrisonYears, l)}년 이하 징역 또는 ${man(C.repeatFineMax, l)} 이하 벌금, 면허 취소`, `Up to ${num(C.repeatPrisonYears, l)} year in prison or a fine up to ${won(C.repeatFineMax, l)}, licence revoked`)] as [string, string]] : []),
        ],
        sources: T(l, '도로교통법 제151조의2, 제153조 제2항 제2호, 제154조 제9호, 제162조, 시행규칙 별표28 (2026. 11. 26. 확인).', 'Road Traffic Act arts. 151-2, 153(2)(2), 154(9) and 162; Enforcement Rule annex 28 (checked 26 November 2026).'),
      };
    }
    const rows: Array<[string, string]> = [[T(l, '범칙금 (운전자에게 부과)', 'Fine (charged to the driver)'), won(base, l)]];
    rows.push([T(l, `${num(Tr.beomchikDays1 + 1, l)}~${num(Tr.beomchikDays1 + Tr.beomchikDays2, l)}일째에 내면 (+${pct(Tr.beomchikSecondSurcharge, l, 0)})`, `Paid on days ${num(Tr.beomchikDays1 + 1, l)} to ${num(Tr.beomchikDays1 + Tr.beomchikDays2, l)} (+${pct(Tr.beomchikSecondSurcharge, l, 0)})`), won(M.beomchikTotal(base, 2).total, l)]);
    rows.push([T(l, `${num(Tr.beomchikDays1 + Tr.beomchikDays2, l)}일 안에도 못 냈다면: 경찰이 잡은 간단한 재판(즉결심판) 날 전까지 ${pct(Tr.beomchikSummarySurcharge, l, 0)} 더해 내면 법원에 안 가도 됨`, `After day ${num(Tr.beomchikDays1 + Tr.beomchikDays2, l)}: summary court, unless paid before it (+${pct(Tr.beomchikSummarySurcharge, l, 0)})`), won(M.beomchikTotal(base, 3).total, l)]);
    rows.push([T(l, '벌점', 'Licence points'), T(l, `${num(a.points, l)}점`, `${num(a.points, l)} points`)]);
    rows.push([T(l, '면허정지', 'Licence suspension'), a.points >= Tr.pointsSuspendFrom
      ? T(l, `이 위반만으로 정지 (${num(Tr.pointsSuspendFrom, l)}점 이상)`, `Yes, this offence alone (${num(Tr.pointsSuspendFrom, l)}+ points)`)
      : T(l, `벌점이 모여 ${num(Tr.pointsSuspendFrom, l)}점이 되면 정지`, `From ${num(Tr.pointsSuspendFrom, l)} accumulated points`)]);
    if (a.gwatae) rows.push([T(l, '딱지가 아니라 카메라 단속 우편 고지서였다면: 과태료', 'If it was a camera notice by post instead: owner fine'), T(l, `${won(a.gwatae, l)}, 벌점 없음`, `${won(a.gwatae, l)}, no points`)]);
    return {
      head: [T(l, `${noms(l)[inf] ?? ''}: 경찰이 직접 준 딱지(범칙금)`, `${noms(l)[inf] ?? ''}: ticket handed over by police`), won(t.total, l)],
      rows,
      go: [T(l, '우편 고지서(카메라 단속)를 받았나요? → 과태료 계산하기', 'Got a camera notice by post? Work out the owner fine'), T(l, '/ko/gwataeryo/', '/en/administrative-fine/')] as [string, string],
      alert: zone > 0 && !a.zoneDouble ? T(l, '이 위반은 보호구역 가중 금액표에 없어 일반 도로 금액을 적용했습니다.', 'This offence has no protection-zone rate, so the ordinary-road amount applies.') : T(l, '승용차 금액입니다. 오토바이·승합·화물차는 금액이 다릅니다. 경찰이 현장에서 준 딱지가 범칙금이고, 우편으로 온 카메라 단속은 과태료(벌점 없음)입니다.', 'Car amounts: motorcycles, vans and lorries pay different amounts. A ticket handed over by police is a beomchikgeum; a camera notice by post is an owner fine with no points.'),
      note: T(l, '승용자동차 기준. 도로교통법 제164조·제165조, 시행령 별표8·10, 시행규칙 별표28.', 'Passenger cars only. Road Traffic Act arts. 164 and 165, Enforcement Decree annexes 8 and 10, Rule annex 28.'),
    };
  },
});
