import { P } from '../engine/params';
import { courtCost, instance, lawyerFeeCap, type Proc } from '../engine/court';
import { T, won, num, yesNo, U, type L } from './_kit';

/** Frais d'un procès civil à avancer au tribunal (인지대 + 송달료) et plafond des honoraires d'avocat
 *  remboursables au gagnant (변호사보수 산입 한도). */
const ETAPES = ['first', 'hangso', 'sango', 'jigeup', 'jojeong'] as const;
export default (l: L) => ({
  title: T(l, '소송비용 계산기: 인지대·송달료', 'Korean court cost calculator: stamp and service fees'),
  cta: T(l, '변호사 비용까지 계산하기', 'Work out lawyer fees too'),
  exemple: (v: Record<string, number>) => T(l, `예시: 소가 ${num(v.soga / 10000, l)}만 원, 당사자 ${num(v.parties, l)}명, 1심 종이 소장`, `Example for a ₩${num(v.soga, l)} claim, ${num(v.parties, l)} parties, paper filing at first instance`),
  inputs: [
    { id: 'soga', label: T(l, '청구 금액 (소가)', 'Amount claimed'), def: 20_000_000, unit: U(l), max: 10_000_000_000 },
    { id: 'etape', label: T(l, '어떻게 청구하나요?', 'How are you claiming?'), def: 0, options: [
      { value: '0', label: T(l, '1심 소송 (소장)', 'First-instance lawsuit') },
      { value: '1', label: T(l, '항소 (2심)', 'Appeal (2nd instance)') },
      { value: '2', label: T(l, '상고 (대법원)', 'Supreme Court appeal') },
      { value: '3', label: T(l, '지급명령 신청', 'Payment order') },
      { value: '4', label: T(l, '민사조정 신청', 'Civil conciliation') }] },
    { id: 'parties', label: T(l, '당사자 수 (원고 + 피고)', 'Number of parties (both sides)'), def: 2, max: 50, avance: true },
    { id: 'efile', label: T(l, '전자소송으로 접수', 'Filed online (e-court)'), def: 0, options: yesNo(l), avance: true },
  ],
  run: ({ soga, etape, parties, efile }: Record<string, number>) => {
    const e = ETAPES[etape] ?? 'first';
    const inst = instance(soga);
    const proc: Proc = e === 'first' ? inst : e;
    const c = courtCost(soga, proc, parties, efile === 1);
    const instLabel = { soaek: T(l, '소액사건 (3,000만 원 이하)', 'Small claim (up to ₩30 million)'), dandok: T(l, '단독 사건', 'Single-judge case'), hapui: T(l, '합의 사건 (5억 원 초과)', 'Three-judge panel (over ₩500 million)') }[inst];
    const cap = lawyerFeeCap(soga);
    const j = courtCost(soga, 'jigeup', parties, efile === 1);
    return {
      head: [T(l, '법원에 먼저 내는 돈', 'Paid to the court up front'), won(c.total, l)] as [string, string],
      rows: [
        [T(l, '인지대', 'Stamp duty (inji)'), won(c.inji, l)],
        [T(l, `송달료 (${num(c.rounds, l)}회분 × ${num(Math.max(1, Math.round(parties)), l)}명)`, `Service fees (${num(c.rounds, l)} rounds × ${num(Math.max(1, Math.round(parties)), l)} parties)`), won(c.songdal, l)],
        [T(l, '사건 구분', 'Case type'), instLabel],
        [T(l, '이기면 이 비용은 상대방 부담. 지면 상대방 변호사비를 최대', 'If you win, the other side repays these costs. If you lose, you may repay their lawyer up to'), won(cap, l)],
      ] as [string, string][],
      go: e === 'first' ? [T(l, `상대방이 빚을 인정한다면 지급명령은 ${won(j.total, l)}: 지급명령으로 계산하기`, `If the debtor does not dispute the debt, a payment order costs ${won(j.total, l)}: work it out`), T(l, '/ko/jigeup-myeongnyeong/', '/en/payment-order/')] as [string, string] : undefined,
      note: T(l, `송달료 1회분 ${num(P.court.songdal.unit, l)}원 (2026. 7. 1.부터). 남은 송달료는 사건이 끝나면 돌려받습니다. 변호사비 상한은 심급마다 따로 적용됩니다.`, `One service round costs ₩${num(P.court.songdal.unit, l)} since 1 July 2026; unused service fees are refunded when the case ends. The lawyer-fee cap applies at each instance.`),
    };
  },
});
