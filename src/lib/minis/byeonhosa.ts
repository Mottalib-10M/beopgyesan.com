import { P } from '../engine/params';
import * as M from '../engine/index';
import type { MiniSpec } from '../mini-types';
import { T, won, man, pct, yesNo, U, type L } from './_kit';

/** Plafond des honoraires d'avocat comptés dans les frais de procès (변호사보수 산입 한도), par instance et sur trois instances. */
const C = P.court;
export default (l: L): MiniSpec => ({
  title: T(l, '변호사비 산입 한도 계산기', 'Recoverable lawyer fee calculator'),
  cta: '',
  exemple: (v) => T(l, `예: 소가 ${man(v.soga, l)}인 민사소송, 피고가 다툰 사건`, `Example for a ${won(v.soga, l)} civil claim the defendant contested`),
  inputs: [
    { id: 'soga', label: T(l, '청구 금액 (소가)', 'Amount claimed'), def: 50_000_000, unit: U(l), max: 100_000_000_000,
      help: T(l, '항소·상고는 불복하는 금액이 소가입니다', 'On appeal, the value is the part still in dispute') },
    { id: 'nodispute', label: T(l, '첫 재판(1심)에서 상대가 다투지 않고 끝남', 'First instance ended without a defence'), def: 0, options: yesNo(l), avance: true },
  ],
  run: ({ soga, nodispute }) => {
    const cap = M.lawyerFeeCap(soga);
    const half = nodispute === 1;
    const first = half ? cap * C.lawyerFeeHalfCases : cap;
    const t = C.lawyerFee.find((x) => x.upTo === null || soga <= x.upTo) ?? C.lawyerFee[0];
    const rp = pct(t.rate, l, t.rate < 0.01 ? 1 : 0);
    const plancher = cap <= C.lawyerFeeMin;
    return {
      head: [T(l, '첫 재판(1심)에서 인정되는 변호사비 한도', 'Recoverable fee cap, first instance'), won(first, l)],
      rows: [
        [half ? T(l, `1심 (다툼 없는 사건, 한도의 ${pct(C.lawyerFeeHalfCases, l, 0)})`, `First instance (undisputed, ${pct(C.lawyerFeeHalfCases, l, 0)} of the cap)`)
          : plancher ? T(l, `1심 (최저 ${man(C.lawyerFeeMin, l)} 적용)`, `First instance (${won(C.lawyerFeeMin, l)} floor applies)`)
          : T(l, `1심 (이 구간 추가분 ${rp})`, `First instance (${rp} on this bracket)`), won(first, l)],
        [T(l, '항소심 한도', 'Appeal cap'), won(cap, l)],
        [T(l, '상고심 한도', 'Supreme Court cap'), won(cap, l)],
        [T(l, '1심·2심(항소)·3심(상고)을 모두 지면 최대', 'Most owed after losing at all three'), won(first + cap * 2, l)],
      ],
      note: T(l, '계약한 수임료가 한도보다 적으면 그 금액까지만 인정됩니다. 법원은 사정에 따라 줄이거나 늘릴 수 있습니다(변호사보수의 소송비용 산입에 관한 규칙 제3조·제6조).',
        'If the agreed fee is lower, only that amount counts; the court may reduce or raise it (Rules on lawyer fees as litigation costs, arts. 3 and 6).'),
    };
  },
});
