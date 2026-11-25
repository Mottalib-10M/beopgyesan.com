/**
 * 임차권등기명령 (주택임대차보호법 제3조의3) : quand, effets, coûts (M.fraisRegistre) et 최우선변제 (M.priorite).
 * Le 등기촉탁 수수료 n'est pas chiffré : les sources officielles se contredisent.
 */
import { defineGuide } from '../../lib/guide-types';
import type { Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan, formatWon } from '../../lib/format';

const H = P.housing;
const R = P.court.imchagwon;
const seoulNow = H.tables[0].rows.find((r) => r.region === 'seoul')!;
/** Cas d'exemple : région, dépôt, date du premier 근저당, prix d'adjudication éventuel. */
const CAS: Array<[string, number, string, number?]> = [
  ['seoul', 100_000_000, '2024-03-04'],
  ['seoul', 100_000_000, '2020-06-15'],
  ['seoul', 160_000_000, '2022-01-10'],
  ['gwamil', 120_000_000, '2024-03-04', 80_000_000],
  ['metro', 80_000_000, '2023-05-02'],
  ['other', 70_000_000, '2019-04-01'],
];
const nomRegion = (id: string, l: 'ko' | 'en') => { const r = H.regions.find((x) => x.id === id)!; return l === 'en' ? r.en : r.ko; };
const exemples = (h: Helpers) => CAS.map(([reg, depot, d, prix]) => {
  const p = h.M.priorite(reg, depot, d, prix);
  return [nomRegion(reg, h.lang), h.man(depot), h.date(d), prix ? h.man(prix) : '-', p.eligible ? h.man(p.montant) : (h.lang === 'en' ? 'None (deposit too high)' : '없음 (보증금 한도 초과)')];
});
const bareme = (h: Helpers) => H.regions.map((r) => [h.lang === 'en' ? r.en : r.ko, ...H.tables.map((t) => {
  const x = t.rows.find((y) => y.region === r.id)!;
  return `${h.man(x.depositMax)} / ${h.man(x.priority)}`;
})]);
const enteteBareme = (h: Helpers) => [h.lang === 'en' ? 'Region' : '지역', ...H.tables.map((t) => `${h.date(t.from)}${h.lang === 'en' ? ' on' : ' 이후'}`)];

