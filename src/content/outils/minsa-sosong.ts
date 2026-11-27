/**
 * Coût total d'un procès civil selon l'issue : gagner (on récupère frais + honoraires plafonnés), perdre (on paie
 * les siens + ceux de l'autre au plafond), intérêts de 12 % du 소송촉진법. Chiffres : h.P / h.M.
 * Les honoraires de l'exemple sont une hypothèse de lecture (donnée d'entrée), pas un barème.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatPercent } from '../../lib/format';

const C = P.court;
const SOGAS = [10_000_000, 30_000_000, 50_000_000, 100_000_000, 300_000_000];
const TAUX_KO = formatPercent(C.interest.litigation, 0, 'ko');
const TAUX_EN = formatPercent(C.interest.litigation, 0, 'en');
/** Un procès de 1re instance entre deux parties : frais de justice, plafond d'honoraires, intérêts d'un an. */
const issue = (h: Helpers, soga: number) => {
  const c = h.M.courtCost(soga, h.M.instance(soga), 2, false);
  const cap = h.M.lawyerFeeCap(soga);
  return { c, cap, an: h.M.interets(soga, C.interest.litigation, 365), anCivil: h.M.interets(soga, C.interest.civil, 365) };
};
/** Hypothèse de l'exemple : soga 5 000 만, honoraires convenus 500 만 (montant libre, donnée d'entrée). */
const EX = { soga: 50_000_000, fee: 5_000_000 };

