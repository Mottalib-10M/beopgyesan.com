/**
 * 개인파산·면책 : frais au tribunal (인지 + 송달료 selon le nombre de créanciers, M.faillite), 예납금 en 관재사건
 * (plafond usuel P.court.bankruptcy.depositMax), 면책 et 비면책채권 (제566조), effets.
 */
import { defineGuide } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatWon, formatMan } from '../../lib/format';

const B = P.court.bankruptcy;
const CAS = [3, 5, 8, 12, 20, 30];

export default defineGuide({
  id: 'pasan',
  group: 'dette',
  order: 1,
  mini: 'pasan',
  related: ['chaemu-jojeong', 'sinyong-hoebok', 'wokeuaut', 'apryu'],
  sources: ['pasanGuide', 'inji9', 'songdal', 'hoesaeng564', 'hoesaeng566'],
  ko: {
    slug: 'pasan',
    nav: '개인파산 비용',
    card: '채권자 수만 넣으면 파산·면책 신청 때 법원에 낼 인지대와 송달료가 나옵니다.',
    title: '개인파산 비용 2026: 인지대·송달료·예납금 계산',
    description: `개인파산 비용 2026: 파산·면책 인지대와 송달료(1회분 ${formatWon(P.court.songdal.unit, 'ko')})를 채권자 수로 계산하고, 예납금 상한 ${formatMan(B.depositMax, 'ko')}과 면책되지 않는 빚을 정리했습니다.`,
    h1: '개인파산 비용 2026: 법원에 내는 돈과 면책 범위',
    intro: (h) => `개인파산과 면책을 함께 신청하면 법원에 내는 돈은 인지대 ${h.won(B.injiPasan + B.injiMyeonchaek)}과 채권자 수에 따른 송달료입니다. 채권자가 8곳이면 합계 ${h.won(h.M.faillite(8).total)}입니다.`,
    resume: (h) => {
      const f = h.M.faillite(8);
      return `개인파산·면책은 빚을 갚을 능력이 없는 개인이 법원에 파산선고와 면책을 신청해 남은 채무에 대한 책임을 벗는 절차입니다(「채무자 회생 및 파산에 관한 법률」, 이하 채무자회생법). 신청할 때 법원에 내는 돈은 인지대와 송달료 두 가지입니다. 인지대는 파산신청 ${h.won(B.injiPasan)}, 면책신청 ${h.won(B.injiMyeonchaek)}입니다. 송달료는 1회분 ${h.won(P.court.songdal.unit)}을 기준으로 파산은 ${B.songdalBase}회분에 채권자 1곳당 ${B.songdalPerCreditorPasan}회분, 면책은 ${B.songdalBase}회분에 채권자 1곳당 ${B.songdalPerCreditorMyeonchaek}회분을 따로 계산합니다. 채권자가 8곳이면 모두 ${h.won(f.total)}입니다. 재산이 있어 파산관재인이 선임되면 법원이 예납금을 따로 명하는데, 금액은 사건마다 정하며 보통 ${h.man(B.depositMax)}을 넘지 않습니다. 면책이 확정되어도 세금, 벌금, 고의로 한 불법행위의 손해배상, 양육비 같은 비면책채권(제566조 단서)은 그대로 남습니다.`;
    },
    body: (h) => `
<h2>개인파산 신청 비용: 인지대와 송달료</h2>
<p>개인파산 신청서에는 ${h.won(B.injiPasan)}의 인지를 붙이고, 면책신청서에도 ${h.won(B.injiMyeonchaek)}의 인지를 붙입니다(${h.src('inji9', '민사소송 등 인지법 제9조')}). 채무자가 파산신청을 하면 반대 의사를 밝히지 않는 한 면책신청도 함께 한 것으로 봅니다(채무자회생법 제556조 제3항). 그래서 실제로는 두 신청을 한꺼번에 내고 비용도 함께 냅니다.</p>
<p>송달료는 법원이 채권자들에게 결정문과 통지서를 보내는 우편 비용을 미리 맡기는 돈입니다. 기본 ${B.songdalBase}회분에 채권자 1곳당 파산 ${B.songdalPerCreditorPasan}회분, 면책 ${B.songdalPerCreditorMyeonchaek}회분을 더하고, 1회분 단가는 ${h.date(P.court.songdal.since)}부터 ${h.won(P.court.songdal.unit)}입니다(${h.src('pasanGuide', '대법원 안내')}, ${h.src('songdal', '송달료 단가 공지')}). 대법원 안내 화면에는 예전 단가가 남아 있을 수 있으니 회분 수만 참고하십시오. 사건이 끝나고 남은 송달료는 신청인 계좌로 돌려받습니다.</p>
${h.table(['채권자 수', '파산 송달료', '면책 송달료', '인지대', '합계'], CAS.map((n) => {
  const f = h.M.faillite(n);
  return [`${n}곳`, h.won(f.songdalP), h.won(f.songdalM), h.won(f.inji), h.won(f.total)];
}), '파산·면책 동시 신청, 종이 접수 기준. 계산기와 같은 엔진으로 계산했습니다.', ['l', 'r', 'r', 'r', 'r'])}

<h2>예납금: 동시폐지 사건과 관재 사건</h2>
<p>신청할 때 예납금을 내지는 않습니다. 법원이 채무자의 재산으로 파산절차 비용조차 충당할 수 없다고 보면 파산선고와 동시에 파산절차를 끝내는 동시폐지 결정을 하고, 이때는 파산관재인이 없어 예납금도 없습니다. 반대로 나눠 줄 재산이 있거나 재산 조사가 필요하다고 보면 파산관재인을 선임하고 그 보수와 비용을 미리 내도록 예납명령을 합니다.</p>
<p>예납금에는 정해진 표가 없습니다. 예전 예규의 금액표는 2019년에 삭제되었고, 지금은 대법원 재판예규(개인파산 및 면책신청사건의 처리에 관한 예규 제2조의4)에 따라 사건마다 법원이 정하며 보통 ${h.man(B.depositMax)}을 넘지 않습니다. 법원이 공식적으로 밝힌 평균 금액은 없으므로, 인터넷에 도는 특정 금액은 참고만 하십시오. 예납명령을 받고도 내지 않으면 신청이 기각될 수 있습니다.</p>

<h2>면책되는 빚과 남는 빚</h2>
<p>법원은 면책불허가 사유가 없으면 면책을 허가합니다(${h.src('hoesaeng564', '채무자회생법 제564조')}). 재산을 숨기거나 빼돌린 경우, 채권자목록이나 재산목록에 거짓을 적은 경우, 낭비나 도박으로 재산을 크게 줄이거나 과도한 빚을 진 경우, 이전 면책 뒤 법이 정한 기간이 지나지 않은 경우 등이 불허가 사유입니다. 사유가 있어도 사정을 따져 재량으로 면책하는 경우가 있습니다.</p>
<p>면책이 확정되면 파산채권 전부에 대한 책임이 면제됩니다. 다만 ${h.src('hoesaeng566', '제566조 단서')}가 정한 채권은 면책 뒤에도 갚아야 합니다. 주요 항목은 다음과 같습니다.</p>
<ul>
<li>세금 등 조세</li>
<li>벌금, 과료, 형사소송비용, 추징금, 과태료</li>
<li>고의로 한 불법행위로 생긴 손해배상</li>
<li>중대한 과실로 다른 사람의 생명이나 신체를 해친 불법행위의 손해배상</li>
<li>근로자의 임금, 퇴직금, 재해보상금과 근로자의 임치금, 신원보증금</li>
<li>채무자가 알면서 채권자목록에 적지 않은 채권 (채권자가 파산선고를 안 경우는 제외)</li>
<li>양육비와 부양료처럼 양육자나 부양의무자로서 부담하는 비용</li>
<li>취업 후 상환 학자금대출의 원리금</li>
</ul>
<p>채권자목록에서 한 곳을 빠뜨리면 그 채권은 남을 수 있습니다. 오래된 카드값, 지인에게 빌린 돈, 대부업체 채무까지 모두 적어야 합니다.</p>

<h2>파산선고와 면책의 효과</h2>
<p>면책은 채무자 본인의 책임만 없앱니다. 보증인이나 담보를 제공한 사람의 책임은 그대로이므로(제567조), 가족이 보증을 섰다면 채권자는 그 가족에게 청구할 수 있습니다. 집이나 차에 설정된 담보권도 면책과 별개로 실행될 수 있습니다.</p>
<p>파산선고를 받으면 변호사, 공무원처럼 개별 법률이 결격 사유로 정한 직업이나 자격에 제한이 생깁니다. 면책이 확정되면 복권되어 이 제한이 풀립니다(제574조). 파산했다는 사실이 가족관계등록부나 주민등록에 적히지는 않습니다. 면책신청을 한 뒤 파산절차가 끝나면 면책 재판이 확정될 때까지 채권자는 강제집행이나 가압류를 할 수 없고, 이미 한 것은 중지됩니다(제557조). 월급이나 통장이 이미 압류되었다면 ${h.a('apryu', '압류금지 금액 계산')}도 함께 확인하십시오.</p>

<h2>파산과 회생, 신용회복위원회 중 어디로 갈까</h2>
<p>꾸준한 소득이 있어 생계비를 빼고도 매달 갚을 돈이 남는다면 법원은 파산보다 ${h.a('chaemu-jojeong', '개인회생 변제금')}을 먼저 검토하라고 볼 수 있습니다. 금융회사 빚만 있고 연체가 길지 않다면 법원 밖의 ${h.a('sinyong-hoebok', '신용회복위원회 채무조정')}이나 ${h.a('wokeuaut', '개인워크아웃')}이 더 빠를 수 있습니다. 생계비를 빼고 남는 돈이 있는지 먼저 확인해 보십시오.</p>
<p><a data-lien-outil href="/ko/chaemu-jojeong/" class="font-semibold text-accent-700 underline">생계비를 빼고 남는 돈 계산하기 (개인회생 변제금 계산기) →</a></p>

<h2>신청 방법</h2>
<ol>
<li>주소지를 관할하는 회생법원 또는 지방법원 본원에 신청합니다. 전자소송 사이트로도 접수할 수 있습니다.</li>
<li>파산·면책 신청서, 채권자목록, 재산목록, 수입 및 지출에 관한 목록, 진술서와 소명자료를 함께 냅니다.</li>
<li>인지대와 송달료를 내고, 법원이 보정명령을 보내면 정해진 기간 안에 자료를 보충합니다.</li>
<li>법원이 파산선고와 동시폐지 또는 관재인 선임을 결정하고, 채권자의 이의 절차를 거쳐 면책 여부를 정합니다.</li>
</ol>

<h2>이 계산기가 하지 않는 것</h2>
<p>이 계산기는 법원에 내는 인지대와 송달료만 계산합니다. 관재인 예납금은 법원이 사건마다 정하므로 금액을 예측하지 않습니다. 변호사나 법무사에게 맡길 때의 수임료는 자유롭게 정하는 금액이라 넣지 않았습니다. 면책이 허가될지, 어떤 채권이 비면책채권에 해당할지는 법원이 개별 사정을 보고 판단합니다. 무료 상담은 대한법률구조공단(132)이나 각 지역 회생법원의 안내 창구에서 받을 수 있습니다.</p>
`,
    faqs: (h) => [
      { q: '개인파산 신청 비용은 법원에 얼마를 내나요?', a: `파산신청 인지대 ${h.won(B.injiPasan)}, 면책신청 인지대 ${h.won(B.injiMyeonchaek)}에 송달료를 더합니다. 송달료는 1회분 ${h.won(P.court.songdal.unit)}으로 파산 ${B.songdalBase}회분과 채권자 1곳당 ${B.songdalPerCreditorPasan}회분, 면책 ${B.songdalBase}회분과 1곳당 ${B.songdalPerCreditorMyeonchaek}회분입니다. 채권자 5곳이면 합계 ${h.won(h.M.faillite(5).total)}이고, 사건이 끝나면 남은 송달료는 돌려받습니다.` },
      { q: '개인파산 예납금은 꼭 내야 하나요?', a: `아닙니다. 재산이 거의 없어 파산선고와 동시에 절차를 끝내는 동시폐지 사건은 예납금이 없습니다. 나눠 줄 재산이 있거나 조사가 필요해 파산관재인을 선임할 때만 법원이 예납을 명합니다. 금액은 사건마다 정하며 보통 ${h.man(B.depositMax)}을 넘지 않고, 정해진 기한까지 내지 않으면 신청이 기각될 수 있습니다.` },
      { q: '개인파산 면책을 받아도 남는 빚은 무엇인가요?', a: '채무자회생법 제566조 단서의 비면책채권은 그대로 남습니다. 세금, 벌금·과태료·추징금, 고의 불법행위 손해배상, 중대한 과실로 생명·신체를 해친 손해배상, 근로자 임금과 퇴직금, 양육비, 일부러 채권자목록에서 뺀 채권, 취업 후 상환 학자금대출이 대표적입니다. 이 빚은 면책 뒤에도 계속 갚아야 합니다.' },
      { q: '개인파산하면 보증인 빚도 같이 없어지나요?', a: '없어지지 않습니다. 면책은 채무자 본인의 책임만 면제하고, 보증인이나 담보를 제공한 사람에게는 효력이 없습니다(채무자회생법 제567조). 가족이 보증을 섰다면 채권자는 면책 뒤에도 그 가족에게 전액을 청구할 수 있으므로, 보증인도 함께 채무조정이나 파산을 검토해야 할 수 있습니다.' },
      { q: '개인파산 신청하면 월급 압류가 멈추나요?', a: '면책신청을 한 상태에서 파산절차가 동시폐지 등으로 끝나면, 면책 재판이 확정될 때까지 새 강제집행과 가압류가 금지되고 이미 한 압류는 중지됩니다(채무자회생법 제557조). 면책이 확정되면 그 압류는 효력을 잃습니다. 신청만 했다고 바로 멈추는 것은 아니므로 법원에 중지 신청 방법을 확인하십시오.' },
    ],
  },
  en: {
    slug: 'personal-bankruptcy',
    nav: 'Personal bankruptcy',
    card: 'Enter the number of creditors to see the court fees for bankruptcy and discharge.',
    title: 'Personal bankruptcy Korea 2026: court fees and discharge',
    description: `Personal bankruptcy in Korea 2026: stamp duty and service fees (${formatWon(P.court.songdal.unit, 'en')} a round) by number of creditors, the usual ${formatWon(B.depositMax, 'en')} deposit cap and debts that survive.`,
    h1: 'Personal bankruptcy in Korea 2026: court fees and what discharge wipes out',
    intro: (h) => `Filing for personal bankruptcy in Korea together with discharge costs ${h.won(B.injiPasan + B.injiMyeonchaek)} in stamp duty plus service fees that grow with the number of creditors: ${h.won(h.M.faillite(8).total)} in all with eight creditors.`,
    resume: (h) => {
      const f = h.M.faillite(8);
      return `Personal bankruptcy (gaein pasan, 개인파산) with discharge (myeonchaek, 면책) lets an individual who cannot pay their debts ask a Korean court to declare bankruptcy and release them from what remains, under the Debtor Rehabilitation and Bankruptcy Act. At filing you pay the court two things. Stamp duty is ${h.won(B.injiPasan)} for the bankruptcy petition and ${h.won(B.injiMyeonchaek)} for the discharge petition. Service fees are prepaid postage at ${h.won(P.court.songdal.unit)} per round: ${B.songdalBase} rounds plus ${B.songdalPerCreditorPasan} per creditor for bankruptcy, and ${B.songdalBase} plus ${B.songdalPerCreditorMyeonchaek} per creditor for discharge. With eight creditors the total is ${h.won(f.total)}. If you own assets and the court appoints a trustee, it orders a separate deposit, set case by case and usually no more than ${h.won(B.depositMax)}. Discharge does not cover taxes, fines, damages for intentional wrongs, child support and the other debts listed in article 566.`;
    },
    body: (h) => `
<h2>Filing cost: stamp duty and service fees</h2>
<p>The bankruptcy petition carries ${h.won(B.injiPasan)} of stamp duty (inji, 인지) and the discharge petition another ${h.won(B.injiMyeonchaek)} (${h.src('inji9', 'Civil Litigation Stamp Act, art. 9')}). When a debtor files for bankruptcy, the law treats the filing as a discharge petition too unless the debtor says otherwise (Debtor Rehabilitation and Bankruptcy Act, art. 556(3)). In practice both are filed and paid for together.</p>
<p>Service fees (songdallyo, 송달료) are postage you prepay so the court can send decisions and notices to every creditor. You pay a base of ${B.songdalBase} rounds plus ${B.songdalPerCreditorPasan} rounds per creditor for bankruptcy and ${B.songdalPerCreditorMyeonchaek} per creditor for discharge. One round has cost ${h.won(P.court.songdal.unit)} since ${h.date(P.court.songdal.since)} (${h.src('pasanGuide', 'Supreme Court guidance')}, ${h.src('songdal', 'court notice on the new rate')}). The Supreme Court help page may still show an older rate, so rely on its round counts only. Whatever is not used is refunded to your account when the case closes.</p>
${h.table(['Creditors', 'Bankruptcy service fee', 'Discharge service fee', 'Stamp duty', 'Total'], CAS.map((n) => {
  const f = h.M.faillite(n);
  return [n, h.won(f.songdalP), h.won(f.songdalM), h.won(f.inji), h.won(f.total)];
}), 'Bankruptcy and discharge filed together on paper. Computed with the same engine as the calculator.', ['l', 'r', 'r', 'r', 'r'])}

<h2>The trustee deposit: summary cases and trustee cases</h2>
<p>Nothing beyond stamp duty and service fees is due when you file. If the court finds that your assets would not even cover the cost of the procedure, it declares bankruptcy and closes the case at once (dongsi pyeji, 동시폐지). No trustee is appointed and no deposit is due. If there are assets to share out or to investigate, the court appoints a bankruptcy trustee (pasan gwanjaein, 파산관재인) and orders you to prepay the trustee's fee and costs.</p>
<p>There is no fixed scale for this deposit (yenapgeum, 예납금). The old table was removed in 2019. Under the Supreme Court practice rule on personal bankruptcy cases (art. 2-4), the court sets the amount case by case, usually no more than ${h.won(B.depositMax)}. No court publishes an official average, so treat figures quoted online with care. If you ignore a deposit order, the court can dismiss the petition.</p>

<h2>What discharge wipes out and what survives</h2>
<p>The court grants discharge unless a statutory ground for refusal applies (${h.src('hoesaeng564', 'art. 564')}). The grounds include hiding or transferring assets, lying in the list of creditors or assets, losing money through gambling or extravagant spending, running up excessive debt, and applying again too soon after an earlier discharge. Even where a ground exists, the court may still grant discharge after weighing the circumstances.</p>
<p>Once discharge is final, you are released from liability for your bankruptcy debts, except for the claims listed in ${h.src('hoesaeng566', 'article 566')}. The main ones are:</p>
<ul>
<li>taxes and similar public charges;</li>
<li>criminal fines, court costs in criminal cases, confiscation orders and administrative fines (gwataeryo, 과태료);</li>
<li>damages for intentional wrongdoing;</li>
<li>damages for gross negligence that caused death or bodily injury;</li>
<li>employees' wages, severance pay and accident compensation, and money employees deposited with you;</li>
<li>claims you knowingly left off the list of creditors, unless the creditor knew of the bankruptcy;</li>
<li>child support and maintenance you owe as a parent or carer;</li>
<li>income-contingent student loans repaid after employment.</li>
</ul>
<p>Leave a creditor off the list and that debt may survive. List everything: old card balances, money borrowed from friends, private lenders.</p>

<h2>Effects of bankruptcy and discharge</h2>
<p>Discharge only releases you. Guarantors and anyone who pledged property for your debt stay liable (art. 567), so a relative who signed as guarantor can still be pursued for the full amount. A mortgage or other security on your home or car can also be enforced regardless of discharge.</p>
<p>A bankruptcy declaration bars you from jobs and licences whose own statutes list it as a disqualification, such as lawyer or public official. Final discharge restores your status and lifts those bars (art. 574). Bankruptcy is not written in your family register or resident registration. After a discharge petition, once the bankruptcy case ends, creditors cannot start new enforcement or provisional seizure until the discharge ruling is final, and existing seizures are suspended (art. 557). If your salary or bank account is already seized, see ${h.a('apryu', 'how much of it is protected from seizure')}.</p>

<h2>Bankruptcy, rehabilitation or the credit recovery service?</h2>
<p>If you have a steady income that leaves something after living costs, the court may expect you to try ${h.a('chaemu-jojeong', 'individual rehabilitation repayments')} rather than bankruptcy. If your debts are all owed to financial companies and are not long overdue, an out-of-court route such as ${h.a('sinyong-hoebok', 'a Credit Counseling and Recovery Service programme')} or a ${h.a('wokeuaut', 'personal workout')} can be faster.</p>
<p><a data-lien-outil href="/en/debt-adjustment/" class="font-semibold text-accent-700 underline">Check what is left after living costs (rehabilitation calculator) →</a></p>

<h2>How to file for personal bankruptcy in Korea</h2>
<ol>
<li>File with the bankruptcy court (hoesaeng beobwon, 회생법원) or the main district court for your address, on paper or through the e-court site.</li>
<li>Attach the petition, the list of creditors, the list of assets, a statement of income and spending, a written account of how the debts arose, and supporting documents.</li>
<li>Pay the stamp duty and service fees. If the court asks for more documents, answer within the deadline it sets.</li>
<li>The court declares bankruptcy, then either closes the case at once or appoints a trustee, hears any creditor objections and rules on discharge.</li>
</ol>

<h2>What this calculator does not do</h2>
<p>It calculates the stamp duty and service fees paid to the court. It does not predict the trustee deposit, which each court sets for each case, or lawyer and legal-scrivener fees, which are agreed freely. Whether discharge is granted and whether a given debt falls under article 566 are for the court to decide on your facts. Free advice is available from the Korea Legal Aid Corporation (132) and the help desks of the bankruptcy courts.</p>
`,
    faqs: (h) => [
      { q: 'How much does personal bankruptcy cost in court fees in Korea?', a: `Stamp duty is ${h.won(B.injiPasan)} for the bankruptcy petition and ${h.won(B.injiMyeonchaek)} for discharge. Service fees are ${h.won(P.court.songdal.unit)} a round: ${B.songdalBase} rounds plus ${B.songdalPerCreditorPasan} per creditor for bankruptcy, and ${B.songdalBase} plus ${B.songdalPerCreditorMyeonchaek} per creditor for discharge. With five creditors the total is ${h.won(h.M.faillite(5).total)}, and unused service fees are refunded.` },
      { q: 'Do I always have to pay a bankruptcy trustee deposit in Korea?', a: `No. When you have almost no assets, the court declares bankruptcy and closes the case at once, with no trustee and no deposit. A deposit is ordered only when a trustee is appointed to sell or investigate assets. The court sets it case by case, usually no more than ${h.won(B.depositMax)}, and can dismiss the petition if it is not paid.` },
      { q: 'Which debts survive a Korean bankruptcy discharge?', a: 'The claims in article 566 of the Debtor Rehabilitation and Bankruptcy Act survive: taxes, criminal and administrative fines, damages for intentional wrongs or for gross negligence causing injury, employees\' wages and severance, child support, debts you knowingly left off the creditor list, and income-contingent student loans. You must keep paying them after discharge.' },
      { q: 'Does my guarantor still owe the debt after my bankruptcy?', a: 'Yes. Discharge releases only the debtor. Under article 567, guarantors and anyone who pledged property remain fully liable, so the creditor can claim the whole amount from a relative who signed as guarantor. The guarantor may need to look at debt adjustment or bankruptcy separately.' },
      { q: 'Does filing for bankruptcy stop a salary seizure in Korea?', a: 'Not on filing day. Once a discharge petition is pending and the bankruptcy case has ended, creditors cannot start new enforcement and existing seizures are suspended until the discharge ruling is final (art. 557). A final discharge then ends the seizure. Ask the court how to request suspension in your case.' },
    ],
  },
});