export default defineGuide({
  id: 'imchagwon-deunggi',
  group: 'proces',
  order: 7,
  mini: 'imchagwon',
  related: ['jeonse-sagi', 'jigeup-myeongnyeong', 'minsa-sosong', 'naeyong-jeungmyeong'],
  sources: ['jutaek3_3', 'jutaek8', 'jutaekSi10', 'jutaekSi11', 'imchaRule', 'jibangse28'],
  ko: {
    slug: 'imchagwon-deunggi',
    nav: '임차권등기명령',
    card: '보증금을 못 받고 이사할 때 임차권등기명령의 효과와 비용, 최우선변제 금액을 계산합니다.',
    title: `임차권등기명령 2026: 비용과 최우선변제 ${formatMan(seoulNow.priority, 'ko')} 계산`,
    description: `임차권등기명령 2026: 계약이 끝났는데 보증금을 못 받았다면 등기 후 이사해도 대항력이 남습니다. 서울 최우선변제 최대 ${formatMan(seoulNow.priority, 'ko')}, 신청 비용까지 계산합니다.`,
    h1: '임차권등기명령 2026: 보증금 지키며 이사하는 법과 최우선변제',
    intro: (h) => `임대차가 끝났는데 보증금을 돌려받지 못했다면 법원에 임차권등기명령을 신청해 대항력과 우선변제권을 지킨 채 이사할 수 있습니다. 직접 신청하면 법원에 내는 돈은 ${h.won(h.M.fraisRegistre(2).total)} 정도이고, 경매로 가면 소액임차인은 지역에 따라 최대 ${h.man(seoulNow.priority)}까지 먼저 돌려받습니다.`,
    resume: (h) => {
      const f = h.M.fraisRegistre(2);
      return `임차권등기명령은 임대차가 끝났는데도 집주인이 보증금을 돌려주지 않을 때, 세입자가 혼자 법원에 신청해 등기부에 임차권을 올리는 절차입니다(「주택임대차보호법」 제3조의3). 등기가 끝나면 세입자는 전입신고와 점유로 얻은 대항력과 확정일자에 따른 우선변제권을 이사 뒤에도 그대로 유지하고, 아직 갖추지 못했다면 새로 얻습니다. 신청은 주택 소재지를 관할하는 지방법원, 지원, 시·군법원에 하며, 직접 할 경우 인지대 ${h.won(f.inji)}, 송달료 ${h.won(f.songdal)}, 등록면허세와 지방교육세 ${h.won(f.taxe)}가 들고 법원의 등기촉탁 수수료가 따로 붙습니다. 이 비용은 나중에 집주인에게 청구할 수 있습니다. 집이 경매되면 보증금이 지역별 한도 이하인 소액임차인은 일정액을 다른 담보권자보다 먼저 받는데(제8조), 어느 표를 적용할지는 계약일이 아니라 그 집에 처음 설정된 근저당 같은 담보물권의 날짜로 정합니다.`;
    },
    body: (h) => {
      const f = h.M.fraisRegistre(2);
      return `
<h2>임차권등기명령은 언제 신청하나</h2>
<p>요건은 단순합니다. 임대차가 끝났고, 보증금을 돌려받지 못했어야 합니다(${h.src('jutaek3_3', '주택임대차보호법 제3조의3 제1항')}). 계약 기간이 끝났거나, 묵시적 갱신 뒤 세입자가 해지를 통지해 효력이 생겼거나, 합의로 계약을 끝낸 경우가 여기에 해당합니다. 보증금 일부만 못 받았어도 신청할 수 있습니다. 집주인의 동의는 필요 없고, 판결도 필요 없습니다.</p>
<p>신청서는 주택 소재지를 관할하는 지방법원, 지원 또는 시·군법원에 냅니다. 임대차계약서, 주민등록초본, 계약 종료를 보여 주는 자료(내용증명, 문자 메시지 등)를 붙입니다(${h.src('imchaRule', '임차권등기명령 절차에 관한 규칙')}). 계약 종료를 알리는 방법은 ${h.a('naeyong-jeungmyeong', '내용증명 비용')}에서 볼 수 있습니다. 전세자금대출을 해 준 은행 같은 금융기관도 세입자를 대신해 신청할 수 있습니다(제9항).</p>

<h2>등기가 되면 무엇이 달라지나</h2>
<ul>
<li><strong>이사해도 권리가 남습니다.</strong> 등기 뒤에는 주민등록을 옮기고 집을 비워도 대항력과 우선변제권이 유지됩니다(제5항). 단, 등기가 실제로 등기부에 올라간 것을 확인한 다음에 이사해야 합니다. 결정만 나고 등기가 되기 전에 전출하면 권리를 잃을 수 있습니다.</li>
<li><strong>집주인이 서류를 안 받아도 진행됩니다.</strong> 2023년 개정(법률 제19356호)으로 법원은 결정을 집주인에게 송달하기 전에도 등기를 촉탁할 수 있습니다. 집주인이 연락을 끊는 경우에 특히 중요합니다.</li>
<li><strong>다음 세입자는 최우선변제를 못 받습니다.</strong> 임차권등기가 된 집에 새로 들어온 세입자는 소액임차인 우선변제를 받을 수 없습니다(제6항). 새로 집을 구할 때 등기부에서 임차권등기를 확인해야 하는 이유입니다.</li>
<li><strong>비용은 집주인 몫입니다.</strong> 신청과 등기에 든 비용은 집주인에게 청구할 수 있습니다(제8항).</li>
</ul>
<p>임차권등기명령은 보증금을 대신 받아 주는 절차가 아닙니다. 돈을 받으려면 따로 집행권원이 필요합니다. 다툼이 없다면 ${h.a('jigeup-myeongnyeong', '지급명령 신청')}이 가장 빠르고, 집주인이 다투면 ${h.a('minsa-sosong', '보증금반환 소송 비용')}을 확인하세요. 판결을 받으면 그 집을 강제경매에 넘겨 배당을 받습니다.</p>

<h2>신청 비용: 직접 할 때</h2>
${h.table(['항목', '금액', '근거'], [
  ['인지대', h.won(f.inji), '민사소송 등 인지법 제9조'],
  [`송달료 (${h.num(P.court.songdal.counts.imchagwon)}회분 × 2명)`, h.won(f.songdal), '송달료규칙 처리예규'],
  ['등록면허세 + 지방교육세', h.won(f.taxe), '지방세법 제28조, 제151조'],
  ['합계 (등기촉탁 수수료 제외)', h.won(f.total), ''],
], `세입자 1명, 집주인 1명 기준. 송달료 1회분 ${h.won(P.court.songdal.unit)}.`, ['l', 'r', 'l'])}
<p>등록면허세는 월세가 있으면 월 차임을 기준으로 계산하지만, 세액이 최저세액보다 적으면 최저세액 ${h.won(R.registrationTax)}을 냅니다(${h.src('jibangse28', '지방세법 제28조')}). 월세가 없는 전세라면 최저세액이 적용됩니다. 여기에 등록면허세의 ${h.pct(R.educationTax / R.registrationTax, 0)}인 지방교육세 ${h.won(R.educationTax)}가 붙습니다.</p>
<p><strong>등기촉탁 수수료는 표에 넣지 않았습니다.</strong> 법원이 등기소에 등기를 맡길 때 드는 수수료인데, 「등기사항증명서 등 수수료규칙」 조문을 읽은 값, 법원 안내 페이지의 값, 신청서 양식에 흔히 적힌 값이 서로 다릅니다. 접수 전에 관할 법원 민원실에 금액을 확인하세요. 전세사기 피해자로 결정된 사람은 이 수수료를 한시적으로 면제받습니다. 법무사에게 맡기면 보수가 별도로 듭니다. 이 금액은 정해진 표가 없어 계산하지 않습니다.</p>

<h2>최우선변제: 경매에서 먼저 받는 보증금</h2>
<p>집이 경매로 팔리면 배당은 보통 등기 순서대로 이루어지므로, 근저당이 앞선 집에서는 세입자가 거의 받지 못할 수 있습니다. ${h.src('jutaek8', '주택임대차보호법 제8조')}은 보증금이 적은 세입자를 위해 예외를 둡니다. 보증금이 지역별 한도 이하이면 일정액을 근저당권자보다 먼저 받습니다. 조건은 세 가지입니다.</p>
<ol>
<li>경매개시결정 등기 전에 전입신고를 하고 실제로 입주해 대항력을 갖췄을 것. 임차권등기가 된 경우에는 이사했더라도 이 요건이 유지됩니다.</li>
<li>보증금이 ${h.src('jutaekSi11', '시행령 제11조')}의 지역별 한도 이하일 것.</li>
<li>배당요구 종기까지 법원에 배당요구를 할 것.</li>
</ol>
<p>받는 금액은 ${h.src('jutaekSi10', '시행령 제10조')}의 지역별 한도까지이고, 주택가액의 ${h.pct(H.halfOfSale, 0)}를 넘을 수 없습니다(제10조 제2항). 같은 집에 소액임차인이 여럿이면 이 절반을 보증금 비율로 나눕니다. 한 가구가 함께 사는 경우는 한 명으로 봅니다.</p>

<h2>어느 표를 쓰나: 첫 근저당 날짜가 기준</h2>
<p>한도는 몇 년마다 오르는데, 새 표는 지금 살고 있는 세입자에게도 적용됩니다. 다만 개정 전에 이미 근저당 같은 담보물권을 가진 채권자에게는 옛 표를 적용한다는 부칙이 매번 붙어 있습니다. 그래서 실제로는 <strong>그 집 등기부에 가장 먼저 설정된 담보물권의 날짜</strong>로 표가 정해집니다. 계약을 최근에 했어도 근저당이 오래되었다면 옛 표의 낮은 한도가 적용될 수 있습니다.</p>
${h.table(enteteBareme(h), bareme(h), '보증금 한도 / 최우선변제 금액. 열 머리의 날짜는 첫 담보물권 설정일 기준입니다. 지역 이름은 현행 시행령 기준이며, 옛 표에서는 김포·이천·평택 등 일부 시가 다른 구간에 속했습니다.', ['l', 'r', 'r', 'r', 'r'])}
${h.table(['지역', '보증금', '첫 근저당', '낙찰가', '최우선변제'], exemples(h), '계산기와 같은 엔진으로 계산한 예시. 낙찰가를 넣으면 그 절반 한도가 적용됩니다.', ['l', 'r', 'l', 'r', 'r'])}

<h2>광주광역시 지역은 법원에 확인하세요</h2>
<p>광주광역시는 2026년 하반기에 전남광주통합특별시로 통합되었습니다. 통합 특별법은 다른 법령의 「광역시」 규정에 통합특별시를 포함해 읽도록 정하지만, 주택임대차보호법 시행령 제10조와 제11조는 아직 고쳐지지 않았습니다. 옛 광주광역시 지역과 새로 통합된 전라남도 지역이 어느 구간에 속하는지는 분명하지 않으므로, 이 지역 주택이라면 배당 법원에 확인하는 것이 안전합니다. 계산기의 지역 구분은 시행령 문구를 그대로 따릅니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<ul>
<li>소액임차인이 여럿일 때의 안분, 일부 임금채권처럼 같은 순위에 서는 다른 채권과의 경합은 계산하지 않습니다.</li>
<li>${h.date(H.tables[H.tables.length - 1].from)} 전에 설정된 담보물권에 적용되는 더 오래된 표는 넣지 않았습니다.</li>
<li>상가 임대차는 「상가건물 임대차보호법」의 다른 표를 따릅니다.</li>
<li>나머지 보증금이 확정일자 순위로 얼마나 배당될지는 다른 채권자의 금액과 순위를 알아야 하므로 계산하지 않습니다.</li>
</ul>
<p>집주인이 여러 세입자의 보증금을 돌려주지 못하는 상황이라면 ${h.a('jeonse-sagi', '전세사기 피해자 요건')}도 확인해 보세요. 특별법의 경매 유예와 우선매수권은 피해자로 결정된 사람만 쓸 수 있습니다.</p>`;
    },
    faqs: (h) => [
      { q: '임차권등기명령 신청하고 바로 이사해도 되나요?', a: '안 됩니다. 법원 결정이 나온 뒤 등기소가 등기부에 임차권을 실제로 기록해야 대항력과 우선변제권이 유지됩니다(주택임대차보호법 제3조의3 제5항). 인터넷등기소에서 등기사항증명서를 떼어 을구에 임차권등기가 올라간 것을 확인한 다음 전출하고 이사하세요. 그 전에 주민등록을 옮기면 순위를 잃을 수 있습니다.' },
      { q: '임차권등기명령 비용은 모두 얼마인가요?', a: `직접 신청하면 인지대 ${h.won(R.inji)}, 송달료 ${h.won(h.M.fraisRegistre(2).songdal)}(당사자 2명), 등록면허세와 지방교육세 ${h.won(R.registrationTax + R.educationTax)}가 들고, 등기촉탁 수수료가 더해집니다. 이 수수료는 안내마다 금액이 달라 관할 법원에 확인해야 합니다. 쓴 비용은 집주인에게 청구할 수 있습니다(제3조의3 제8항).` },
      { q: '임차권등기명령은 집주인이 서류를 안 받으면 어떻게 되나요?', a: '2023년 개정 법(법률 제19356호)이 시행된 뒤로는 법원이 결정을 집주인에게 송달하기 전에도 등기를 촉탁할 수 있습니다. 집주인이 연락을 피하거나 주소가 불분명해도 등기는 진행됩니다. 다만 보증금을 받기 위한 지급명령이나 소송에서는 송달이 필요하므로, 주소 보정이나 공시송달을 따로 준비해야 합니다.' },
      { q: '최우선변제 금액은 계약한 날 기준인가요?', a: `아닙니다. 시행령 부칙에 따라 그 집에 처음 설정된 근저당 같은 담보물권의 날짜를 기준으로 표를 고릅니다. 예를 들어 서울에서 근저당이 ${h.date(H.tables[0].from)} 전에 설정되었다면 지금 계약했어도 그 전 표의 한도가 적용됩니다. 등기사항증명서 을구에서 가장 먼저 접수된 근저당의 날짜를 확인하세요.` },
      { q: '임차권등기 뒤 그 집에 새로 들어가도 괜찮나요?', a: '보증금을 크게 잃을 수 있습니다. 임차권등기가 된 주택에 나중에 들어온 세입자는 소액임차인이라도 최우선변제를 받지 못합니다(주택임대차보호법 제3조의3 제6항). 등기부 을구에 주택임차권 등기가 남아 있다면 앞선 세입자의 보증금이 아직 남았다는 뜻이므로, 계약 전에 반드시 확인하세요.' },
    ],
  },
  en: {
    slug: 'lease-registration-order',
    nav: 'Lease registration order',
    card: 'Keep your deposit rights when you move out unpaid: what a lease registration order does, what it costs and your priority share.',
    title: `Lease registration order 2026: cost and ${formatWon(seoulNow.priority, 'en')} priority`,
    description: `Lease registration order in Korea 2026: move out and keep your deposit rights. Filing costs and the small-tenant priority share, up to ${formatWon(seoulNow.priority, 'en')} in Seoul.`,
    h1: 'Lease registration order in Korea 2026: move out and keep your deposit rights',
    intro: (h) => `If your lease has ended and the landlord has not returned your deposit, a lease registration order lets you move out without losing your rank. Filing it yourself costs about ${h.won(h.M.fraisRegistre(2).total)} in court fees and taxes, and at auction a small tenant can be repaid up to ${h.won(seoulNow.priority)} ahead of mortgage lenders.`,
    resume: (h) => {
      const f = h.M.fraisRegistre(2);
      return `A lease registration order (imchagwon deunggi myeongnyeong, 임차권등기명령) is a court order, requested by the tenant alone, that records the lease in the property register when the lease has ended and the deposit has not been returned (Housing Lease Protection Act, article 3-3). Once the registration is entered, the tenant keeps the opposability (daehangnyeok, 대항력) gained by moving in and registering the address, and the priority right that comes with a fixed date (hwakjeong ilja, 확정일자), even after moving out; a tenant who lacked them acquires them. You file with the district court, branch court or municipal court where the home is. Doing it yourself costs ${h.won(f.inji)} in stamp duty, ${h.won(f.songdal)} in service fees and ${h.won(f.taxe)} in registration and education tax, plus a registry fee charged by the court, and all of it can later be claimed from the landlord. If the home goes to auction, a tenant whose deposit is under the regional limit is repaid a fixed sum ahead of mortgage lenders (article 8). Which table applies depends on the date of the first mortgage on the home, not on the date of your lease.`;
    },
    body: (h) => {
      const f = h.M.fraisRegistre(2);
      return `
<h2>When you can apply for a lease registration order</h2>
<p>Two conditions: the lease has ended, and the deposit has not been returned, in whole or in part (${h.src('jutaek3_3', 'Housing Lease Protection Act art. 3-3(1)')}). The lease may have ended at its term, by your notice after a tacit renewal, or by agreement. You do not need the landlord's consent or a judgment.</p>
<p>File with the district court, branch court or municipal court with jurisdiction over the home. Attach the lease contract, your resident registration abstract and proof that the lease ended, such as a certified letter or text messages (${h.src('imchaRule', 'Rules on lease registration order procedure')}). How to send that notice is explained on the ${h.a('naeyong-jeungmyeong', 'certified letter cost')} page. A bank that lent you the deposit can also apply on your behalf (para. 9).</p>

<h2>What changes once it is registered</h2>
<ul>
<li><strong>You can move without losing your rights.</strong> After registration you may change your address and hand back the keys while keeping opposability and priority (para. 5). Wait until the registration actually appears in the register; moving out after the decision but before registration can cost you your rank.</li>
<li><strong>The landlord does not have to receive the papers first.</strong> Since a 2023 amendment, the court can have the order registered before it is served on the landlord, which matters when the landlord has stopped answering.</li>
<li><strong>The next tenant loses priority repayment.</strong> Anyone who rents the same home after the registration cannot claim the small-tenant priority (para. 6), which is why new tenants should check the register.</li>
<li><strong>The landlord pays the costs.</strong> What you spent on the application and registration can be claimed from the landlord (para. 8).</li>
</ul>
<p>The order does not get your money back by itself; you still need an enforceable title. If the landlord does not dispute the debt, a ${h.a('jigeup-myeongnyeong', 'payment order')} is the fastest route; if the landlord contests it, see the ${h.a('minsa-sosong', 'civil lawsuit cost')} page. With a judgment you can force an auction of the home and claim a share of the proceeds.</p>

<h2>Filing costs if you do it yourself</h2>
${h.table(['Item', 'Amount', 'Legal basis'], [
  ['Stamp duty (inji, 인지)', h.won(f.inji), 'Civil Litigation Stamps Act art. 9'],
  [`Service fees (${h.num(P.court.songdal.counts.imchagwon)} rounds × 2 parties)`, h.won(f.songdal), 'Supreme Court service fee rules'],
  ['Registration tax + local education tax', h.won(f.taxe), 'Local Tax Act arts. 28, 151'],
  ['Total (registry fee not included)', h.won(f.total), ''],
], `One tenant and one landlord. One service round costs ${h.won(P.court.songdal.unit)}.`, ['l', 'r', 'l'])}
<p>The registration tax (deungnok myeonheose, 등록면허세) is based on the monthly rent where there is one, but never less than the minimum of ${h.won(R.registrationTax)} (${h.src('jibangse28', 'Local Tax Act art. 28')}); a jeonse lease with no monthly rent pays the minimum. Local education tax adds ${h.pct(R.educationTax / R.registrationTax, 0)} of that, ${h.won(R.educationTax)}.</p>
<p><strong>The registry commission fee is left out of the total on purpose.</strong> It is what the court pays the registry office to enter the order, and the amount read from the fee rule, the amount on court help pages and the amount printed on common filing forms do not match. Ask the court's civil service desk before you file. People recognised as jeonse fraud victims are temporarily exempt from it. A judicial scrivener (beommusa, 법무사) charges a separate fee with no official scale, so it is not calculated here.</p>

<h2>Small-tenant priority repayment at auction</h2>
<p>At auction, proceeds are normally paid in order of registration, so a tenant behind a large mortgage may get little. ${h.src('jutaek8', 'Article 8')} makes an exception for small deposits: a tenant whose deposit is within the regional limit is repaid a fixed sum before mortgage lenders (choeusseon byeonje, 최우선변제). Three conditions apply:</p>
<ol>
<li>You registered your address and moved in before the auction commencement was registered. A registered lease keeps this condition met after you move out.</li>
<li>Your deposit is within the regional limit of ${h.src('jutaekSi11', 'Decree art. 11')}.</li>
<li>You file a claim for distribution with the auction court before the deadline.</li>
</ol>
<p>The amount is capped by ${h.src('jutaekSi10', 'Decree art. 10')} and can never exceed ${h.pct(H.halfOfSale, 0)} of the value of the home (art. 10(2)). Several small tenants in the same building share that half in proportion to their deposits; a household living together counts as one tenant.</p>

<h2>Which table applies: the first mortgage decides</h2>
<p>The limits rise every few years and new tables apply to current tenants too. But each amendment carries a transitional rule: a creditor who already held a mortgage or similar security before the change is ranked under the old table. In practice, the table is chosen by <strong>the date of the earliest security right on the home</strong>, not by your contract date. A recent lease on a home with an old mortgage can therefore fall under an older, lower table.</p>
${h.table(enteteBareme(h), bareme(h), 'Deposit limit / priority amount. Column dates refer to the first security right on the home. Region names follow the current decree; under older tables some cities, such as Gimpo, Icheon and Pyeongtaek, sat in a different band.', ['l', 'r', 'r', 'r', 'r'])}
${h.table(['Region', 'Deposit', 'First mortgage', 'Sale price', 'Priority share'], exemples(h), 'Worked with the same engine as the calculator. A sale price triggers the half-of-value cap.', ['l', 'r', 'l', 'r', 'r'])}

<h2>Gwangju: check with the court</h2>
<p>Gwangju Metropolitan City merged into the new Jeonnam-Gwangju integrated special city in 2026. The merger act says other laws that refer to a metropolitan city are read as including the integrated special city, but articles 10 and 11 of the decree have not been amended. Which band applies to the former Gwangju city area, and to the Jeollanam-do areas now merged with it, is unsettled. If your home is there, confirm with the auction court; the calculator follows the decree wording as written.</p>

<h2>What this calculator does not do</h2>
<ul>
<li>It does not split the priority share between several small tenants, or against other claims of the same top rank, such as certain unpaid wages.</li>
<li>Older tables for security rights created before ${h.date(H.tables[H.tables.length - 1].from)} are not included.</li>
<li>Commercial leases follow a different table under the Commercial Building Lease Protection Act.</li>
<li>It cannot say how much of the rest of your deposit you will recover by rank, because that depends on the other creditors.</li>
</ul>
<p>If the same landlord cannot repay several tenants, also check the ${h.a('jeonse-sagi', 'jeonse fraud victim criteria')}: auction deferral and the priority purchase right are only open to recognised victims.</p>`;
    },
    faqs: (h) => [
      { q: 'Lease registration order: can I move out as soon as I apply?', a: 'No. Your rights survive the move only once the registry has actually entered the lease in the property register (Housing Lease Protection Act art. 3-3(5)). Print the register from the online registry, check that the lease appears in section B (eulgu, 을구), then change your address and move. Moving earlier can cost you your rank.' },
      { q: 'Lease registration order: what does it cost in total?', a: `Filing yourself, expect ${h.won(R.inji)} in stamp duty, ${h.won(h.M.fraisRegistre(2).songdal)} in service fees for two parties and ${h.won(R.registrationTax + R.educationTax)} in registration and education tax, plus the court's registry fee, whose amount differs between official sources, so ask the court. You can claim all of it back from the landlord (art. 3-3(8)).` },
      { q: 'Lease registration order: what if the landlord never picks up the papers?', a: 'Since the 2023 amendment (Act No. 19356), the court can have the order registered before it is served on the landlord, so an unreachable landlord no longer blocks it. Service still matters for the payment order or lawsuit you need to recover the money, so prepare an address correction or service by public notice there.' },
      { q: 'Priority repayment: is it based on my lease date?', a: `No. Under the decree's transitional rules, the table depends on the date of the first mortgage or other security right on the home. In Seoul, a mortgage registered before ${h.date(H.tables[0].from)} means the earlier, lower table applies even to a lease signed today. Check the earliest filing date in section B of the register.` },
      { q: 'Lease registration order: is it safe to rent a home that has one?', a: 'It carries real risk. A tenant who moves into a home after a lease registration has been entered gets no small-tenant priority repayment, however small the deposit (Housing Lease Protection Act art. 3-3(6)). A registered lease in section B means a previous tenant is still owed money, so check the register before signing.' },
    ],
  },
});
