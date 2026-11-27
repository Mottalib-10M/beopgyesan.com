/**
 * Honoraires d'avocat : 착수금 / 성공보수 libres (aucun barème légal, aucune estimation chiffrée ici),
 * plafond remboursable par instance (M.lawyerFeeCap), 1/2 si non contesté, 성공보수 pénal nul (2015다200111).
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan, formatWon } from '../../lib/format';

const C = P.court;
const SOGAS = [5_000_000, 20_000_000, 70_000_000, 150_000_000, 400_000_000, 1_000_000_000];
/** Tranches du barème (규칙 별표) : borne basse, plafond cumulé à cette borne, taux marginal. */
const tranches = (h: Helpers) => {
  let prev = 0;
  return C.lawyerFee.map((t) => {
    const r = { from: prev, to: t.upTo, base: h.M.lawyerFeeCap(prev || 1), rate: t.rate };
    prev = t.upTo ?? prev;
    return r;
  });
};
const rate = (h: Helpers, x: number) => h.pct(x, x < 0.01 ? 1 : 0);

export default defineGuide({
  id: 'byeonhosa-biyong',
  group: 'proces',
  order: 4,
  mini: 'byeonhosa',
  related: ['minsa-sosong', 'jigeup-myeongnyeong', 'naeyong-jeungmyeong', 'apryu'],
  sources: ['lawyerFee', 'minso109', 'minso110', 'minso98', 'minso128', 'soaek'],
  ko: {
    slug: 'byeonhosa-biyong',
    nav: '변호사 비용',
    card: '착수금·성공보수의 구조와, 소송에서 졌을 때 물어주는 변호사비 한도를 심급별로 계산합니다.',
    title: '변호사 비용 2026: 착수금·성공보수와 소송비용 산입 한도',
    description: `변호사 비용 2026: 착수금과 성공보수는 계약으로 정하지만, 소송비용으로 인정되는 변호사비는 심급마다 최저 ${formatMan(C.lawyerFeeMin, 'ko')}부터 소가별 한도가 있습니다.`,
    h1: '변호사 비용 2026: 수임료 구조와 돌려받는 한도',
    intro: (h) => `변호사 수임료에는 법정 요금표가 없고 계약으로 정합니다. 다만 소송에서 진 사람이 물어주는 변호사비는 대법원규칙의 한도로 묶입니다. <!--ex-->소가 ${h.man(50_000_000)}이면 심급마다 ${h.won(h.M.lawyerFeeCap(50_000_000))}까지입니다.<!--/ex-->`,
    resume: (h) => `변호사 보수에는 법으로 정한 요금표가 없습니다. 의뢰인과 변호사가 사건을 맡길 때 내는 착수금, 결과에 따라 주는 성공보수, 시간 단위 보수 등을 계약으로 정하므로, 어떤 금액이든 사무실마다 다른 견적일 뿐입니다. 법이 숫자를 정하는 곳은 소송에서 진 쪽이 이긴 쪽의 변호사비를 얼마까지 물어주느냐입니다. 변호사보수의 소송비용 산입에 관한 규칙 제3조와 별표는 소가에 따라 누진으로 한도를 정하는데, 소가 ${h.man(3_000_000)} 이하는 ${h.won(C.lawyerFeeMin)}, ${h.man(50_000_000)}이면 ${h.won(h.M.lawyerFeeCap(50_000_000))}, ${h.man(100_000_000)}이면 ${h.won(h.M.lawyerFeeCap(100_000_000))}입니다. 이 한도는 1심(첫 재판), 항소심, 상고심마다 따로 적용되고, 계약으로 지급했거나 지급할 금액보다 많을 수는 없습니다. 피고가 다투지 않아 무변론이나 자백으로 끝난 사건은 한도의 ${h.pct(C.lawyerFeeHalfCases, 0)}만 인정됩니다(같은 규칙 제5조). 형사사건의 성공보수 약정은 대법원 2015. 7. 23. 선고 2015다200111 전원합의체 판결 이후 사회질서에 반해 무효입니다.`,
    body: (h) => `
<h2>수임료는 어떻게 이루어지나: 착수금, 성공보수, 시간제</h2>
<p>변호사와 맺는 위임계약에서 보수는 보통 세 가지 방식으로 정합니다.</p>
<ul>
<li><strong>착수금:</strong> 사건을 맡길 때 먼저 내는 돈입니다. 결과와 상관없이 일을 시작하는 대가이므로, 지더라도 원칙적으로 돌려받지 못합니다. 중간에 해임하면 처리한 일의 정도에 따라 일부 반환을 다툴 수 있습니다.</li>
<li><strong>성공보수:</strong> 이기거나 목표한 결과를 얻었을 때 주는 돈입니다. 받은 금액의 몇 퍼센트처럼 비율로 정하거나 고정액으로 정합니다. 무엇을 '성공'으로 볼지(일부 승소, 조정, 화해)를 계약서에 적어 두어야 다툼이 줄어듭니다.</li>
<li><strong>시간제:</strong> 기업 사건이나 자문에서 많이 쓰며, 변호사가 일한 시간에 시간당 단가를 곱합니다.</li>
</ul>
<p>이 금액들에는 법정 기준표가 없습니다. 인터넷에서 보이는 "보통 얼마"라는 숫자는 사무실마다 다른 견적을 모은 추정치일 뿐이고, 사건의 난이도와 소가, 지역에 따라 크게 달라집니다. 계약서에는 착수금과 성공보수 외에 인지대·송달료 같은 실비를 누가 내는지, 부가가치세가 따로인지, 항소심도 포함되는지를 적어 두십시오.</p>

<h2>형사사건 성공보수는 무효입니다</h2>
<p>대법원은 2015. 7. 23. 선고 2015다200111 전원합의체 판결에서 형사사건의 성공보수 약정이 민법 제103조의 선량한 풍속 기타 사회질서에 위배되어 무효라고 판단했습니다. 석방, 불기소, 집행유예 같은 수사·재판 결과를 돈과 연결하면 사법의 공정성에 대한 신뢰를 해친다는 이유입니다. 이 판결 이후에 맺은 형사 성공보수 약정은 효력이 없으므로, 변호사가 결과에 따른 추가 보수를 요구해도 지급 의무가 없습니다. 형사사건의 착수금은 이 판결과 상관없이 정할 수 있습니다.</p>
<p>민사사건의 성공보수는 유효합니다. 다만 대법원은 2018. 5. 17. 선고 2016다35833 전원합의체 판결에서, 약정한 보수가 사건의 경과와 난이도 등에 비추어 부당하게 과다하면 신의성실의 원칙에 따라 적당한 범위로 줄일 수 있다는 기존 입장을 유지했습니다.</p>

<h2>지면 물어주는 변호사비: 산입 한도 계산법</h2>
<p>소송에서 진 쪽은 이긴 쪽이 쓴 변호사 보수를 소송비용으로 부담합니다(${h.src('minso109', '민사소송법 제109조')}). 그 금액은 실제 수임료가 아니라 ${h.src('lawyerFee', '변호사보수의 소송비용 산입에 관한 규칙 제3조와 별표')}의 한도 안에서 정해집니다. 한도는 소득세처럼 구간마다 다른 비율을 누적하는 방식입니다.</p>
${h.table(['소가 구간', '구간 시작점의 한도', '구간 안에서 더하는 비율'], tranches(h).map((t) => [
  t.to === null ? `${h.man(t.from)} 초과` : t.from === 0 ? `${h.man(t.to)} 이하` : `${h.man(t.from)} 초과 ${h.man(t.to)} 이하`,
  h.won(t.base),
  t.from === 0 ? `최저 ${h.man(C.lawyerFeeMin)}` : `초과분 × ${rate(h, t.rate)}`,
]), '변호사보수의 소송비용 산입에 관한 규칙 별표. 첫 구간은 소가와 상관없이 최저 금액입니다.', ['l', 'r', 'r'])}
<p>같은 규칙에 따라 계산한 한도를 소가별로 보면 다음과 같습니다. 세 심급 합계는 1심, 항소심, 상고심을 같은 소가로 모두 거쳤다고 가정한 최대치입니다.</p>
${h.table(['소가', '심급마다 한도', '세 심급 합계', '다툼 없는 1심'], SOGAS.map((s) => {
  const cap = h.M.lawyerFeeCap(s);
  return [h.man(s), h.won(cap), h.won(cap * 3), h.won(cap * C.lawyerFeeHalfCases)];
}), '이 페이지 계산기와 같은 엔진으로 계산했습니다.', ['l', 'r', 'r', 'r'])}

<h2>한도가 줄거나 늘어나는 경우</h2>
<ul>
<li><strong>계약한 금액이 상한:</strong> 한도는 보수계약에 따라 지급했거나 지급할 금액의 범위 안에서만 적용됩니다(규칙 제3조). 이긴 쪽의 계약 금액이 한도보다 적으면 그 금액까지만 인정됩니다.</li>
<li><strong>다툼 없는 사건:</strong> 피고가 자백하거나 답변서를 내지 않아 무변론으로 판결한 사건 등은 한도의 ${h.pct(C.lawyerFeeHalfCases, 0)}입니다(규칙 제5조).</li>
<li><strong>법원의 조정:</strong> 사건의 난이도와 변호사가 들인 노력을 보고 법원이 한도를 줄이거나, 신청을 받아 일정 범위에서 늘릴 수 있습니다(규칙 제6조).</li>
<li><strong>항소·상고:</strong> 상소심의 소가는 불복한 금액이므로, 일부만 다투면 그 심급의 한도도 작아집니다.</li>
</ul>
<p>인정된 변호사비는 저절로 받는 돈이 아닙니다. 판결 뒤 소송비용액 확정 신청을 해야 금액이 정해집니다(${h.src('minso110', '민사소송법 제110조')}). 승패에 따른 전체 손익은 ${h.a('minsa-sosong', '민사소송 총비용 계산')}에서 한 번에 볼 수 있습니다.</p>

<h2>변호사 없이 하거나 비용을 줄이는 길</h2>
<ul>
<li><strong>소액사건:</strong> 소가 ${h.man(C.smallClaimsMax)} 이하 사건은 당사자의 배우자, 직계혈족, 형제자매가 법원 허가 없이 소송대리인이 될 수 있습니다(소액사건심판법 제8조, ${h.src('soaek', '소액사건 범위')}).</li>
<li><strong>지급명령:</strong> 상대방이 다투지 않을 돈 문제는 ${h.a('jigeup-myeongnyeong', '지급명령')}으로 혼자서도 진행할 수 있습니다.</li>
<li><strong>소송구조:</strong> 비용을 낼 형편이 안 되면 법원에 소송구조를 신청해 변호사 보수의 지급 유예를 받을 수 있습니다(${h.src('minso128', '민사소송법 제128조')}).</li>
<li><strong>형사 피고인:</strong> 구속되었거나 일정한 사유가 있으면 법원이 국선변호인을 붙여 줍니다(형사소송법 제33조).</li>
</ul>

<h2>이 계산기가 하지 않는 것</h2>
<p>계산기는 법이 정한 산입 한도만 계산합니다. 변호사에게 실제로 얼마를 줄지는 계약의 문제라 숫자를 제시하지 않습니다. 가압류·가처분 사건의 별도 기준, 법원의 감액·증액 결정, 여러 피고에게 나누어 부담시키는 경우는 반영하지 않았습니다. 이 사이트는 법률사무소가 아니며 변호사를 소개하지 않습니다.</p>`,
    faqs: (h) => [
      { q: '변호사 착수금은 보통 얼마인가요?', a: `법으로 정한 금액은 없습니다. 착수금은 변호사와 의뢰인이 사건의 난이도, 소가, 예상 기간을 보고 계약으로 정하므로 사무실마다 견적이 다릅니다. 인터넷의 평균 금액은 추정치일 뿐입니다. 두세 곳에서 견적을 받아 착수금, 성공보수, 실비, 부가가치세 포함 여부를 비교하십시오. 계약서에 항소심 포함 여부와 중도 해지 때 정산 방법도 적어 두는 것이 좋습니다.` },
      { q: '변호사 성공보수를 형사사건에서 약정해도 되나요?', a: `형사사건의 성공보수 약정은 대법원 2015. 7. 23. 선고 2015다200111 전원합의체 판결 이후 민법 제103조에 따라 무효입니다. 석방이나 불기소 같은 결과에 돈을 거는 약정이어서, 맺었더라도 지급할 의무가 없습니다. 착수금은 형사사건에서도 정할 수 있습니다. 민사사건의 성공보수 약정은 이 판결과 상관없이 유효합니다.` },
      { q: '변호사비 소송비용 한도는 1심, 2심 따로 계산하나요?', a: `그렇습니다. 산입 한도는 심급마다 따로 적용됩니다. 소가 ${h.man(50_000_000)}이면 1심, 항소심, 상고심에서 각각 ${h.won(h.M.lawyerFeeCap(50_000_000))}까지이고, 세 심급을 모두 지면 최대 ${h.won(h.M.lawyerFeeCap(50_000_000) * 3)}입니다. 상소심의 소가는 불복한 금액입니다. 그래서 일부만 항소하면 항소심 한도는 1심보다 작아집니다. 다툼 없이 끝난 1심은 한도의 절반입니다.` },
      { q: '변호사 수임료가 한도보다 적으면 얼마를 받나요?', a: `실제로 낸 금액까지만 받습니다. 한도는 최대치일 뿐이어서, 소가 ${h.man(100_000_000)} 사건의 한도가 ${h.won(h.M.lawyerFeeCap(100_000_000))}라도 수임료로 그보다 적게 냈다면 그 금액이 소송비용이 됩니다. 송금 내역과 계약서로 낸 금액을 증명합니다. 계약상 지급할 성공보수도 그 범위 안에서 함께 따질 수 있으며, 법원은 사건의 난이도를 보고 금액을 줄일 수도 있습니다.` },
      { q: '변호사 없이 소액소송을 하면 가족이 대신할 수 있나요?', a: `소가 ${h.man(C.smallClaimsMax)} 이하 소액사건에서는 배우자, 직계혈족, 형제자매가 법원 허가 없이 소송대리인이 될 수 있습니다(소액사건심판법 제8조). 가족관계증명서와 위임장을 내면 됩니다. 이 경우 변호사 보수가 없으므로 이겨도 받을 변호사비는 없습니다. 소액사건이 아니면 원칙적으로 변호사만 대리할 수 있습니다.` },
    ],
  },
  en: {
    slug: 'lawyer-fees',
    nav: 'Lawyer fees',
    card: 'How Korean lawyers charge, and the cap on lawyer fees a loser repays at each instance.',
    title: 'Lawyer fees Korea 2026: retainer, success fee and fee cap',
    description: `Lawyer fees Korea 2026: retainers and success fees are set by contract, but the fee a loser repays is capped at each instance by court rules, from ${formatWon(C.lawyerFeeMin, 'en')}.`,
    h1: 'Lawyer fees Korea 2026: how fees work and what you can recover',
    intro: (h) => `Korean lawyer fees have no official price list; they are agreed by contract. What a losing party repays is capped by Supreme Court rules. <!--ex-->On a ${h.won(50_000_000)} claim, the cap is ${h.won(h.M.lawyerFeeCap(50_000_000))} per instance.<!--/ex-->`,
    resume: (h) => `Korean law sets no price list for lawyers. Client and lawyer agree in a contract on a retainer (chaksugeum, 착수금) paid up front, a success fee (seonggong bosu, 성공보수) paid on a good result, or hourly billing, so any figure you see is one office's estimate. The law steps in only on how much of the winner's lawyer fee the loser must repay. Article 3 of the Rules on lawyer fees as litigation costs and its table set a progressive cap by the amount claimed: ${h.won(C.lawyerFeeMin)} for claims up to ${h.won(3_000_000)}, ${h.won(h.M.lawyerFeeCap(50_000_000))} for ${h.won(50_000_000)}, and ${h.won(h.M.lawyerFeeCap(100_000_000))} for ${h.won(100_000_000)}. The cap applies separately at first instance, on appeal and at the Supreme Court, and never exceeds the fee paid or payable under the contract. Where the defendant did not contest and judgment followed a confession or no defence, only ${h.pct(C.lawyerFeeHalfCases, 0)} of the cap counts (art. 5). In criminal cases, success-fee agreements are void as against public order since the Supreme Court en banc ruling of 23 July 2015, case 2015Da200111.`,
    body: (h) => `
<h2>How lawyers charge: retainer, success fee, hourly</h2>
<p>A Korean engagement agreement usually prices the work in one of three ways.</p>
<ul>
<li><strong>Retainer (착수금):</strong> paid when the lawyer takes the case. It pays for starting the work, so as a rule it is not refunded if you lose. If you dismiss the lawyer midway, you can argue for a partial refund depending on how much work was done.</li>
<li><strong>Success fee (성공보수):</strong> paid if you win or reach an agreed result, as a percentage of what you recover or a fixed sum. Write down what counts as success (partial win, mediation, settlement) to avoid a later dispute.</li>
<li><strong>Hourly billing:</strong> common for corporate work and advice; hours worked times an hourly rate.</li>
</ul>
<p>None of these has a legal scale. Figures quoted online as "typical" are estimates collected from different offices, and they move a lot with difficulty, claim size and city. Your contract should also say who pays court fees and other expenses, whether VAT is included, and whether an appeal is covered.</p>

<h2>Success fees in criminal cases are void</h2>
<p>In its en banc judgment of 23 July 2015 (case 2015Da200111), the Supreme Court held that success-fee agreements in criminal cases breach good morals and public order under article 103 of the Civil Act and are void. Tying money to outcomes such as release, a decision not to prosecute or a suspended sentence undermines trust in the fairness of justice. Criminal success-fee agreements made after that judgment have no effect: you owe nothing extra even if the lawyer asks. A retainer in a criminal case is unaffected.</p>
<p>Success fees in civil cases remain valid. In its en banc judgment of 17 May 2018 (case 2016Da35833), the Supreme Court confirmed that a court may still reduce an agreed fee to a reasonable level under the good-faith principle if it is unreasonably excessive given the course and difficulty of the case.</p>

<h2>What a loser repays: the recoverable cap</h2>
<p>The losing party bears the winner's lawyer fee as part of litigation costs (${h.src('minso109', 'Civil Procedure Act, art. 109')}). The amount is not the real fee but a figure within the cap set by ${h.src('lawyerFee', 'article 3 of the Rules on lawyer fees as litigation costs and its table')}. Like income tax, the cap adds a different rate for each slice of the claim.</p>
${h.table(['Claim bracket', 'Cap at the start of the bracket', 'Rate added within it'], tranches(h).map((t) => [
  t.to === null ? `over ${h.won(t.from)}` : t.from === 0 ? `up to ${h.won(t.to)}` : `${h.won(t.from)} to ${h.won(t.to)}`,
  h.won(t.base),
  t.from === 0 ? `floor of ${h.won(C.lawyerFeeMin)}` : `excess × ${rate(h, t.rate)}`,
]), 'Table to the Rules on lawyer fees as litigation costs. The first bracket is a flat minimum.', ['l', 'r', 'r'])}
<p>Applied to typical claim sizes, the caps are as follows. The three-instance total assumes the same amount is fought through first instance, appeal and the Supreme Court.</p>
${h.table(['Amount claimed', 'Cap per instance', 'Three instances', 'Undisputed first instance'], SOGAS.map((s) => {
  const cap = h.M.lawyerFeeCap(s);
  return [h.won(s), h.won(cap), h.won(cap * 3), h.won(cap * C.lawyerFeeHalfCases)];
}), 'Computed by the same engine as the calculator above.', ['l', 'r', 'r', 'r'])}

<h2>When the cap shrinks or grows</h2>
<ul>
<li><strong>The contract is the ceiling:</strong> the cap applies only within the fee paid or payable under the engagement agreement (art. 3). If the winner's agreed fee is lower than the cap, only that amount counts.</li>
<li><strong>Undisputed cases:</strong> where the defendant confessed or filed no defence and judgment was given without a hearing, ${h.pct(C.lawyerFeeHalfCases, 0)} of the cap applies (art. 5).</li>
<li><strong>Court adjustment:</strong> the court may reduce the figure in view of the difficulty and the work done, or raise it within limits on application (art. 6).</li>
<li><strong>Appeals:</strong> the value on appeal is the part still disputed, so a partial appeal carries a smaller cap.</li>
</ul>
<p>The recoverable fee is not paid automatically. After judgment you apply to fix the costs (${h.src('minso110', 'Civil Procedure Act, art. 110')}). The full win-or-lose balance is on the ${h.a('minsa-sosong', 'total cost of a civil lawsuit')} page.</p>

<h2>Going without a lawyer, or paying less</h2>
<ul>
<li><strong>Small claims:</strong> for claims of ${h.won(C.smallClaimsMax)} or less, a spouse, direct relative or sibling may represent you without the court's permission (Small Claims Act, art. 8; ${h.src('soaek', 'small claims scope')}).</li>
<li><strong>Payment order:</strong> an undisputed debt can be pursued alone through a ${h.a('jigeup-myeongnyeong', 'payment order')}.</li>
<li><strong>Litigation aid:</strong> if you cannot afford the costs, the court can defer payment of a lawyer's fee under litigation aid (${h.src('minso128', 'Civil Procedure Act, art. 128')}).</li>
<li><strong>Criminal defendants:</strong> the court appoints a public defender (gukseon byeonhoin, 국선변호인) for detained defendants and in other listed situations (Criminal Procedure Act, art. 33).</li>
</ul>

<h2>What the calculator does not do</h2>
<p>It computes the legal cap only. What you pay your own lawyer is a matter of contract, so no figure is suggested. It ignores the separate rule for provisional attachment and injunction cases, court adjustments, and costs split among several defendants. This site is not a law firm and does not refer anyone to a lawyer.</p>`,
    faqs: (h) => [
      { q: 'Lawyer fees Korea: what is a normal retainer?', a: `There is no legal figure. The retainer is agreed between lawyer and client based on difficulty, claim size and expected length, so quotes differ by office and any online average is an estimate. Ask two or three offices and compare retainer, success fee, expenses and whether VAT is included.` },
      { q: 'Lawyer fees Korea: can a criminal lawyer charge a success fee?', a: `No. Since the Supreme Court en banc ruling of 23 July 2015 (2015Da200111), success-fee agreements in criminal cases are void under article 103 of the Civil Act. Even if you signed one, you owe nothing under it. A retainer remains allowed.` },
      { q: 'Lawyer fees Korea: is the cap counted separately for each instance?', a: `Yes. For a ${h.won(50_000_000)} claim the cap is ${h.won(h.M.lawyerFeeCap(50_000_000))} at first instance, again on appeal and again at the Supreme Court, so up to ${h.won(h.M.lawyerFeeCap(50_000_000) * 3)} if you lose at all three. On appeal, the value is the part still disputed.` },
      { q: 'Lawyer fees Korea: what if the winner paid less than the cap?', a: `Then only the amount actually paid counts. For a ${h.won(100_000_000)} claim the cap is ${h.won(h.M.lawyerFeeCap(100_000_000))}, but a winner who paid less recovers only that lower sum. Payment is proved with transfer records and the engagement agreement, and the court may still trim the figure for a simple case.` },
      { q: 'Lawyer fees Korea: can a family member handle my small claim?', a: `For claims of ${h.won(C.smallClaimsMax)} or less, a spouse, direct relative or sibling may act for you without the court's permission (Small Claims Act, art. 8), with a family relations certificate and a power of attorney. With no lawyer, there is no lawyer fee to recover if you win.` },
    ],
  },
});
