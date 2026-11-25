import { P } from '../engine/params';
import * as M from '../engine/index';
import type { MiniSpec } from '../mini-types';
import { T, man, num, yesNo, type L } from './_kit';

/** 음주운전 : peine légale (도로교통법 제148조의2), sort du permis et 결격기간 (제82조②). Jamais le 양형. */
const D = P.traffic.dui;
type R = ReturnType<typeof M.alcool>;

/** « 징역 1년 이상 5년 이하 또는 벌금 500만~2,000만 원 » à partir des bornes du moteur. */
export const peine = (r: R, l: L) => {
  const pr = r.prisonMin ? T(l, `${num(r.prisonMin, l)}년 이상 ${num(r.prisonMax, l)}년 이하`, `${num(r.prisonMin, l)} to ${num(r.prisonMax, l)} years`) : T(l, `${num(r.prisonMax, l)}년 이하`, `up to ${num(r.prisonMax, l)} year${r.prisonMax > 1 ? 's' : ''}`);
  const fi = r.fineMin ? T(l, `${man(r.fineMin, l)}~${man(r.fineMax, l)}`, `${man(r.fineMin, l)} to ${man(r.fineMax, l)}`) : T(l, `${man(r.fineMax, l)} 이하`, `up to ${man(r.fineMax, l)}`);
  return T(l, `징역 ${pr} 또는 벌금 ${fi}`, `${pr} in prison or a fine of ${fi}`);
};
/** Alinéa du 제148조의2 appliqué : [paragraphe, point] selon la tranche et la récidive. */
const ALINEA: Record<string, [number, number]> = { refusal: [2, 0], b20: [3, 1], b08: [3, 2], b03: [3, 3] };
const ALINEA_REC: Record<string, [number, number]> = { refusal: [1, 1], b20: [1, 2], b08: [1, 3], b03: [1, 3] };
export const article = (r: R, recidive: boolean, l: L) => {
  const [p, n] = (recidive ? ALINEA_REC : ALINEA)[r.key] ?? [0, 0];
  return T(l, `도로교통법 제148조의2 제${p}항${n ? ` 제${n}호` : ''}`, `Road Traffic Act art. 148-2(${p})${n ? ` item ${n}` : ''}`);
};

export default (l: L): MiniSpec => ({
  title: T(l, '음주운전 처벌 계산기: 법정형', 'Korean drink-driving penalty calculator: statutory range'),
  cta: '',
  exemple: T(l, '예: 처음 적발된 혈중알코올농도 0.09% 운전자', 'Example: a first-time driver caught at 0.09% blood alcohol'),
  inputs: [
    { id: 'bac', label: T(l, '혈중알코올농도', 'Blood alcohol (BAC)'), def: 0.09, unit: '%', decimals: 3, max: 1,
      help: T(l, '단속 결과 통지서나 채혈 결과에 적힌 수치', 'The figure on the police breath or blood test record'), showIf: (v) => v.refus !== 1 },
    { id: 'recidive', label: T(l, `${num(D.repeatYears, l)}년 안에 음주운전으로 벌금 이상 확정된 적 있음`, `Fined or sentenced for drink-driving in the last ${num(D.repeatYears, l)} years`), def: 0, options: yesNo(l) },
    { id: 'refus', label: T(l, '음주측정을 거부하거나 방해함', 'Refused or obstructed the test'), def: 0, options: yesNo(l) },
  ],
  run: ({ bac, recidive, refus }) => {
    const rec = recidive === 1;
    const r = M.alcool(bac, rec, refus === 1);
    if (r.sousSeuil) return {
      head: [T(l, '법정형', 'Statutory penalty'), T(l, '음주운전 기준 미만', 'Below the legal limit')],
      rows: [[T(l, '처벌 기준', 'Legal limit'), `${num(D.threshold, l, 2)}%`], [T(l, '면허', 'Licence'), T(l, '음주운전 처분 없음', 'No drink-driving measure')]],
      note: T(l, '기준 미만이어도 사고를 내면 다른 조항으로 책임을 질 수 있습니다. 도로교통법 제44조·제148조의2.', 'Below the limit you can still be liable under other provisions if you cause a crash. Road Traffic Act arts. 44 and 148-2.'),
    };
    const rev = r.permis === 'revocation';
    const kyeol = rec ? D.disqualify.twiceOrAccident : D.disqualify.revoke;
    return {
      head: [T(l, '법정형 (법이 정한 범위)', 'Statutory range'), peine(r, l)],
      rows: [
        [T(l, '적용 조항', 'Provision'), article(r, rec, l)],
        [T(l, '면허', 'Licence'), rev ? T(l, '취소', 'Revoked') : T(l, `정지 (벌점 ${num(D.suspensionPoints, l)}점)`, `Suspended (${num(D.suspensionPoints, l)} points)`)],
        [T(l, '다시 면허를 딸 수 없는 기간 (결격기간)', 'Waiting period before a new licence'), rev ? T(l, `${num(kyeol, l)}년 (사고 없음 기준)`, `${num(kyeol, l)} year${kyeol > 1 ? 's' : ''} (no crash)`) : T(l, '없음 (정지 기간만)', 'None (suspension only)')],
        [T(l, '처벌 성격', 'Nature'), T(l, '형사처벌: 벌금도 전과로 남음', 'Criminal: even a fine is a conviction')],
      ],
      alert: rev ? undefined : T(l, `혈중알코올농도 ${num(D.revokeAt, l, 2)}% 이상이거나 사고를 내면 면허가 취소됩니다.`, `At ${num(D.revokeAt, l, 2)}% or more, or with a crash, the licence is revoked.`),
      note: T(l, `실제 선고형(양형)은 이 범위 안에서 판사가 정하며, 이 계산기는 법정형만 보여 줍니다. 사람을 다치게 하거나 숨지게 하면 결격기간이 최대 ${num(D.disqualify.death, l)}년까지 늘어납니다. 도로교통법 제148조의2, 제82조.`,
        `A judge sets the actual sentence within this range; the calculator shows only the statutory range. Injuring or killing someone extends the waiting period up to ${num(D.disqualify.death, l)} years. Road Traffic Act arts. 148-2 and 82.`),
    };
  },
});
