import * as M from '../engine/index';
import { P } from '../engine/params';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, type L } from './_kit';

/** 개인파산 + 면책 déposés ensemble : 인지 + 송달료 selon le nombre de créanciers (M.faillite).
 *  Le 예납금 n'est pas calculé : ordonné seulement en 관재사건, fixé au cas par cas. */
const B = P.court.bankruptcy;
export default (l: L): MiniSpec => ({
  title: T(l, '개인파산·면책 신청 비용 계산', 'Personal bankruptcy filing cost'),
  cta: '',
  exemple: (v) => T(l, `예: 카드사·은행·대부업체 등 채권자 ${num(v.creanciers, l)}곳`, `Example for ${num(v.creanciers, l)} creditors (card issuers, banks, lenders)`),
  inputs: [
    { id: 'creanciers', label: T(l, '채권자 수', 'Number of creditors'), def: 8, unit: T(l, '곳', 'creditors'), max: 500, help: T(l, '채권자목록에 적을 금융회사와 개인의 수입니다. 신용정보원 「크레딧포유」에서 대출 목록을 볼 수 있습니다.', 'Every bank, card issuer, lender or person you owe; the credit bureau report lists your loans.') },
  ],
  run: ({ creanciers }) => {
    const n = Math.max(1, Math.round(creanciers));
    const f = M.faillite(n);
    return {
      head: [T(l, '법원에 내는 돈 (파산·면책 함께)', 'Paid to the court (bankruptcy + discharge)'), won(f.total, l)],
      rows: [
        [T(l, '인지대 (파산 + 면책)', 'Stamp duty (bankruptcy + discharge)'), won(f.inji, l)],
        [T(l, `파산 송달료 (${num(B.songdalBase, l)}회분 + ${num(n, l)}곳 × ${num(B.songdalPerCreditorPasan, l)}회분)`, `Bankruptcy service fees (${num(B.songdalBase, l)} rounds + ${num(n, l)} × ${num(B.songdalPerCreditorPasan, l)})`), won(f.songdalP, l)],
        [T(l, `면책 송달료 (${num(B.songdalBase, l)}회분 + ${num(n, l)}곳 × ${num(B.songdalPerCreditorMyeonchaek, l)}회분)`, `Discharge service fees (${num(B.songdalBase, l)} rounds + ${num(n, l)} × ${num(B.songdalPerCreditorMyeonchaek, l)})`), won(f.songdalM, l)],
        [T(l, '파산관재인 예납금 (재산이 있을 때만)', 'Trustee deposit (only if you have assets)'), T(l, `사건별 결정, 보통 최대 ${man(B.depositMax, l)}`, `Set per case, usually up to ${won(B.depositMax, l)}`)],
      ],
      note: T(l, `송달료 1회분 ${won(P.court.songdal.unit, l)} (2026. 7. 1.부터) 기준이며, 쓰고 남은 송달료는 돌려받습니다. 근거: 민사소송 등 인지법 제9조, 송달료규칙, 개인파산예규 제2조의4.`, `Based on ₩${num(P.court.songdal.unit, l)} per service round since 1 July 2026; unused service fees are refunded. Basis: Civil Litigation Stamp Act art. 9, Supreme Court service-fee rules and bankruptcy practice rule art. 2-4.`),
    };
  },
});
