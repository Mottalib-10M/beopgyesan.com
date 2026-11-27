/**
 * 지급명령 (민사소송법 제462조 이하) : coût de la demande, puis ce qui s'ajoute quand le débiteur fait 이의.
 * Chiffres : P.court via h.P / moteur via h.M. Seuls les numéros d'articles, les années et le délai d'이의 (2주,
 * absent de params) sont écrits en clair.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatWon } from '../../lib/format';

const C = P.court;
const PART = 1 / C.inji.multipliers.jigeup;
const R = C.songdal.counts.jigeup;
const CAS = [2_000_000, 5_000_000, 10_000_000, 30_000_000, 50_000_000, 100_000_000];
const frac = (h: Helpers) => h.num(PART);
const neuf = (h: Helpers) => h.num(C.inji.efile * 10);
/** Coût du 지급명령 et supplément en cas d'이의 (1 créancier + 1 débiteur). */
const cas = (h: Helpers, soga: number, efile: boolean) => {
  const j = h.M.courtCost(soga, 'jigeup', 2, efile);
  const s = h.M.courtCost(soga, h.M.instance(soga), 2, efile);
  return { j, s, plusInji: s.inji - j.inji, plusSongdal: Math.max(0, s.songdal - j.songdal) };
};

export default defineGuide({
  id: 'jigeup-myeongnyeong',
  group: 'proces',
  order: 2,
  mini: 'jigeup',
  related: ['minsa-sosong', 'apryu', 'naeyong-jeungmyeong', 'byeonhosa-biyong'],
  sources: ['minso462', 'inji7', 'inji16', 'jigeupGuide', 'songdal', 'sochok3'],
  ko: {
    slug: 'jigeup-myeongnyeong',
    nav: '빌려준 돈: 지급명령',
    card: '지급명령 신청 비용과, 채무자가 이의했을 때 더 내야 하는 인지대·송달료를 계산합니다.',
    title: `지급명령 비용 2026: 인지대 ${PART}분의 1, 송달료 ${R}회분 계산`,
    description: `지급명령 비용 2026: 인지대는 같은 금액 소장의 ${PART}분의 1, 송달료는 당사자마다 ${R}회분입니다. 채무자가 이의해 소송이 되면 더 낼 차액도 계산합니다.`,
    h1: '지급명령 비용 2026: 신청 비용과 이의 뒤 추가 비용',
    intro: (h) => {
      const c = cas(h, 10_000_000, false), e = cas(h, 10_000_000, true);
      return `청구 원금을 넣으면 신청 비용과, 채무자가 이의했을 때 더 낼 돈이 바로 나옵니다. <!--ex-->${h.man(10_000_000)}을 받을 채권자가 채무자 1명을 상대로 지급명령을 신청하면 법원에 ${h.won(c.j.total)}을 냅니다(전자소송이면 ${h.won(e.j.total)}). 채무자가 이의하면 소송으로 바뀌고 인지대 차액 ${h.won(c.plusInji)}을 더 냅니다.<!--/ex-->`;
    },
    resume: (h) => {
      const c = cas(h, 10_000_000, false);
      return `지급명령은 돈이나 대체물, 유가증권의 일정 수량을 달라는 청구에 대해 법원이 변론 없이 신청서만 보고 채무자에게 지급을 명하는 절차입니다(민사소송법 제462조). 신청서에는 같은 금액의 소장에 붙일 인지액의 ${frac(h)}분의 1을 붙이고(민사소송 등 인지법 제7조), 전자소송으로 내면 다시 10분의 ${neuf(h)}만 냅니다(같은 법 제16조). 송달료는 채권자와 채무자를 합친 당사자 1명당 ${h.num(R)}회분이며 1회분은 ${h.won(C.songdal.unit)}입니다. ${h.man(10_000_000)}을 채무자 1명에게 청구하면 종이 신청서 기준으로 인지대 ${h.won(c.j.inji)}, 송달료 ${h.won(c.j.songdal)}, 합계 ${h.won(c.j.total)}입니다. 채무자가 지급명령 정본을 송달받은 날부터 2주 안에 이의신청을 하면 지급명령은 그 범위에서 효력을 잃고, 신청한 때에 소가 제기된 것으로 봅니다(민사소송법 제470조, 제472조). 이때 채권자는 소장 인지액에서 이미 낸 금액을 뺀 차액을 보정해야 합니다. 이의가 없으면 지급명령은 확정판결과 같은 효력을 가집니다(제474조).`;
    },
    body: (h) => `
<h2>지급명령이 맞는 사건, 맞지 않는 사건</h2>
<p>지급명령은 다툼이 없는 돈 문제를 빨리 끝내기 위한 절차입니다. 법원은 채무자를 부르지 않고 채권자가 낸 서류만 봅니다(${h.src('minso462', '민사소송법 제462조')}). 빌려준 돈, 받지 못한 물품대금이나 공사대금, 밀린 월세처럼 액수가 분명하고 채무자도 갚을 돈이 있다는 점을 크게 다투지 않을 때 잘 맞습니다.</p>
<p>반대로 채무자가 "이미 갚았다", "그런 약속을 한 적 없다"고 다툴 것이 뻔하다면 처음부터 소송을 내는 편이 낫습니다. 이의가 들어오면 결국 소송으로 넘어가고, 그사이 몇 주가 흐르기 때문입니다. 또 같은 조 단서에 따라 지급명령은 국내에서 공시송달 아닌 방법으로 송달할 수 있을 때만 쓸 수 있습니다. 채무자가 어디 사는지 모르면 지급명령으로는 끝낼 수 없습니다.</p>

<h2>신청 비용은 세 가지 규칙으로 정해집니다</h2>
<ol>
<li><strong>인지대:</strong> 같은 금액으로 소장을 낼 때의 인지액을 먼저 구하고, 그 ${frac(h)}분의 1을 붙입니다(${h.src('inji7', '민사소송 등 인지법 제7조')}). 계산 결과가 ${h.won(C.inji.minimum)}보다 적으면 ${h.won(C.inji.minimum)}을 내고, 그 이상이면 ${h.won(C.inji.truncate)} 미만은 버립니다.</li>
<li><strong>전자소송 감액:</strong> 전자소송 사이트로 신청하면 인지액의 10분의 ${neuf(h)}만 냅니다(${h.src('inji16', '같은 법 제16조')}).</li>
<li><strong>송달료:</strong> 당사자 1명당 ${h.num(R)}회분을 미리 냅니다. 채권자 1명과 채무자 1명이면 2명분입니다. 1회분은 ${h.date(C.songdal.since)}부터 ${h.won(C.songdal.unit)}입니다(${h.src('songdal', '법원 공지')}, ${h.src('jigeupGuide', '대법원 나홀로소송 안내')}).</li>
</ol>
${h.table(['청구 원금', '인지대 (종이)', '인지대 (전자)', '송달료 (2명)', '합계 (전자)'], CAS.map((s) => {
  const p = cas(h, s, false), e = cas(h, s, true);
  return [h.man(s), h.won(p.j.inji), h.won(e.j.inji), h.won(e.j.songdal), h.won(e.j.total)];
}), '채권자 1명, 채무자 1명. 이 페이지 계산기와 같은 엔진으로 계산했습니다.', ['l', 'r', 'r', 'r', 'r'])}
<p>소가에는 원금만 넣습니다. 이자나 지연손해금은 함께 청구해도 소가에 더하지 않습니다. 연대보증인을 함께 상대로 하면 채무자가 2명이 되어 송달료가 1명분 늘어납니다. 인지대는 채무자 수와 상관없이 청구 금액으로만 정해집니다.</p>

<h2>채무자가 이의하면: 소송으로 넘어갈 때 더 내는 돈</h2>
<p>채무자는 지급명령 정본을 송달받은 날부터 2주 안에 이의신청을 할 수 있습니다. 이 기간은 불변기간이라 법원이 늘려 주지 않습니다. 이의신청서에는 이유를 적지 않아도 됩니다. 적법한 이의가 들어오면 지급명령은 이의한 범위에서 효력을 잃고, 처음 신청한 날에 소송을 낸 것으로 봅니다(민사소송법 제470조, 제472조).</p>
<p>그다음 법원은 채권자에게 인지를 보정하라고 명령합니다. 소장 인지액에서 이미 낸 지급명령 인지액을 뺀 차액을 정해진 기간 안에 내야 하고, 내지 않으면 지급명령 신청서가 각하됩니다(민사소송법 제473조). 송달료도 소송 기준 회분에 모자라는 만큼 더 내라는 보정명령이 함께 나오는 것이 보통입니다. 사건은 소가에 따라 소액사건이나 단독사건으로 배당됩니다.</p>
${h.table(['청구 원금', '낸 인지대', '소장 인지대', '보정할 차액', '추가 송달료 (추정)'], CAS.map((s) => {
  const e = cas(h, s, true);
  return [h.man(s), h.won(e.j.inji), h.won(e.s.inji), h.won(e.plusInji), h.won(e.plusSongdal)];
}), '전자소송, 당사자 2명 기준. 추가 송달료는 소송 회분에서 지급명령 회분을 뺀 추정치입니다.', ['l', 'r', 'r', 'r', 'r'])}
<p>결국 이의가 들어와도 처음부터 소송을 낸 것보다 법원 비용이 더 들지는 않습니다. 잃는 것은 시간입니다. 소송으로 넘어간 뒤의 변호사 비용과 지면 물어줄 금액은 ${h.a('minsa-sosong', '민사소송 총비용 계산')}에서 따져 볼 수 있습니다.</p>

<h2>이의가 없으면: 확정과 강제집행</h2>
<p>2주가 지나도록 이의가 없으면 지급명령은 확정되고 확정판결과 같은 효력이 생깁니다(민사소송법 제474조). 확정된 지급명령으로 강제집행을 할 때는 원칙적으로 집행문을 따로 받지 않고 지급명령 정본만으로 할 수 있습니다(민사집행법 제58조). 신청 때 낸 인지대와 송달료는 신청서에 독촉절차비용으로 적어 두면 지급명령에 함께 들어가 채무자에게 받을 수 있습니다.</p>
<p>지급명령 신청서에는 원금과 함께 지연손해금도 적습니다. 정본이 채무자에게 송달된 다음 날부터는 ${h.src('sochok3', '소송촉진 등에 관한 특례법 제3조')}의 연 ${h.pct(C.interest.litigation, 0)}를 청구하는 것이 일반적입니다. 채무자가 확정 뒤에도 갚지 않으면 월급이나 통장을 압류하게 되는데, 이때 채무자에게 남겨야 하는 금액은 ${h.a('apryu', '압류금지 금액 계산')}에서 확인할 수 있습니다.</p>

<h2>신청 절차와 자주 하는 실수</h2>
<ul>
<li><strong>어디에:</strong> 채무자의 주소지 등을 관할하는 지방법원이나 시·군법원에 냅니다. 전자소송 사이트에서는 공동인증서나 간편인증으로 접수하고 인지대와 송달료를 바로 납부합니다.</li>
<li><strong>주소:</strong> 채무자 주소가 틀려 송달되지 않으면 주소보정명령이 옵니다. 이때 채권자는 주소를 고치는 대신 소송으로 바꿔 달라고 신청할 수도 있습니다(민사소송법 제466조).</li>
<li><strong>증거:</strong> 법원은 서류만 보므로 차용증, 계좌이체 내역, 문자 메시지처럼 돈을 줬다는 자료를 붙이는 것이 좋습니다.</li>
<li><strong>먼저 독촉하기:</strong> 신청 전에 갚으라는 뜻을 문서로 남기려면 ${h.a('naeyong-jeungmyeong', '내용증명 요금과 효력')}을 참고하십시오.</li>
</ul>

<h2>이 계산기가 하지 않는 것</h2>
<p>송달이 여러 번 실패해 늘어나는 송달료, 전자송달에 동의한 당사자 몫을 빼는 계산은 넣지 않았습니다. 변호사에게 맡길 때의 수임료는 ${h.a('byeonhosa-biyong', '변호사 비용 계산')}에서 따로 다룹니다. 채무자가 이의할지는 계산할 수 없고, 이 사이트는 법률사무소가 아니므로 개별 사건에 대한 판단은 법원 민원실이나 대한법률구조공단(국번 없이 132)에 문의하십시오.</p>`,
    faqs: (h) => {
      const t = cas(h, 30_000_000, true);
      return [
        { q: '지급명령 이의신청 기간 2주는 언제부터 세나요?', a: `채무자가 지급명령 정본을 송달받은 날부터 2주입니다(민사소송법 제470조). 신청한 날이나 법원이 명령을 내린 날이 아닙니다. 이 기간은 불변기간이라 늘어나지 않으며, 2주 안에 이의가 없으면 지급명령은 확정판결과 같은 효력을 가집니다. 정본을 받은 날은 우체국 배달 기록이나 전자소송 송달 내역으로 확인할 수 있습니다.` },
        { q: '지급명령에 이의가 들어오면 인지대를 얼마나 더 내나요?', a: `소장 인지액에서 이미 낸 지급명령 인지액을 뺀 차액입니다. 원금 ${h.man(30_000_000)}을 전자소송으로 신청했다면 ${h.won(t.j.inji)}을 냈으므로 ${h.won(t.plusInji)}을 더 냅니다. 법원이 정한 기간 안에 보정하지 않으면 신청서가 각하됩니다. 송달료도 소송 기준에 모자라는 만큼 더 내라는 보정명령이 함께 오는 경우가 많습니다.` },
        { q: '지급명령 신청 비용도 채무자에게 받을 수 있나요?', a: `받을 수 있습니다. 신청서에 인지대와 송달료를 독촉절차비용으로 적으면 지급명령 주문에 원금과 함께 들어갑니다. 확정되면 원금, 지연손해금, 독촉절차비용을 한꺼번에 강제집행할 수 있습니다. 쓰고 남은 송달료는 사건이 끝난 뒤 돌려받습니다. 신청서에 비용을 적지 않으면 나중에 따로 받기 어려우므로 빠뜨리지 않는 것이 좋습니다.` },
        { q: '지급명령을 하려는데 채무자 주소를 모르면 어떻게 하나요?', a: `지급명령은 공시송달로 보낼 수 없습니다(민사소송법 제462조 단서). 주소보정명령을 받으면 주민등록초본을 발급받아 주소를 고치거나, 소송으로 바꿔 달라고 신청할 수 있습니다(제466조). 소송에서는 공시송달이 가능합니다. 주민등록초본은 보정명령서를 가지고 주민센터에서 발급받을 수 있습니다.` },
        { q: '지급명령이 확정되면 바로 통장 압류가 되나요?', a: `확정된 지급명령 정본으로 채권압류 및 추심명령을 따로 신청해야 합니다. 원칙적으로 집행문은 필요 없습니다(민사집행법 제58조). 압류 신청에는 인지대 ${h.won(C.inji.fixed.apryu)}과 송달료가 들고, 채무자의 생계비에 해당하는 금액은 압류할 수 없습니다. 어느 은행에 계좌가 있는지 모르면 재산명시나 재산조회 신청을 먼저 검토합니다.` },
      ];
    },
  },
  en: {
    slug: 'payment-order',
    nav: 'Payment order',
    card: 'What a Korean payment order costs to file, and what you add if the debtor objects.',
    title: `Payment order Korea 2026: 1/${PART} stamp, ${R} service rounds`,
    description: `Payment order Korea 2026: the stamp is 1/${PART} of a lawsuit stamp and each party pays ${R} service rounds at ${formatWon(C.songdal.unit, 'en')}. See the extra cost if the debtor objects.`,
    h1: 'Payment order Korea 2026: filing cost and cost after an objection',
    intro: (h) => {
      const c = cas(h, 10_000_000, false), e = cas(h, 10_000_000, true);
      return `Enter the amount owed to see the filing cost and what you add if the debtor objects. <!--ex-->A creditor owed ${h.won(10_000_000)} who files a payment order against one debtor pays the court ${h.won(c.j.total)} (${h.won(e.j.total)} online). If the debtor objects, the case becomes a lawsuit and the creditor tops up the stamp by ${h.won(c.plusInji)}.<!--/ex-->`;
    },
    resume: (h) => {
      const c = cas(h, 10_000_000, false);
      return `A payment order (jigeup myeongnyeong, 지급명령) is a Korean court order, issued on the papers without a hearing, telling a debtor to pay money, fungible goods or a set quantity of securities (Civil Procedure Act, art. 462). The application carries 1/${frac(h)} of the stamp duty a complaint for the same amount would carry (Civil Litigation Stamp Act, art. 7), and online filing cuts that to ${neuf(h)}/10 (art. 16). Service fees are ${h.num(R)} rounds per party, creditor and debtor counted together, at ${h.won(C.songdal.unit)} a round. For a ${h.won(10_000_000)} claim against one debtor filed on paper, that is ${h.won(c.j.inji)} in stamp duty plus ${h.won(c.j.songdal)} in service fees, ${h.won(c.j.total)} in total. If the debtor files an objection (iui sincheong, 이의신청) within two weeks of being served, the order lapses to that extent and the claim is treated as a lawsuit filed on the day of the application (arts. 470 and 472). The creditor must then pay the difference up to the full complaint stamp. Without an objection, the order has the same force as a final judgment (art. 474).`;
    },
    body: (h) => `
<h2>When a payment order fits, and when it does not</h2>
<p>A payment order is built for money disputes where the facts are not really contested. The court does not hear the debtor; it reads what the creditor files (${h.src('minso462', 'Civil Procedure Act, art. 462')}). It suits an unpaid personal loan, an unpaid invoice for goods or building work, or rent arrears, where the amount is clear and the debtor is unlikely to deny owing it.</p>
<p>If the debtor will plainly say "I already paid" or "I never agreed to that", a lawsuit from the start is usually better: an objection sends the case to a lawsuit anyway, a few weeks later. The same article also limits payment orders to debtors who can be served in Korea by a method other than service by public notice (gongsi songdal, 공시송달). If you do not know where the debtor lives, a payment order cannot finish the job.</p>

<h2>Three rules set the filing cost</h2>
<ol>
<li><strong>Stamp duty:</strong> work out the stamp a complaint for the same amount would carry, then take 1/${frac(h)} of it (${h.src('inji7', 'Civil Litigation Stamp Act, art. 7')}). Below ${h.won(C.inji.minimum)} you pay ${h.won(C.inji.minimum)}; above that, anything under ${h.won(C.inji.truncate)} is dropped.</li>
<li><strong>Online discount:</strong> filing through the e-court system cuts the stamp to ${neuf(h)}/10 (${h.src('inji16', 'art. 16')}).</li>
<li><strong>Service fees:</strong> ${h.num(R)} rounds for each party, so one creditor and one debtor pay for two. A round has cost ${h.won(C.songdal.unit)} since ${h.date(C.songdal.since)} (${h.src('songdal', 'court notice')}; ${h.src('jigeupGuide', 'Supreme Court self-help guide')}).</li>
</ol>
${h.table(['Principal', 'Stamp (paper)', 'Stamp (online)', 'Service fees (2)', 'Total (online)'], CAS.map((s) => {
  const p = cas(h, s, false), e = cas(h, s, true);
  return [h.won(s), h.won(p.j.inji), h.won(e.j.inji), h.won(e.j.songdal), h.won(e.j.total)];
}), 'One creditor, one debtor. Computed by the same engine as the calculator above.', ['l', 'r', 'r', 'r', 'r'])}
<p>Enter the principal only. Interest and late-payment damages can be claimed in the same application but are not added to the claim value. Naming a joint guarantor as a second debtor adds one party's service fees; the stamp depends only on the amount, not on how many debtors there are.</p>

<h2>If the debtor objects: what you add when it becomes a lawsuit</h2>
<p>The debtor has two weeks from the day the order is served to object. This is a peremptory period: the court cannot extend it. No reasons are needed in the objection. A valid objection makes the order lapse to the extent objected to, and the claim is treated as a lawsuit filed on the day you applied (Civil Procedure Act, arts. 470 and 472).</p>
<p>The court then orders the creditor to make up the stamp: the full complaint stamp minus what was paid for the payment order. If you miss the deadline set by the court, the application is dismissed (art. 473). The court usually asks at the same time for the service rounds still missing for a lawsuit. The case then goes to a small-claims or single-judge bench depending on the amount.</p>
${h.table(['Principal', 'Stamp paid', 'Lawsuit stamp', 'Top-up', 'Extra service fees (est.)'], CAS.map((s) => {
  const e = cas(h, s, true);
  return [h.won(s), h.won(e.j.inji), h.won(e.s.inji), h.won(e.plusInji), h.won(e.plusSongdal)];
}), 'Online filing, two parties. Extra service fees are an estimate: lawsuit rounds minus payment-order rounds.', ['l', 'r', 'r', 'r', 'r'])}
<p>So an objection does not make the court fees higher than suing in the first place; what you lose is time. Lawyer fees after the switch, and what you might repay if you lose, are covered on the ${h.a('minsa-sosong', 'total cost of a civil lawsuit')} page.</p>

<h2>No objection: finality and enforcement</h2>
<p>Once the two weeks pass without an objection, the order becomes final and has the same effect as a final judgment (art. 474). Enforcement on a final payment order normally needs no separate certificate of enforcement (jiphaengmun, 집행문): the certified copy of the order is enough (Civil Execution Act, art. 58). If you list the stamp and service fees as costs of the summary procedure (dokchok jeolcha biyong, 독촉절차비용) in the application, they are included in the order and recoverable from the debtor.</p>
<p>The application can also claim late-payment damages. From the day after the order is served on the debtor, creditors commonly claim the ${h.pct(C.interest.litigation, 0)} annual rate under the ${h.src('sochok3', 'Act on Expedition of Legal Proceedings, art. 3')}. If the debtor still does not pay, the next step is garnishing a salary or bank account; what the debtor must be left with is on the ${h.a('apryu', 'seizure-protected amount')} page.</p>

<h2>Filing steps and common mistakes</h2>
<ul>
<li><strong>Where:</strong> the district or municipal court for the debtor's address, among other venues. On the e-court site you log in with a Korean certificate or simple authentication and pay the stamp and service fees online. The site works in Korean only.</li>
<li><strong>Address:</strong> if service fails because the address is wrong, the court sends an order to correct it. You may instead ask for the case to be turned into a lawsuit (Civil Procedure Act, art. 466).</li>
<li><strong>Evidence:</strong> the judge decides on paper, so attach the loan note, bank transfer records or messages showing the debt.</li>
<li><strong>Demand first:</strong> to put a written demand on record before filing, see the ${h.a('naeyong-jeungmyeong', 'certified letter')} page.</li>
</ul>

<h2>What the calculator leaves out</h2>
<p>It does not add extra service fees after repeated failed service, and it does not remove the share of a party who accepted electronic service. Your own lawyer's fee is covered on the ${h.a('byeonhosa-biyong', 'lawyer fees')} page. Nobody can compute whether the debtor will object. This site is not a law firm; for your own case, ask the court's civil service desk or the Korea Legal Aid Corporation (대한법률구조공단, phone 132).</p>`,
    faqs: (h) => {
      const t = cas(h, 30_000_000, true);
      return [
        { q: 'Payment order: when does the two-week objection period start?', a: `It starts on the day the debtor is served with the order, not the day you applied or the day the court issued it (Civil Procedure Act, art. 470). The period cannot be extended. If no objection arrives within it, the order has the same force as a final judgment.` },
        { q: 'Payment order: how much more stamp duty if the debtor objects?', a: `You pay the full complaint stamp minus what you already paid. For a ${h.won(30_000_000)} claim filed online you paid ${h.won(t.j.inji)}, so the top-up is ${h.won(t.plusInji)}. If you do not pay within the period the court sets, the application is dismissed.` },
        { q: 'Payment order: can I recover the filing cost from the debtor?', a: `Yes. List the stamp and service fees in the application as costs of the summary procedure and they are written into the order alongside the principal. Once final, you can enforce principal, late damages and these costs together. Unused service fees are refunded when the case ends.` },
        { q: 'Payment order: what if I do not know the debtor’s address?', a: `A payment order cannot be served by public notice (Civil Procedure Act, art. 462, proviso). When the court asks you to correct the address, you can obtain the debtor's resident registration abstract, or ask to turn the case into a lawsuit, where service by public notice is allowed (art. 466).` },
        { q: 'Payment order: can I freeze a bank account as soon as it is final?', a: `You still apply separately for a garnishment and collection order, using the final order; a certificate of enforcement is normally not needed (Civil Execution Act, art. 58). The garnishment stamp is ${h.won(C.inji.fixed.apryu)} plus service fees, and the debtor's protected living amount cannot be taken.` },
      ];
    },
  },
});
