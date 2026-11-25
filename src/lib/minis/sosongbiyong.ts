import { P } from '../engine/params';
import { courtCost, instance, lawyerFeeCap, type Proc } from '../engine/court';
import { T, won, man, num, yesNo, U, type L } from './_kit';

/** Frais d'un procès civil à avancer au tribunal (인지대 + 송달료) et plafond des honoraires d'avocat
 *  remboursables au gagnant (변호사보수 산입 한도). */
const ETAPES = ['first', 'hangso', 'sango', 'jigeup', 'jojeong'] as const;
export default (l: L) => ({
  title: T(l, '소송 걸 때 법원에 내는 돈 (소송비용 계산기)', 'Korean court cost calculator: stamp and service fees'),
  cta: T(l, '변호사 비용까지 계산하기', 'Work out lawyer fees too'),
  exemple: (v: Record<string, number>) => T(l, `예시: 소가 ${num(v.soga / 10000, l)}만 원, 당사자 ${num(v.parties, l)}명, 첫 재판(1심), 종이 소장`, `Example for a ₩${num(v.soga, l)} claim, ${num(v.parties, l)} parties, paper filing at first instance`),
  inputs: [
    { id: 'soga', label: T(l, '받을 돈 (빌려준 돈·못 받은 돈 = 소가)', 'Amount claimed'), def: 20_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '2,000만 원은 예시입니다. 내 금액으로 바꾸세요', 'The figure shown is an example: enter your own') },
    { id: 'etape', label: T(l, '어떻게 청구하나요?', 'How are you claiming?'), def: 0, options: [
      { value: '0', label: T(l, '법원에 소송 내기 (처음 내는 경우)', 'First-instance lawsuit') },
      { value: '1', label: T(l, '항소 (2심)', 'Appeal (2nd instance)') },
      { value: '2', label: T(l, '상고 (대법원)', 'Supreme Court appeal') },
      { value: '3', label: T(l, '지급명령 신청', 'Payment order') },
      { value: '4', label: T(l, '민사조정 신청', 'Civil conciliation') }] },
    { id: 'parties', label: T(l, '사람 수 (나 + 상대방)', 'Number of parties (both sides)'), def: 2, max: 50, avance: true },
    { id: 'efile', label: T(l, '인터넷(전자소송)으로 내나요? 공동인증서로 집에서 내면 인지대 10% 할인', 'Filing online (e-court)? 10% off the stamp'), def: 0, options: yesNo(l), help: T(l, "잘 모르면 '아니요' 그대로 두세요", 'If unsure, leave it on no') },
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
        [T(l, `송달료: 법원이 서류 보내는 우편비 (${num(c.rounds, l)}번 보낼 돈 × ${num(Math.max(1, Math.round(parties)), l)}명, 남으면 돌려받음)`, `Service fees (${num(c.rounds, l)} rounds × ${num(Math.max(1, Math.round(parties)), l)} parties)`), won(c.songdal, l)],
        [T(l, '사건 구분', 'Case type'), instLabel],
        [T(l, '같은 돈, 다른 방법', 'Same claim, other routes'), T(l, `지급명령 ${won(j.total, l)} · 민사조정 ${won(courtCost(soga, 'jojeong', parties, efile === 1).total, l)}`, `Payment order ${won(j.total, l)} · conciliation ${won(courtCost(soga, 'jojeong', parties, efile === 1).total, l)}`)],
        [T(l, '준비물', 'What to prepare'), T(l, '이체 내역, 차용증, \'갚겠다\'는 문자나 카톡', 'Transfer records, an IOU, messages promising to repay')],
        [T(l, '이기면', 'If you win'), T(l, `${won(c.total, l)}은 상대방이 물어줍니다`, `the other side repays the ${won(c.total, l)}`)],
        [T(l, '지면', 'If you lose'), T(l, `상대가 변호사를 썼다면 그 비용을 첫 재판(1심)과 항소심(2심)에서 각각 최대 ${man(cap, l)}까지 물어줄 수 있습니다. 상대가 변호사 없이 했다면 0원입니다`, `you may repay their lawyer up to the legal cap of ${won(cap, l)} per instance`)],
      ] as [string, string][],
      go: e === 'first' ? [T(l, `차용증·이체 내역이 있고 상대가 '안 빌렸다'고 우기지 않을 것 같다면: 지급명령 ${won(j.total, l)} → 지급명령으로 계산하기`, `If the debtor does not dispute the debt, a payment order costs ${won(j.total, l)}: work it out`), T(l, '/ko/jigeup-myeongnyeong/', '/en/payment-order/')] as [string, string] : undefined,
      note: T(l, `송달료 1회분 ${num(P.court.songdal.unit, l)}원 (2026. 7. 1.부터). 남은 송달료는 사건이 끝나면 돌려받습니다. 변호사비 상한은 재판 단계(1심·2심·3심)마다 따로 적용됩니다.`, `One service round costs ₩${num(P.court.songdal.unit, l)} since 1 July 2026; unused service fees are refunded when the case ends. The lawyer-fee cap applies at each instance.`),
    };
  },
});
