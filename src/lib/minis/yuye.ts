import { P } from '../engine/params';
import * as M from '../engine/index';
import { T, num, date, type L } from './_kit';
import type { MiniSpec } from '../mini-types';

/** 집행유예 (형법 제62조) : la peine prononcée permet-elle le sursis, fin du délai d'épreuve,
 *  fin de l'inéligibilité à la fonction publique (국가공무원법 제33조 4호). */
const S = P.suspended;
const ans = (x: number, l: L) => T(l, `${num(x, l, x % 1 ? 1 : 0)}년`, `${num(x, l, x % 1 ? 1 : 0)} year${x === 1 ? '' : 's'}`);

export default (l: L): MiniSpec => ({
  title: T(l, '집행유예 계산기: 유예기간 끝나는 날', 'Suspended sentence calculator: when the period ends'),
  cta: '',
  exemple: (v) => T(l, `예: 징역 ${ans(v.peine, l)}에 집행유예 ${ans(v.periode, l)}, ${date(M.isoDe(v.a, v.m, v.j), l)} 판결 확정`,
    `Example for ${ans(v.peine, l)} in prison suspended for ${ans(v.periode, l)}, final on ${date(M.isoDe(v.a, v.m, v.j), l)}`),
  inputs: [
    { id: 'peine', label: T(l, '선고된 징역·금고 (년)', 'Prison term imposed (years)'), def: 1, decimals: 1, max: 50, unit: T(l, '년', 'years'),
      help: T(l, '1년 6개월이면 1.5로 적습니다.', 'Write 1.5 for one year and six months.') },
    { id: 'periode', label: T(l, '유예기간', 'Suspension period'), def: 2,
      options: Array.from({ length: S.periodMax - S.periodMin + 1 }, (_, i) => ({ value: String(S.periodMin + i), label: ans(S.periodMin + i, l) })) },
    { id: 'a', label: T(l, '판결 확정일: 연', 'Judgment final: year'), def: 2026, max: 2100, help: T(l, '선고일이 아니라 상소 기간이 지나 확정된 날입니다.', 'Not the day of sentencing: the day it became final, after the appeal window.') },
    { id: 'm', label: T(l, '월', 'Month'), def: 3, max: 12 },
    { id: 'j', label: T(l, '일', 'Day'), def: 10, max: 31 },
  ],
  run: ({ peine, periode, a, m, j }) => {
    const s = M.sursis(peine, M.isoDe(a, m, j), periode);
    if (!s.possible) return {
      head: [T(l, '집행유예', 'Suspension'), T(l, '붙일 수 없음', 'Not available')],
      alert: T(l, `${ans(S.prisonMax, l)}을 넘는 징역·금고에는 집행유예를 붙일 수 없습니다.`, `A prison term over ${ans(S.prisonMax, l)} cannot be suspended.`),
      rows: [[T(l, '선고형', 'Term imposed'), ans(peine, l)], [T(l, '집행유예 상한 (형법 제62조 ①)', 'Ceiling (Criminal Act art. 62(1))'), ans(S.prisonMax, l)]],
      note: T(l, '형량이 정해지기 전이라면 작량감경으로 형이 낮아져 집행유예가 가능해지는 경우도 있습니다. 형법 제53조, 제62조.',
        'Before sentencing, a reduction for mitigating circumstances can bring the term within the ceiling. Criminal Act arts. 53 and 62.'),
    };
    return {
      head: [T(l, '유예기간 끝나는 날', 'Suspension period ends'), date(s.fin, l)],
      rows: [
        [T(l, `요건 (${ans(S.prisonMax, l)} 이하)`, `Condition (${ans(S.prisonMax, l)} or less)`), T(l, '충족, 붙일지는 판사가 정함', 'Met; the judge decides')],
        [T(l, '유예기간 (판결 확정일부터)', 'Period (from the final judgment)'), ans(s.periode, l)],
        [T(l, `공무원 임용 결격 끝 (국가공무원법 제33조: 유예기간 + ${ans(S.publicOfficeYears, l)})`, `Public-service bar ends (State Public Officials Act art. 33: period + ${ans(S.publicOfficeYears, l)})`), date(s.finFonctionPublique, l)],
      ],
      note: T(l, '유예기간 중 고의범으로 금고 이상의 실형이 확정되면 유예가 실효되어 원래 형을 삽니다(형법 제63조). 무사히 지나면 형 선고의 효력이 사라집니다(제65조).',
        'If a prison term for an intentional crime committed during the period becomes final, the suspension lapses and the original term is served (art. 63). If the period passes cleanly, the sentence loses effect (art. 65).'),
    };
  },
});
