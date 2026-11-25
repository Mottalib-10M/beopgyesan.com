import { P } from '../engine/params';
import * as M from '../engine/index';
import { T, num, date, type L } from './_kit';
import type { MiniSpec } from '../mini-types';

/** 모욕죄 (친고죄) : dernier jour pour porter plainte (형사소송법 제230조) et fin du 공소시효 (제249조). */
export default (l: L): MiniSpec => ({
  title: T(l, '모욕죄 고소기간 계산', 'Insult complaint deadline'),
  cta: '',
  exemple: T(l, '예: 2026년 9월 10일 게임 채팅에서 욕설을 듣고 그날 상대 아이디를 확인한 경우', 'Example for abuse in a game chat on 10 September 2026, with the user ID known the same day'),
  inputs: [
    { id: 'a', label: T(l, '모욕을 당한 날: 연도', 'Date of the insult: year'), def: 2026, max: 2100 },
    { id: 'm', label: T(l, '월', 'Month'), def: 9, max: 12 },
    { id: 'j', label: T(l, '일', 'Day'), def: 10, max: 31 },
    { id: 'delai', label: T(l, '가해자가 누구인지 안 날까지 걸린 기간', 'Days until you knew who did it'), def: 0, unit: T(l, '일', 'days'), max: 3650,
      help: T(l, '닉네임만 알고 실제 사람을 모르면, 신원을 알게 된 날까지의 일수', 'If you only had a nickname, count the days until you learned who the person is'), avance: true },
  ],
  run: ({ a, m, j, delai }) => {
    const faits = M.isoDe(a, m, j);
    const connu = M.ajouterJours(faits, Math.max(0, Math.round(delai)));
    const e = M.echeances('insult', faits, connu);
    const finPlainte = e.finPlainte ?? connu;
    const trop = finPlainte > e.finPrescription;
    return {
      head: [T(l, '고소할 수 있는 마지막 날', 'Last day to file a complaint'), date(trop ? e.finPrescription : finPlainte, l)],
      rows: [
        [T(l, '가해자를 안 날', 'Day you knew the offender'), date(connu, l)],
        [T(l, `고소기간 ${num(P.penal.complaintMonths, l)}개월 (형사소송법 제230조)`, `Complaint period: ${num(P.penal.complaintMonths, l)} months (CPA art. 230)`), date(finPlainte, l)],
        [T(l, `공소시효 ${num(e.ans, l)}년 끝 (제249조, 첫날 포함)`, `End of the ${num(e.ans, l)}-year limitation period (art. 249)`), date(e.finPrescription, l)],
        [T(l, '고소 취소', 'Withdrawing the complaint'), T(l, '첫 재판(1심) 판결 선고 전까지, 취소하면 다시 고소 불가', 'Until the first-instance judgment; no refiling afterwards')],
      ],
      alert: trop ? T(l, '고소기간이 공소시효보다 늦게 끝납니다. 공소시효가 지나면 고소해도 기소할 수 없습니다.', 'The complaint period ends after the limitation period; once limitation has run, no charge can be brought.') : undefined,
      note: T(l, '모욕죄는 친고죄라 피해자의 고소가 있어야 처벌할 수 있습니다(형법 제312조). 고소기간 마지막 날이 토요일이나 공휴일이면 다음 평일까지 늘어납니다(형사소송법 제66조).', 'Insult is prosecuted only on the victim’s complaint (Criminal Act art. 312). If the last complaint day falls on a Saturday or public holiday, it moves to the next working day (CPA art. 66).'),
    };
  },
});