export default defineGuide({
  id: 'minsa-sosong',
  group: 'proces',
  order: 3,
  mini: 'sosong',
  related: ['byeonhosa-biyong', 'jigeup-myeongnyeong', 'apryu', 'naeyong-jeungmyeong'],
  sources: ['minso98', 'minso109', 'minso110', 'lawyerFee', 'sochok3', 'minbeop379'],
  ko: {
    slug: 'minsa-sosong',
    nav: '소송 총비용 (이기면·지면)',
    card: `이겼을 때 돌려받는 돈과 졌을 때 물어줄 돈, 연 ${TAUX_KO} 지연이자까지 한 번에 계산합니다.`,
    title: '민사소송 비용 2026: 이기면 받고 지면 내는 돈 계산',
    description: `민사소송 비용 2026: 이기면 인지대·송달료와 변호사비 한도까지 돌려받고, 지면 상대방 변호사비까지 부담합니다. 소송촉진법 지연이자 연 ${TAUX_KO}도 계산합니다.`,
    h1: '민사소송 비용 2026: 이겼을 때와 졌을 때의 총비용',
    intro: (h) => {
      const e = issue(h, EX.soga);
      return `소가를 넣으면 지면 물어줄 돈과 이기면 돌려받는 돈이 바로 나옵니다. <!--ex-->소가 ${h.man(EX.soga)} 민사소송에서 지면 내 비용에 더해 상대방 변호사비로 최대 ${h.won(e.cap)}을 물어줄 수 있습니다. 이겨도 내 수임료 가운데 돌려받는 몫은 같은 한도 안입니다.<!--/ex-->`;
    },
    resume: (h) => {
      const e = issue(h, EX.soga);
      const back = Math.min(EX.fee, e.cap);
      return `민사소송의 비용은 판결로 진 쪽이 부담하는 것이 원칙입니다(민사소송법 제98조). 여기에는 인지대와 송달료, 증인·감정 비용, 그리고 변호사 보수 가운데 대법원규칙이 정한 한도 안의 금액이 들어갑니다(제109조, 변호사보수의 소송비용 산입에 관한 규칙 제3조). 그래서 이긴 사람도 자기 변호사에게 준 돈을 전부 돌려받지는 못하고, 진 사람도 상대방 수임료 전액이 아니라 한도까지만 물어줍니다. 소가 ${h.man(EX.soga)}인 1심(첫 재판) 소송에서 수임료로 ${h.man(EX.fee)}을 냈다고 가정하면, 이겼을 때 돌려받는 변호사비는 ${h.won(back)}이고 나머지 ${h.won(EX.fee - back)}은 내 몫으로 남습니다. 졌다면 내 비용에 더해 상대방 변호사비 최대 ${h.won(e.cap)}과 상대방이 낸 법원 비용을 부담합니다. 돈을 갚으라는 판결에서는 소장이 송달된 다음 날부터 연 ${h.pct(C.interest.litigation, 0)}의 지연이자가 붙을 수 있습니다(소송촉진 등에 관한 특례법 제3조). 비용은 판결 뒤 소송비용액 확정 신청으로 금액을 정해야 실제로 받을 수 있습니다(민사소송법 제110조).`;
    },
    body: (h) => `
<h2>판결은 민사소송 비용을 어떻게 나누나</h2>
<p>판결문 끝에는 "소송비용은 피고가 부담한다"처럼 누가 비용을 낼지가 적힙니다. 원칙은 진 쪽 부담입니다(${h.src('minso98', '민사소송법 제98조')}). 일부만 이긴 경우에는 법원이 사정을 보고 비율을 정합니다(민사소송법 제101조). 청구액의 70%가 인정되었다면 "소송비용 중 30%는 원고가, 나머지는 피고가 부담한다"는 식입니다. 법원에서 화해하면서 비용을 따로 정하지 않았다면 각자 낸 비용은 각자 부담합니다(민사소송법 제106조).</p>
<p>여기서 말하는 소송비용은 인지대, 송달료, 증인 여비, 감정료, 그리고 변호사 보수 중 일부입니다. 변호사 보수는 실제로 낸 금액이 아니라 ${h.src('lawyerFee', '변호사보수의 소송비용 산입에 관한 규칙')}이 정한 한도 안에서만 소송비용이 됩니다(${h.src('minso109', '민사소송법 제109조')}). 이 한도가 승패에 따른 손익을 크게 좌우합니다.</p>

<h2>이겼을 때: 돌려받는 것과 남는 것</h2>
<ul>
<li><strong>법원 비용:</strong> 내가 먼저 낸 인지대와 송달료는 상대방에게 받습니다. 쓰고 남은 송달료는 법원이 따로 돌려줍니다.</li>
<li><strong>변호사비:</strong> 내 수임료와 산입 한도 중 적은 금액만 받습니다. 수임료가 한도를 넘으면 넘는 부분은 내 몫입니다.</li>
<li><strong>지연이자:</strong> 돈을 갚으라는 판결이면 원금에 더해 이자를 받습니다. 아래 이자 항목을 보십시오.</li>
<li><strong>회수 위험:</strong> 판결은 받을 권리를 확인할 뿐입니다. 상대방이 갚지 않으면 월급이나 통장을 압류해야 하고, 재산이 없으면 결국 받지 못합니다. 압류 때 채무자에게 남겨야 하는 금액은 ${h.a('apryu', '압류금지 금액 계산')}에 있습니다.</li>
</ul>
<p>판결이 확정되어도 소송비용의 액수는 자동으로 정해지지 않습니다. 이긴 쪽이 1심 법원에 소송비용액 확정을 신청하고, 법원 사무관 등이 영수증과 계약서를 보고 금액을 정합니다(${h.src('minso110', '민사소송법 제110조')}). 이 결정이 있어야 비용에 대해서도 강제집행을 할 수 있습니다.</p>

<h2>졌을 때: 최대 얼마까지 부담하나</h2>
<p>진 쪽은 자기가 쓴 돈에 더해 상대방의 소송비용을 물어줍니다. 원고로 졌다면 내가 낸 인지대·송달료와 내 수임료는 돌려받지 못하고, 피고 쪽 변호사비를 한도 안에서 물어줍니다. 피고로 졌다면 원금과 이자를 갚는 것에 더해 원고가 낸 인지대·송달료와 원고 변호사비를 한도 안에서 부담합니다. 아래 표는 1심 한 번, 당사자 2명, 종이 소장 기준으로 계산기와 같은 엔진이 낸 값입니다.</p>
${h.table(['소가', '1심 법원 비용', '상대방 변호사비 한도', '원고로 지면 추가 부담', `1년 지연이자 (연 ${h.pct(C.interest.litigation, 0)})`], SOGAS.map((s) => {
  const e = issue(h, s);
  return [h.man(s), h.won(e.c.total), h.won(e.cap), h.won(e.c.total + e.cap), h.won(e.an)];
}), '내 변호사 수임료는 빼고 계산했습니다. 원고로 지면 추가 부담 = 내 법원 비용 + 상대방 변호사비 한도.', ['l', 'r', 'r', 'r', 'r'])}
<p>항소하거나 상고하면 이 계산이 심급마다 반복됩니다. 인지대는 항소 때 1심의 ${h.num(C.inji.multipliers.hangso, 1)}배, 상고 때 ${h.num(C.inji.multipliers.sango)}배로 늘고, 변호사비 한도도 심급마다 따로 적용됩니다. 세 심급을 모두 지면 물어줄 변호사비가 한도의 세 배까지 커질 수 있으므로, 상소 여부는 이 숫자를 보고 정하는 것이 좋습니다. 심급별 한도는 ${h.a('byeonhosa-biyong', '변호사 비용과 산입 한도')}에서 계산할 수 있습니다.</p>

<h2>지연이자 연 ${h.pct(C.interest.litigation, 0)}: 언제부터, 누구에게</h2>
<p>돈을 갚으라는 판결을 할 때 법원은 소장이 채무자에게 송달된 다음 날부터 다 갚는 날까지 연 ${h.pct(C.interest.litigation, 0)}의 지연손해금을 붙일 수 있습니다(${h.src('sochok3', '소송촉진 등에 관한 특례법 제3조')}). 이 이율은 ${h.date('2019-06-01')}부터 적용되고 있습니다. 소송을 끌수록 피고의 부담이 커지게 해서 빨리 갚도록 하려는 제도입니다.</p>
<p>다만 채무자가 갚을 의무가 있는지, 얼마인지 다툴 만한 상당한 이유가 있었다면 그 기간에는 이 이율이 적용되지 않습니다(같은 조 제2항). 그래서 판결은 흔히 "판결 선고일까지는 연 ${h.pct(C.interest.civil, 0)}, 그다음 날부터 다 갚는 날까지는 연 ${h.pct(C.interest.litigation, 0)}"처럼 기간을 나눕니다. 연 ${h.pct(C.interest.civil, 0)}는 약정이 없는 민사 채무의 법정이율입니다(${h.src('minbeop379', '민법 제379조')}). 소가 ${h.man(EX.soga)}이면 1년 이자가 연 ${h.pct(C.interest.civil, 0)}로 ${h.won(issue(h, EX.soga).anCivil)}, 연 ${h.pct(C.interest.litigation, 0)}로 ${h.won(issue(h, EX.soga).an)}입니다.</p>

<h2>소송 전에 비용을 줄이는 방법</h2>
<ul>
<li>상대방이 빚 자체를 다투지 않는다면 소송 대신 ${h.a('jigeup-myeongnyeong', '지급명령')}을 먼저 써 볼 수 있습니다. 인지대가 훨씬 적고 법정에 나가지 않습니다.</li>
<li>소송 전에 ${h.a('naeyong-jeungmyeong', '내용증명')}으로 갚으라고 요구해 두면, 상대방이 언제 독촉을 받았는지 증거가 남고 합의의 계기가 되기도 합니다.</li>
<li>전자소송으로 접수하면 인지대가 줄고, 서류를 전자로 받는 당사자의 송달료도 들지 않습니다.</li>
<li>소가 ${h.man(C.smallClaimsMax)} 이하 소액사건은 변호사 없이 진행하는 사람이 많습니다. 이 경우 지더라도 물어줄 변호사비는 상대방이 변호사를 선임했을 때만 생깁니다.</li>
</ul>

<h2>이 계산의 한계</h2>
<p>계산기는 1심 한 번을 기준으로, 전부 이기거나 전부 지는 경우만 보여 줍니다. 일부 승소의 비율, 감정료와 증인 비용, 상소 비용은 넣지 않았습니다. 상대방이 실제로 낸 수임료가 한도보다 적으면 물어줄 금액도 줄어듭니다. 이자는 단리로, 연 ${h.pct(C.interest.litigation, 0)}가 입력한 기간 내내 붙는다고 보고 계산합니다. 이 사이트는 법률사무소가 아니므로 소송을 낼지, 합의할지는 법률 전문가와 상의하십시오.</p>`,
    faqs: (h) => {
      const e = issue(h, EX.soga);
      return [
        { q: '민사소송에서 이기면 변호사비를 전부 돌려받나요?', a: `아닙니다. 실제로 낸 수임료와 대법원규칙의 산입 한도 중 적은 금액만 소송비용으로 인정됩니다. 소가 ${h.man(EX.soga)}이면 1심 한도가 ${h.won(e.cap)}이므로, 수임료로 ${h.man(EX.fee)}을 냈다면 ${h.won(EX.fee - Math.min(EX.fee, e.cap))}은 이겨도 돌려받지 못합니다. 한도는 대법원규칙 별표에 따라 소가가 클수록 비율이 낮아지는 방식으로 정해집니다.` },
        { q: '민사소송에서 지면 상대방 변호사비는 얼마까지 내나요?', a: `상대방이 실제로 낸 수임료와 산입 한도 중 적은 금액까지입니다. 한도는 소가에 따라 누진으로 계산하고 심급마다 따로 적용됩니다. 소가 ${h.man(EX.soga)}이면 1심 ${h.won(e.cap)}입니다. 여기에 상대방이 낸 인지대, 송달료, 감정료 같은 비용이 더해집니다. 항소심과 상고심까지 지면 심급마다 한도가 다시 적용됩니다.` },
        { q: `민사소송 지연이자 ${h.pct(C.interest.litigation, 0)}는 언제부터 붙나요?`, a: `소장이 채무자에게 송달된 다음 날부터 다 갚는 날까지 연 ${h.pct(C.interest.litigation, 0)}입니다(소송촉진 등에 관한 특례법 제3조). 다만 채무자가 다툴 상당한 이유가 있던 기간은 빠지므로, 판결 선고일까지는 민사 법정이율 연 ${h.pct(C.interest.civil, 0)}만 붙이는 판결이 많습니다. 지연이자는 원금에만 붙고, 소송비용에는 이 이율이 적용되지 않습니다.` },
        { q: '민사소송에서 일부만 이기면 소송비용은 어떻게 나누나요?', a: `일부 승소의 경우 법원이 사정을 보고 각 당사자가 낼 비율을 정합니다(민사소송법 제101조). 보통 인용된 금액의 비율을 기준으로 삼지만 반드시 같지는 않습니다. 정해진 비율에 따라 서로 낼 금액을 계산한 뒤 차액만 주고받습니다. 원고가 청구액의 절반만 인정받았다면 각자 절반씩 부담하라는 판결이 흔하며, 이 경우 서로 받을 돈이 상당 부분 상쇄됩니다.` },
        { q: '민사소송 비용을 상대방에게 받으려면 무엇을 해야 하나요?', a: `판결이 확정된 뒤 1심 법원에 소송비용액 확정 신청을 합니다(민사소송법 제110조). 인지대·송달료 영수증과 변호사 선임 계약서, 수임료 송금 내역을 붙입니다. 결정이 나오면 그 결정으로 상대방 재산을 압류할 수 있습니다. 비용 부담 재판에 가집행 선고가 붙어 있으면 판결이 확정되기 전에도 신청할 수 있습니다.` },
      ];
    },
  },
  en: {
    slug: 'civil-lawsuit-cost',
    nav: 'Lawsuit total cost',
    card: `What you get back if you win, what you pay if you lose, and the ${TAUX_EN} late interest.`,
    title: 'Civil lawsuit cost Korea 2026: win or lose, lawyer fee cap',
    description: `Civil lawsuit cost Korea 2026: winners recover court fees and lawyer fees up to a cap; losers pay both sides. Also adds the ${TAUX_EN} statutory late interest.`,
    h1: 'Civil lawsuit cost Korea 2026: total cost if you win or lose',
    intro: (h) => {
      const e = issue(h, EX.soga);
      return `Enter the amount claimed to see what you pay if you lose and what you get back if you win. <!--ex-->Lose a ${h.won(EX.soga)} civil lawsuit in Korea and, on top of your own costs, you may repay up to ${h.won(e.cap)} of the other side's lawyer fee. Win it and the part of your own fee you get back is held to the same cap.<!--/ex-->`;
    },
    resume: (h) => {
      const e = issue(h, EX.soga);
      const back = Math.min(EX.fee, e.cap);
      return `In a Korean civil lawsuit the losing party normally bears the costs (Civil Procedure Act, art. 98). Costs cover stamp duty, service fees, witness and expert costs, and the winner's lawyer fee only up to a cap set by Supreme Court rules (art. 109 and the Rules on lawyer fees as litigation costs, art. 3). So a winner does not recover everything paid to their lawyer, and a loser does not repay the other side's full fee. Suppose a ${h.won(EX.soga)} first-instance claim and a lawyer fee of ${h.won(EX.fee)}: winning returns ${h.won(back)} of that fee, and ${h.won(EX.fee - back)} stays with you. Losing means paying your own costs plus up to ${h.won(e.cap)} of the other side's fee and their court fees. A judgment ordering payment of money can also carry ${h.pct(C.interest.litigation, 0)} a year in late interest from the day after the complaint is served (Act on Expedition of Legal Proceedings, art. 3). Costs are actually collected only after the court fixes their amount on application (Civil Procedure Act, art. 110).`;
    },
    body: (h) => `
<h2>How a Korean civil judgment splits the lawsuit costs</h2>
<p>The last lines of a Korean civil judgment say who bears the litigation costs (sosong biyong, 소송비용), for example "costs are borne by the defendant". The rule is that the loser pays (${h.src('minso98', 'Civil Procedure Act, art. 98')}). Where each side wins in part, the court sets the shares (art. 101): if 70% of the claim is granted, the order may read "30% of costs to the claimant, the rest to the defendant". When the parties settle in court and say nothing about costs, each side keeps its own (art. 106).</p>
<p>Litigation costs here mean stamp duty, service fees, witness travel, expert fees and part of the lawyer's fee. The lawyer's fee counts only up to the cap in the ${h.src('lawyerFee', 'Rules on lawyer fees as litigation costs')}, not at the amount actually paid (${h.src('minso109', 'Civil Procedure Act, art. 109')}). That cap drives most of the gap between winning and losing.</p>

<h2>If you win: what comes back and what does not</h2>
<ul>
<li><strong>Court fees:</strong> the stamp duty and service fees you advanced are repaid by the loser. Unused service fees are refunded by the court itself.</li>
<li><strong>Lawyer fee:</strong> you recover the lower of what you paid and the cap. Anything above the cap stays with you.</li>
<li><strong>Late interest:</strong> a money judgment adds interest to the principal; see the interest section below.</li>
<li><strong>Collection risk:</strong> a judgment only confirms the right to be paid. If the loser does not pay, you must garnish a salary or bank account, and if there are no assets you collect nothing. What a debtor must be left with is on the ${h.a('apryu', 'seizure-protected amount')} page.</li>
</ul>
<p>A final judgment does not state the cost figure. The winner applies to the first-instance court for a decision fixing the costs (sosong biyongaek hwakjeong, 소송비용액 확정), and a court officer sets the amount from receipts and the fee agreement (${h.src('minso110', 'Civil Procedure Act, art. 110')}). Only that decision lets you enforce the costs.</p>

<h2>If you lose: the most you can owe</h2>
<p>The loser pays its own costs and the winner's. If you sued and lost, your stamp duty, service fees and your own lawyer fee are gone, and you repay the defendant's lawyer fee within the cap. If you were sued and lost, you pay the principal and interest, plus the claimant's stamp duty and service fees, plus the claimant's lawyer fee within the cap. The table shows one first-instance round between two parties, paper filing, computed by the same engine as the calculator.</p>
${h.table(['Amount claimed', 'Court fees (1st inst.)', 'Other side’s fee cap', 'Extra if you sued and lost', `1 year of interest (${h.pct(C.interest.litigation, 0)})`], SOGAS.map((s) => {
  const e = issue(h, s);
  return [h.won(s), h.won(e.c.total), h.won(e.cap), h.won(e.c.total + e.cap), h.won(e.an)];
}), 'Your own lawyer fee is left out. Extra if you sued and lost = your court fees + the other side’s fee cap.', ['l', 'r', 'r', 'r', 'r'])}
<p>An appeal (hangso, 항소) or a Supreme Court appeal (sango, 상고) repeats the exercise. The stamp rises to ${h.num(C.inji.multipliers.hangso, 1)} times and then ${h.num(C.inji.multipliers.sango)} times the first-instance stamp, and the lawyer-fee cap applies again at each instance. Losing at all three levels can mean repaying three caps, so look at these figures before appealing. Caps by instance are on the ${h.a('byeonhosa-biyong', 'lawyer fees and recoverable cap')} page.</p>

<h2>${h.pct(C.interest.litigation, 0)} late interest: from when, and for whom</h2>
<p>When a court orders payment of money, it may add late-payment damages at ${h.pct(C.interest.litigation, 0)} a year from the day after the complaint was served on the debtor until full payment (${h.src('sochok3', 'Act on Expedition of Legal Proceedings, art. 3')}). This rate has applied since ${h.date('2019-06-01')}. The point is to make delay expensive for a debtor who drags the case out.</p>
<p>The rate does not run for any period in which the debtor had reasonable grounds to dispute whether, or how much, it owed (art. 3(2)). Judgments therefore often split the period: ${h.pct(C.interest.civil, 0)} up to the day of judgment, then ${h.pct(C.interest.litigation, 0)} until payment. The ${h.pct(C.interest.civil, 0)} figure is the statutory rate for civil debts without an agreed rate (${h.src('minbeop379', 'Civil Act, art. 379')}). On ${h.won(EX.soga)}, one year costs ${h.won(issue(h, EX.soga).anCivil)} at ${h.pct(C.interest.civil, 0)} and ${h.won(issue(h, EX.soga).an)} at ${h.pct(C.interest.litigation, 0)}.</p>

<h2>Ways to spend less before suing</h2>
<ul>
<li>If the debtor does not deny the debt, try a ${h.a('jigeup-myeongnyeong', 'payment order')} first: the stamp is far lower and there is no hearing.</li>
<li>A ${h.a('naeyong-jeungmyeong', 'certified letter')} demanding payment records when the debtor was put on notice, and often opens a settlement.</li>
<li>Filing online lowers the stamp, and parties who accept electronic service pay no service fee.</li>
<li>Many people handle small claims of ${h.won(C.smallClaimsMax)} or less without a lawyer. Then a lawyer fee is owed on losing only if the other side hired one.</li>
</ul>

<h2>Limits of this estimate</h2>
<p>The calculator covers one first-instance round and a full win or a full loss. It leaves out partial wins, expert and witness costs, and appeal costs. If the other side paid its lawyer less than the cap, you owe less. Interest is simple interest at ${h.pct(C.interest.litigation, 0)} for the whole period you enter. This site is not a law firm; whether to sue, settle or appeal is a question for a lawyer or the Korea Legal Aid Corporation (phone 132).</p>`,
    faqs: (h) => {
      const e = issue(h, EX.soga);
      return [
        { q: 'Civil lawsuit Korea: do I get all my lawyer fee back if I win?', a: `No. Only the lower of what you paid and the cap in the Supreme Court rules counts as costs. For a ${h.won(EX.soga)} claim the first-instance cap is ${h.won(e.cap)}, so with a ${h.won(EX.fee)} fee, ${h.won(EX.fee - Math.min(EX.fee, e.cap))} stays with you even after winning.` },
        { q: 'Civil lawsuit Korea: how much of the other side’s lawyer fee do I pay if I lose?', a: `The lower of what they actually paid and the cap. The cap is progressive with the amount claimed and applies at each instance: ${h.won(e.cap)} at first instance for a ${h.won(EX.soga)} claim. Their stamp duty, service fees and any expert costs come on top.` },
        { q: `Civil lawsuit Korea: when does the ${h.pct(C.interest.litigation, 0)} interest start?`, a: `From the day after the complaint is served on the debtor until full payment, at ${h.pct(C.interest.litigation, 0)} a year (Act on Expedition of Legal Proceedings, art. 3). Periods when the debtor had reasonable grounds to dispute are excluded, so many judgments apply only the ${h.pct(C.interest.civil, 0)} civil rate until judgment day.` },
        { q: 'Civil lawsuit Korea: who pays costs after a partial win?', a: `The court sets each party's share (Civil Procedure Act, art. 101). It often follows the proportion of the claim granted, but it does not have to. Once the shares are fixed, each side's amount is worked out and only the difference changes hands.` },
        { q: 'Civil lawsuit Korea: how do I actually collect my costs?', a: `Once the judgment is final, or earlier if the costs order is provisionally enforceable, apply to the first-instance court to fix the costs (Civil Procedure Act, art. 110). Attach the stamp and service fee receipts, the lawyer engagement agreement and proof of payment. The resulting decision can be enforced against the other side's assets.` },
      ];
    },
  },
});
