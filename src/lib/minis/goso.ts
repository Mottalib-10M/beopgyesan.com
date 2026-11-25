import { P } from '../engine/params';
import * as M from '../engine/index';
import { T, man, num, date, type L } from './_kit';
import type { MiniSpec } from '../mini-types';

/** 고소장 : selon l'infraction et la date des faits, fin du 공소시효 (형사소송법 제249조), délai de plainte
 *  des 친고죄 (제230조) et condition de poursuite (형법 제312조). */
const F = P.penal.offences;
const noms = (l: L): Record<M.OffenceId, string> => ({
  defamFact: T(l, '명예훼손 (사실 적시)', 'Defamation, true facts'),
  defamFalse: T(l, '명예훼손 (허위 사실)', 'Defamation, false facts'),
  pubFact: T(l, '출판물 명예훼손 (사실)', 'Defamation in print, true facts'),
  pubFalse: T(l, '출판물 명예훼손 (허위)', 'Defamation in print, false facts'),
  onlineFact: T(l, '사이버 명예훼손 (사실)', 'Online defamation, true facts'),
  onlineFalse: T(l, '사이버 명예훼손 (허위)', 'Online defamation, false facts'),
  insult: T(l, '모욕', 'Insult'),
  fraud: T(l, `사기 (이득 ${man(F.fraud5.gainFrom, l)} 미만)`, `Fraud (gain under ${man(F.fraud5.gainFrom, l)})`),
  fraud5: T(l, `사기 (이득 ${man(F.fraud5.gainFrom, l)} 이상 ${man(F.fraud50.gainFrom, l)} 미만)`, `Fraud (gain ${man(F.fraud5.gainFrom, l)} to under ${man(F.fraud50.gainFrom, l)})`),
  fraud50: T(l, `사기 (이득 ${man(F.fraud50.gainFrom, l)} 이상)`, `Fraud (gain ${man(F.fraud50.gainFrom, l)} or more)`),
});
// Nom de l'article en anglais (o.law est écrit en coréen dans params).
const loi = (s: string, l: L) => (l === 'en' ? s.replace('정보통신망법', 'Network Act').replace('특경법', 'Specific Economic Crimes Act').replace('형법', 'Criminal Act').replace(/제(\d+)조/, 'art. $1').replace(/ ?([①②③])/, (_, c) => `(${'①②③'.indexOf(c) + 1})`).replace(/ (\d+)호/, ', item $1') : s);
const ans = (n: number, l: L) => T(l, `${num(n, l)}년`, `${num(n, l)} year${n === 1 ? '' : 's'}`);
type Off = { law: string; prisonMax: number; prisonMin?: number; life?: boolean; fineMax: number; prisonMaxBefore?: number; fineMaxBefore?: number; from?: string };

export default (l: L): MiniSpec => {
  const N = noms(l);
  return {
  title: T(l, '고소 기한·공소시효 계산', 'Complaint deadline and limitation check'),
  cta: '',
  exemple: T(l, '예: 2026년 6월 15일 중고거래 사기를 당한 경우', 'Example for a second-hand sale fraud on 15 June 2026'),
  inputs: [
    { id: 'inf', label: T(l, '범죄 종류', 'Offence'), def: M.OFFENCES.indexOf('fraud'),
      options: M.OFFENCES.map((id, i) => ({ value: String(i), label: N[id] })) },
    { id: 'a', label: T(l, '범죄가 있었던 날: 연도', 'Date of the offence: year'), def: 2026, max: 2100 },
    { id: 'm', label: T(l, '월', 'Month'), def: 6, max: 12 },
    { id: 'j', label: T(l, '일', 'Day'), def: 15, max: 31 },
    { id: 'delai', label: T(l, '범인을 알게 된 날까지 걸린 기간', 'Days until you knew who did it'), def: 0, unit: T(l, '일', 'days'), max: 3650,
      help: T(l, '친고죄(모욕)만 이 날부터 고소기간을 셉니다', 'Only for complaint-only offences (insult)'),
      showIf: (v) => !!M.offence(M.OFFENCES[v.inf] ?? 'fraud').complaintOnly },
  ],
  run: ({ inf, a, m, j, delai }) => {
    const id = M.OFFENCES[inf] ?? 'fraud';
    const o = M.offence(id) as Off;
    const faits = M.isoDe(a, m, j);
    const e = M.echeances(id, faits, M.ajouterJours(faits, Math.max(0, Math.round(delai))));
    const ancien = !!o.from && faits < o.from;
    const pMax = ancien && o.prisonMaxBefore ? o.prisonMaxBefore : o.prisonMax;
    const fMax = ancien && o.fineMaxBefore ? o.fineMaxBefore : o.fineMax;
    const peine = o.life ? T(l, `무기 또는 ${num(o.prisonMin ?? 0, l)}년 이상 징역`, `life or at least ${ans(o.prisonMin ?? 0, l)}`)
      : o.prisonMin ? T(l, `${num(o.prisonMin, l)}년 이상 유기징역`, `at least ${ans(o.prisonMin, l)}`)
      : T(l, `징역 ${num(pMax, l)}년 또는 벌금 ${man(fMax, l)} 이하`, `up to ${ans(pMax, l)} or ${man(fMax, l)}`);
    const cond = e.complaintOnly ? T(l, '친고죄: 고소가 있어야 기소', 'Complaint-only: no charge without a complaint')
      : e.victimVeto ? T(l, '반의사불벌죄: 피해자가 처벌을 원하지 않으면 공소기각', 'Victim-veto: dropped if the victim says no')
      : T(l, '고소 없이도 수사·기소 가능', 'Can be prosecuted without a complaint');
    const plainte = e.finPlainte && e.finPlainte < e.finPrescription ? e.finPlainte : null;
    return {
      head: plainte ? [T(l, '고소할 수 있는 마지막 날', 'Last day to file a complaint'), date(plainte, l)]
        : [T(l, '공소시효가 끝나는 날', 'Limitation period ends'), date(e.finPrescription, l)],
      rows: [
        [T(l, ancien ? `법정형 (${date(o.from as string, l)} 개정 전 행위)` : '법정형 (상한)', ancien ? `Statutory penalty (act before ${date(o.from as string, l)})` : 'Statutory penalty'), `${loi(o.law, l)}: ${peine}`],
        [T(l, `공소시효 ${num(e.ans, l)}년 (형사소송법 제249조)`, `Limitation: ${num(e.ans, l)} years (CPA art. 249)`), date(e.finPrescription, l)],
        [T(l, '고소기간 (제230조)', 'Complaint period (art. 230)'), e.finPlainte ? date(e.finPlainte, l) : T(l, '따로 없음 (공소시효 안이면 가능)', 'None (any time before limitation)')],
        [T(l, '처벌 조건', 'Condition'), cond],
        [T(l, '고소 취소 (제232조)', 'Withdrawal (art. 232)'), T(l, '첫 재판(1심) 판결 선고 전까지', 'Until the first-instance judgment')],
      ],
      note: T(l, '공소시효는 범죄가 끝난 날부터 셉니다. 기소되거나 범인이 해외로 도피한 동안에는 멈춥니다(형사소송법 제253조). 늦어도 마지막 날보다 몇 달 앞서 고소해야 수사가 끝날 시간이 있습니다.', 'Limitation runs from the day the offence ended and stops while the case is charged or the offender is abroad to evade it (CPA art. 253). File months before the last day so the investigation can finish.'),
    };
  },
  };
};
