import { P } from '../engine/params';
import { courtCost, instance, type Proc } from '../engine/court';
import { T, won, num, yesNo, U, type L } from './_kit';

/** Accueil = orientation (tour 8 : il recoupait le calculateur 민사소송) : quelle voie pour réclamer, et ce qu'on avance
 *  au tribunal (인지대 + 송달료) pour chacune. Le coût total selon l'issue (honoraires, intérêts) est sur 민사소송. */
const ETAPES = ['jigeup', 'first', 'jojeong', 'hangso', 'sango'] as const;
export default (l: L) => ({
  title: T(l, '돈 받는 방법 고르기: 지급명령·소송·조정 비용 비교 (소송비용 계산기)', 'Which way to claim: payment order, lawsuit or conciliation compared (court cost calculator)'),
  cta: '',
  exemple: (v: Record<string, number>) => T(l, `예시: 받을 돈 ${num(v.soga / 10000, l)}만 원, 갚을 사람 ${num(v.debiteurs, l)}명, 종이 서류`, `Example for a ₩${num(v.soga, l)} claim, ${num(v.debiteurs, l)} debtor(s), paper filing`),
  inputs: [
    { id: 'soga', label: T(l, '받을 돈 (빌려준 돈·못 받은 돈 = 소가)', 'Amount claimed'), def: P.exemple.valeurs.soga, unit: U(l), max: 10_000_000_000, help: T(l, '원금만 넣습니다. 이자는 함께 청구해도 여기에 넣지 않습니다', 'Principal only: interest can be claimed too, but is not counted here') },
    { id: 'etape', label: T(l, '지금 상황은?', 'Where are you?'), def: 0, options: [
      { value: '0', label: T(l, '상대가 빚을 인정할 것 같다 (차용증·이체 내역·카톡 있음)', 'Debtor will not dispute it') },
      { value: '1', label: T(l, '상대가 "안 빌렸다"고 다툴 것 같다', 'Debtor will dispute it') },
      { value: '2', label: T(l, '법원에서 만나 대화로 풀고 싶다', 'Settle it through the court') },
      { value: '3', label: T(l, '첫 재판(1심)에서 져서 항소하려 한다', 'Appeal a first ruling') },
      { value: '4', label: T(l, '항소심(2심)에서 져서 대법원에 상고하려 한다', 'Supreme Court appeal') }] },
    // Tour 11 : même libellé qu'au 지급명령 (« 사람 수 (나 + 상대방) » contre « 돈을 갚을 사람 수 (나는 빼고) ») ; parties = debiteurs + moi.
    { id: 'debiteurs', label: T(l, '돈을 갚을 사람 수 (나는 빼고)', 'Number of debtors (not counting you)'), def: 1, max: 50, avance: true, help: T(l, '연대보증인도 채무자 1명으로 셉니다', 'A joint guarantor counts as one more debtor') },
    { id: 'efile', label: T(l, '인터넷(전자소송)으로 내나요? 공동인증서로 집에서 내면 인지대 10% 할인', 'Filing online (e-court)? 10% off the stamp'), def: 0, options: yesNo(l), avance: true, help: T(l, "잘 모르면 '아니요' 그대로 두세요", 'If unsure, leave it on no') },
  ],
  run: ({ soga, etape, debiteurs, efile }: Record<string, number>) => {
    const parties = Math.max(1, Math.round(debiteurs)) + 1;
    const e = ETAPES[etape] ?? 'jigeup';
    const inst = instance(soga);
    const cout = (p: Proc) => courtCost(soga, p, parties, efile === 1);
    const c = cout(e === 'first' ? inst : e);
    const nom = { jigeup: T(l, '지급명령', 'Payment order'), first: T(l, '소송 (첫 재판·1심)', 'Lawsuit (first instance)'), jojeong: T(l, '민사조정', 'Civil conciliation'), hangso: T(l, '항소 (2심)', 'Appeal'), sango: T(l, '상고 (대법원)', 'Supreme Court appeal') }[e];
    const instLabel = { soaek: T(l, '소액사건 (3,000만 원 이하)', 'Small claim (up to ₩30 million)'), dandok: T(l, '단독 사건', 'Single-judge case'), hapui: T(l, '합의 사건 (5억 원 초과)', 'Three-judge panel (over ₩500 million)') }[inst];
    const pourquoi = { jigeup: T(l, '법원에 가지 않고 서류만으로 끝나 빠르고, 소송보다 쌉니다. 상대가 2주 안에 이의하면 소송으로 넘어갑니다', 'No hearing, fast and cheaper than a lawsuit; if the debtor objects within 2 weeks it becomes a lawsuit'), first: T(l, '상대가 다투면 판사가 판결로 정합니다', 'A judge decides if the debtor disputes the claim'), jojeong: T(l, '법원에서 상대와 만나 합의합니다. 소송보다 싸지만, 합의가 안 되면 소송으로 넘어갑니다', 'Cheaper and faster than a lawsuit, but goes to court if no agreement'), hangso: T(l, '인지대가 첫 재판의 1.5배입니다', 'The stamp is 1.5 times the first-instance stamp'), sango: T(l, '인지대가 첫 재판의 2배입니다', 'The stamp is twice the first-instance stamp') }[e];
    const premier = etape <= 2;
    return {
      head: [T(l, `${nom}: 법원에 먼저 내는 돈`, `${nom}: paid to the court up front`), won(c.total, l)] as [string, string],
      rows: [
        [T(l, '왜 이 방법', 'Why this route'), pourquoi],
        [T(l, '인지대', 'Stamp duty (inji)'), won(c.inji, l)],
        [T(l, `송달료: 법원이 서류 보내는 우편비 (${num(c.rounds, l)}번 × ${num(Math.max(1, Math.round(parties)), l)}명, 나 포함, 남으면 돌려받음)`, `Service fees (${num(c.rounds, l)} rounds × ${num(Math.max(1, Math.round(parties)), l)} parties incl. you)`), won(c.songdal, l)],
        ...(premier ? [[T(l, '세 방법 비교', 'The three routes compared'), T(l, `지급명령 ${won(cout('jigeup').total, l)} · 소송 ${won(cout(inst).total, l)} · 민사조정 ${won(cout('jojeong').total, l)}`, `Payment order ${won(cout('jigeup').total, l)} · lawsuit ${won(cout(inst).total, l)} · conciliation ${won(cout('jojeong').total, l)}`)] as [string, string]] : []),
        [T(l, '사건 구분', 'Case type'), instLabel],
      ] as [string, string][],
      go: e === 'jigeup'
        ? [T(l, '지급명령 신청 방법과 비용 자세히 →', 'How to apply for a payment order →'), T(l, '/ko/jigeup-myeongnyeong/', '/en/payment-order/')] as [string, string]
        : [T(l, '이기면·지면 총 얼마? 변호사비·이자까지 자세히 계산 →', 'Win or lose: total cost with lawyer fees and interest →'), T(l, '/ko/minsa-sosong/', '/en/civil-lawsuit-cost/')] as [string, string],
      note: T(l, `송달료 1회분 ${num(P.court.songdal.unit, l)}원 (2026. 7. 1.부터). 남은 송달료는 사건이 끝나면 돌려받습니다. 이기면 이 돈은 상대방이 물어줍니다.`, `One service round costs ₩${num(P.court.songdal.unit, l)} since 1 July 2026; unused service fees are refunded when the case ends. If you win, the other side repays them.`),
    };
  },
});
