/**
 * 전세사기피해자법 : conditions de victime (제3조, plafond de dépôt), aides (17·20·25조), part protégée par le
 * 최우선변제 (M.priorite) et reste à risque. Aucune promesse sur la décision du 전세사기피해지원위원회.
 */
import { defineGuide } from '../../lib/guide-types';
import type { Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan, formatWon, displayDate } from '../../lib/format';

const H = P.housing;
const J = H.jeonse;
/** Cas d'exemple : dépôt, région, date du premier 근저당. */
const CAS: Array<[number, string, string]> = [
  [20_000_000, 'other', '2024-03-04'],
  [80_000_000, 'metro', '2023-09-01'],
  [150_000_000, 'seoul', '2024-03-04'],
  [150_000_000, 'seoul', '2022-01-10'],
  [250_000_000, 'seoul', '2024-03-04'],
  [550_000_000, 'seoul', '2024-03-04'],
];
const nomRegion = (id: string, l: 'ko' | 'en') => { const r = H.regions.find((x) => x.id === id)!; return l === 'en' ? r.en : r.ko; };
const exemples = (h: Helpers) => {
  const en = h.lang === 'en';
  return CAS.map(([depot, reg, d]) => {
    const p = h.M.priorite(reg, depot, d);
    const cap = depot <= J.depositMax ? (en ? 'Met' : '충족') : depot <= J.depositMax + J.depositMaxRaise ? (en ? 'Only if cap raised' : '한도 상향 시만') : (en ? 'Not met' : '미충족');
    const note = p.eligible && p.montant >= depot ? (en ? ' (whole deposit covered: excluded)' : ' (전액 보호: 제외 사유)') : '';
    return [h.man(depot), nomRegion(reg, h.lang), h.date(d), cap, h.man(p.montant) + note, h.man(depot - p.montant)];
  });
};

export default defineGuide({
  id: 'jeonse-sagi',
  group: 'proces',
  order: 6,
  mini: 'jeonse',
  related: ['imchagwon-deunggi', 'jigeup-myeongnyeong', 'minsa-sosong', 'apryu'],
  sources: ['jeonse3', 'jeonse17', 'jeonse20', 'jeonse25', 'jutaek8', 'jutaekSi10'],
  ko: {
    slug: 'jeonse-sagi',
    nav: '전세사기 피해',
    card: '전세사기 피해자 보증금 요건과 최우선변제로 지켜지는 몫, 남는 위험 금액을 계산합니다.',
    title: `전세사기 피해자 2026: 보증금 ${formatMan(J.depositMax, 'ko')} 요건과 피해액 계산`,
    description: `전세사기 피해자 2026: 특별법은 보증금 ${formatMan(J.depositMax, 'ko')} 이하(최대 ${formatMan(J.depositMax + J.depositMaxRaise, 'ko')})를 요건으로 ${displayDate(J.lawUntil, 'ko-KR')}까지 적용됩니다. 최우선변제 몫과 남는 보증금을 계산합니다.`,
    h1: '전세사기 피해자 2026: 보증금 요건과 지켜지는 금액',
    intro: (h) => `전세사기피해자법은 보증금이 ${h.man(J.depositMax)} 이하인 세입자를 피해자 요건의 하나로 보고, 위원회가 지역에 따라 ${h.man(J.depositMaxRaise)}까지 한도를 올릴 수 있습니다. 법은 ${h.date(J.lawUntil)}까지 효력이 있으므로 그 전에 피해자 결정을 신청해야 합니다.`,
    resume: (h) => `「전세사기피해자 지원 및 주거안정에 관한 특별법」(전세사기피해자법)은 집주인의 기망이나 보증금 반환 의사 없이 계약해 여러 세입자가 보증금을 돌려받지 못하는 경우, 피해자로 결정된 세입자에게 경매 유예, 우선매수권, 공공 매입 같은 지원을 주는 법입니다. 제3조 제1항에 따른 요건은 네 가지로, 전입신고와 확정일자(또는 임차권등기)를 갖췄을 것, 보증금이 ${h.man(J.depositMax)} 이하일 것(전세사기피해지원위원회가 시·도별로 ${h.man(J.depositMaxRaise)}까지 상향 가능), 여러 명의 피해가 생겼거나 예상될 것, 집주인의 기망이나 반환 의사 없음이 의심될 것입니다. 보증보험으로 보증금 전액을 돌려받을 수 있거나, 보증금 전액이 소액임차인 최우선변제로 보호되는 경우는 제외됩니다(제2항). 법은 ${h.date(J.lawUntil)}까지 효력이 있고, 그 전에 신청했거나 결정을 받은 사람은 이후에도 지원을 받습니다. 피해자 여부는 위원회가 사안마다 심의해 정하므로, 계산기는 보증금 요건과 최우선변제 몫만 보여 줍니다.`,
    body: (h) => `
<h2>전세사기 피해자로 인정받는 네 가지 요건</h2>
<p>${h.src('jeonse3', '전세사기피해자법 제3조 제1항')}은 다음 요건을 모두 갖춘 임차인을 전세사기피해자로 봅니다.</p>
<ol>
<li><strong>대항력과 확정일자</strong>: 전입신고와 입주로 대항력을 갖추고 확정일자를 받았을 것. 이사했더라도 임차권등기나 전세권 등기를 마쳤다면 인정됩니다.</li>
<li><strong>보증금 한도</strong>: 보증금이 ${h.man(J.depositMax)} 이하일 것. 위원회는 시·도별 사정을 고려해 ${h.man(J.depositMaxRaise)}의 범위에서 이 한도를 올릴 수 있으므로, 최대 ${h.man(J.depositMax + J.depositMaxRaise)}까지 인정될 수 있습니다.</li>
<li><strong>다수 피해</strong>: 집주인의 파산, 회생, 경매나 공매 개시 등으로 여러 임차인의 피해가 발생했거나 발생할 것이 예상될 것.</li>
<li><strong>사기 의심</strong>: 집주인이 보증금을 돌려줄 능력 없이 주택을 사들였거나, 돌려줄 의사 없이 계약했다고 의심할 만한 상당한 이유가 있을 것.</li>
</ol>
<p>반대로 제3조 제2항은 다음 경우를 제외합니다. 전세보증금반환보증 같은 보증으로 보증금 전액을 돌려받을 수 있는 경우, 보증금 전액이 소액임차인 최우선변제로 보호되는 경우, 대항력이나 우선변제권을 행사해 보증금 전액을 회수할 수 있는 경우입니다. 그래서 보증금이 아주 적은 세입자는 오히려 특별법 대상이 아닐 수 있습니다.</p>

<h2>최우선변제로 지켜지는 몫과 남는 위험</h2>
<p>피해자 결정과 별개로, 보증금이 지역별 한도 이하인 세입자는 경매에서 일정액을 근저당권자보다 먼저 받습니다(${h.src('jutaek8', '주택임대차보호법 제8조')}, ${h.src('jutaekSi10', '시행령 제10조')}). 이 표는 계약일이 아니라 그 집에 처음 설정된 근저당의 날짜로 정해집니다. 아래 표는 계산기와 같은 엔진으로 보증금 가운데 최우선변제로 보호되는 몫과 남는 금액을 계산한 것입니다. 남는 금액은 확정일자 순위에 따라 배당받거나, 피해자 지원으로 메워야 하는 부분입니다.</p>
${h.table(['보증금', '지역', '첫 근저당', '보증금 요건', '최우선변제', '남는 금액'], exemples(h), '최우선변제는 주택가액의 절반 한도와 다른 소액임차인과의 안분 전 금액입니다.', ['r', 'l', 'l', 'l', 'r', 'r'])}
<p>최우선변제와 임차권등기에 관한 자세한 내용은 ${h.a('imchagwon-deunggi', '임차권등기명령과 최우선변제 계산')}에서 다룹니다.</p>

<h2>피해자로 결정되면 받을 수 있는 지원</h2>
<ul>
<li><strong>경매 유예·정지</strong>(${h.src('jeonse17', '제17조')}): 피해자가 신청하면 법원은 살고 있는 집의 경매를 ${h.num(J.auctionDeferMaxYears)}년 이내에서 유예하거나 정지할 수 있고, 필요하면 다시 연장할 수 있습니다. 국세와 지방세 체납으로 인한 공매도 매각을 미룰 수 있습니다(제18조, 제19조).</li>
<li><strong>우선매수권</strong>(${h.src('jeonse20', '제20조')}): 경매에서 피해자는 최고가매수신고가격과 같은 값으로, 그 신고가 없으면 최저매각가격으로 집을 우선 매수하겠다고 신고할 수 있습니다.</li>
<li><strong>공공주택사업자 매입</strong>(${h.src('jeonse25', '제25조')}): 피해자가 원하면 한국토지주택공사(LH) 같은 공공주택사업자가 우선매수권을 넘겨받아 집을 사고, 피해자는 그 집에 공공임대로 계속 살 수 있습니다.</li>
<li><strong>2026년 개정 사항</strong>: 법률 제21634호로 최소 지원금과 선지급금 제도(제25조의9 이하), 회생·파산에서 일부 채권을 면책하지 않는 특례(제25조의13)가 도입되었습니다. 금액과 지급 요건은 국토교통부와 시·도 안내를 확인하세요.</li>
</ul>
<p>임차권등기명령을 할 때 법원에 내는 등기촉탁 수수료도 피해자는 한시적으로 면제받습니다.</p>

<h2>신청 절차와 기한</h2>
<p>피해자 결정은 주택이 있는 시·도에 신청합니다. 시·도가 사실관계를 조사한 뒤 국토교통부 전세사기피해지원위원회가 심의·의결하고, 그 결과를 통지합니다. 결정은 위원회가 사안마다 내리는 것이어서, 요건을 갖춘 것처럼 보여도 인정 여부를 미리 장담할 수 없습니다. 계약서, 확정일자가 찍힌 서류, 주민등록초본, 등기사항증명서, 집주인과 주고받은 연락 기록을 갖춰 두세요.</p>
<p>이 법은 ${h.date(J.lawUntil)}까지 효력이 있습니다(부칙 제2조). 그 전에 신청했거나 결정을 받은 사람은 기한이 지나도 지원이 이어집니다. 일부 오래된 안내에는 더 이른 종료일이 적혀 있는데, 2025년 개정으로 유효기간이 늘어난 것을 반영하지 않은 것입니다.</p>

<h2>피해자 결정과 함께 해야 할 일</h2>
<ul>
<li><strong>대항력 유지</strong>: 결정 전에 이사해야 한다면 먼저 ${h.a('imchagwon-deunggi', '임차권등기명령')}을 신청하고 등기를 확인한 뒤 이사하세요.</li>
<li><strong>보증보험 청구</strong>: 전세보증금반환보증에 가입했다면 보증기관에 이행을 청구합니다. 보증으로 전액을 받을 수 있으면 특별법 대상에서는 빠집니다.</li>
<li><strong>집행권원 확보</strong>: 경매를 신청하거나 배당을 받으려면 판결이나 확정된 지급명령이 필요합니다. ${h.a('jigeup-myeongnyeong', '지급명령')}이나 ${h.a('minsa-sosong', '보증금반환 소송')} 비용을 확인하세요.</li>
<li><strong>형사 고소</strong>: 사기 피해는 수사기관에 고소할 수 있지만, 형사 절차는 보증금을 돌려주는 절차가 아닙니다.</li>
</ul>

<h2>광주광역시 지역은 법원에 확인하세요</h2>
<p>광주광역시는 2026년 전남광주통합특별시로 통합되었습니다. 주택임대차보호법 시행령의 지역 구분은 아직 개정되지 않아, 옛 광주광역시와 통합된 전라남도 지역에 어느 최우선변제 구간이 적용될지 분명하지 않습니다. 이 지역 주택이라면 배당 법원에 확인하는 것이 안전합니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<ul>
<li>피해자로 인정될지는 판단하지 않습니다. 보증금 요건 한 가지만 확인합니다.</li>
<li>위원회가 실제로 어느 시·도의 한도를 얼마나 올렸는지는 반영하지 않고, 법이 허용하는 최대 범위만 보여 줍니다.</li>
<li>경매에서 확정일자 순위로 얼마를 더 배당받을지, 2026년 개정의 최소 지원금이 얼마인지는 계산하지 않습니다.</li>
</ul>`,
    faqs: (h) => [
      { q: `전세사기 피해자는 보증금 ${h.man(J.depositMax)}을 넘으면 신청 못 하나요?`, a: `신청은 할 수 있지만 보증금 요건은 원칙적으로 ${h.man(J.depositMax)} 이하입니다. 전세사기피해지원위원회는 시·도별 사정을 고려해 ${h.man(J.depositMaxRaise)}까지 한도를 올릴 수 있어 최대 ${h.man(J.depositMax + J.depositMaxRaise)}까지 인정될 수 있습니다(전세사기피해자법 제3조 제1항 제2호). 내 지역에 상향이 적용되는지는 시·도에 확인하세요.` },
      { q: '전세사기 특별법은 언제까지 신청할 수 있나요?', a: `이 법은 ${h.date(J.lawUntil)}까지 효력이 있습니다(부칙 제2조, 2025년 개정으로 연장). 그 전에 시·도에 피해자 결정을 신청했거나 이미 결정을 받은 사람은 기한 뒤에도 지원을 계속 받습니다. 기한이 다시 연장될지는 아직 정해지지 않았으므로 미루지 않는 것이 좋습니다. 신청은 주택이 있는 시·도에 합니다.` },
      { q: '전세사기 피해자로 결정되면 경매가 바로 멈추나요?', a: `자동으로 멈추지는 않습니다. 피해자가 경매 법원에 유예나 정지를 신청해야 하고, 법원이 ${h.num(J.auctionDeferMaxYears)}년 이내에서 유예·정지할 수 있습니다(전세사기피해자법 제17조). 세금 체납에 따른 공매는 세무서나 지자체에 매각 유예를 따로 신청합니다(제18조, 제19조). 그동안 우선매수나 LH 매입을 준비할 수 있습니다.` },
      { q: '전세사기 피해 보증금이 최우선변제로 전부 보호되면 어떻게 되나요?', a: '보증금 전액이 소액임차인 최우선변제로 보호되는 경우는 피해자 결정에서 제외됩니다(전세사기피해자법 제3조 제2항). 이때는 특별법 지원 대신 경매 절차에서 배당요구를 해 최우선변제금을 받으면 됩니다. 다만 주택가액의 절반 한도나 다른 소액임차인과의 안분 때문에 실제로는 전액을 못 받을 수 있습니다.' },
      { q: '전세사기 우선매수권은 어떻게 쓰나요?', a: '피해자로 결정된 세입자는 살고 있는 집의 경매에서 최고가매수신고가격과 같은 값으로, 그 신고가 없으면 최저매각가격으로 우선 매수하겠다고 신고할 수 있습니다(전세사기피해자법 제20조). 직접 살 형편이 안 되면 이 권리를 LH 같은 공공주택사업자에게 넘겨 집을 사게 하고 공공임대로 계속 살 수 있습니다(제25조).' },
    ],
  },
  en: {
    slug: 'jeonse-fraud',
    nav: 'Jeonse fraud',
    card: 'Check the deposit test for jeonse fraud victims, the share protected by priority repayment and what remains at risk.',
    title: `Jeonse fraud victim Korea 2026: ${formatWon(J.depositMax, 'en')} deposit test`,
    description: `Jeonse fraud victim support in Korea 2026: deposits up to ${formatWon(J.depositMax, 'en')}, raisable locally, until ${displayDate(J.lawUntil, 'en-GB')}. See what priority repayment still protects.`,
    h1: 'Jeonse fraud victim in Korea 2026: the deposit test and what stays protected',
    intro: (h) => `The Jeonse Fraud Special Act treats a deposit of up to ${h.won(J.depositMax)} as one of the victim conditions, and a committee can raise that cap by up to ${h.won(J.depositMaxRaise)} in a given region. The act runs until ${h.date(J.lawUntil)}, so apply before then.`,
    resume: (h) => `The Special Act on Support for Jeonse Fraud Victims and Housing Stability (jeonsesagi pihaeja beop, 전세사기피해자법) helps tenants who cannot get their deposit back because a landlord rented out homes without the means or intention to repay, leaving several tenants unpaid. Victims recognised under it can obtain auction deferral, a priority right to buy the home and purchase of the home by a public housing provider. Article 3(1) sets four conditions: opposability with a fixed date, or a registered lease; a deposit of ${h.won(J.depositMax)} or less, which the Jeonse Fraud Victim Support Committee may raise by up to ${h.won(J.depositMaxRaise)} for a given province or city; actual or expected losses for several tenants; and reasonable suspicion of deceit or no intention to repay. Article 3(2) excludes tenants whose whole deposit is covered by a guarantee or by small-tenant priority repayment. The act is in force until ${h.date(J.lawUntil)}, and anyone who applied or was recognised before then stays covered. The committee decides each case, so this calculator only checks the deposit test and the priority share.`,
    body: (h) => `
<h2>The four conditions for jeonse fraud victim status</h2>
<p>Under ${h.src('jeonse3', 'article 3(1) of the Special Act')}, a tenant is a jeonse fraud victim when all of the following are met:</p>
<ol>
<li><strong>Opposability and a fixed date</strong>: you registered your address, moved in and obtained a fixed date (hwakjeong ilja, 확정일자). If you have moved out, a registered lease or a registered jeonse right also counts.</li>
<li><strong>Deposit cap</strong>: the deposit is ${h.won(J.depositMax)} or less. The committee may raise this cap by up to ${h.won(J.depositMaxRaise)} depending on the province or city, so up to ${h.won(J.depositMax + J.depositMaxRaise)} can qualify.</li>
<li><strong>Several victims</strong>: the landlord's bankruptcy, rehabilitation, auction or public sale has caused, or is expected to cause, losses for several tenants.</li>
<li><strong>Suspected deceit</strong>: there are substantial grounds to suspect the landlord bought the home without the means to repay or signed without intending to repay.</li>
</ol>
<p>Article 3(2) then excludes three situations: a guarantee, such as a jeonse deposit return guarantee, will repay the whole deposit; the whole deposit is protected by small-tenant priority repayment; or you can recover the whole deposit by exercising your own opposability or priority rights. A very small deposit can therefore fall outside the act.</p>

<h2>The share protected by priority repayment, and what remains at risk</h2>
<p>Separately from victim status, a tenant whose deposit is within the regional limit is repaid a fixed sum at auction before mortgage lenders (${h.src('jutaek8', 'Housing Lease Protection Act art. 8')}, ${h.src('jutaekSi10', 'Decree art. 10')}). The table that applies depends on the date of the first mortgage on the home, not your contract date. The figures below come from the same engine as the calculator. The remainder is what you would recover by rank, or what victim support has to cover.</p>
${h.table(['Deposit', 'Region', 'First mortgage', 'Deposit test', 'Priority share', 'Remaining'], exemples(h), 'Priority share before the half-of-value cap and before sharing with other small tenants.', ['r', 'l', 'l', 'l', 'r', 'r'])}
<p>Priority repayment and moving out safely are covered in detail on the ${h.a('imchagwon-deunggi', 'lease registration order and priority repayment')} page.</p>

<h2>Support available once you are recognised</h2>
<ul>
<li><strong>Auction deferral or suspension</strong> (${h.src('jeonse17', 'art. 17')}): at the victim's request, the court may defer or suspend the auction of the home for up to ${h.num(J.auctionDeferMaxYears)} year, and can extend it. Public sales for unpaid national or local taxes can also be deferred (arts. 18, 19).</li>
<li><strong>Priority purchase right</strong> (${h.src('jeonse20', 'art. 20')}): at auction, the victim may declare a priority purchase at the highest bid or, with no bid, at the minimum sale price.</li>
<li><strong>Purchase by a public provider</strong> (${h.src('jeonse25', 'art. 25')}): the victim can hand this right to a public housing provider such as the Korea Land and Housing Corporation (LH), which buys the home and lets the victim stay on as a public-rental tenant.</li>
<li><strong>2026 amendment</strong>: Act No. 21634 added a minimum support payment and advance payments (art. 25-9 onward) and a rule that keeps certain claims out of discharge in rehabilitation or bankruptcy (art. 25-13). Check amounts and conditions with the Ministry of Land, Infrastructure and Transport or your provincial office.</li>
</ul>
<p>Recognised victims are also temporarily exempt from the court registry fee when they file a lease registration order.</p>

<h2>How to apply, and the deadline</h2>
<p>You apply to the province or metropolitan government where the home is. It investigates, then the Jeonse Fraud Victim Support Committee (jeonsesagi pihae jiwon wiwonhoe, 전세사기피해지원위원회) at the Ministry deliberates and notifies the result. The committee decides case by case, so no one can promise recognition in advance, even when the conditions look met. Gather your contract, the document bearing your fixed date, your resident registration abstract, the property register and your messages with the landlord.</p>
<p>The act is in force until ${h.date(J.lawUntil)} (supplementary provision art. 2). People who applied or were recognised before that keep their support afterwards. Some older guides give an earlier end date; they predate the 2025 amendment that extended its term.</p>

<h2>What to do alongside the application</h2>
<ul>
<li><strong>Keep your opposability</strong>: if you must move before a decision, first obtain a ${h.a('imchagwon-deunggi', 'lease registration order')} and check it is registered.</li>
<li><strong>Claim on your guarantee</strong>: if you bought a deposit return guarantee, claim from the guarantor. Full cover takes you out of the act.</li>
<li><strong>Get an enforceable title</strong>: to force an auction or receive a distribution you need a judgment or a final payment order. Compare the cost of a ${h.a('jigeup-myeongnyeong', 'payment order')} and a ${h.a('minsa-sosong', 'deposit return lawsuit')}.</li>
<li><strong>Criminal complaint</strong>: you can report the fraud to the police, but a criminal case does not return your deposit.</li>
</ul>

<h2>Gwangju: check with the court</h2>
<p>Gwangju Metropolitan City merged into the Jeonnam-Gwangju integrated special city in 2026. The regional bands of the Housing Lease Protection Decree have not been amended, so the band that applies to the former city and the merged Jeollanam-do areas is unsettled. If your home is there, confirm with the auction court.</p>

<h2>What this calculator does not do</h2>
<ul>
<li>It does not decide whether you will be recognised as a victim; it checks the deposit condition only.</li>
<li>It does not know which regions the committee has actually raised the cap for; it shows the maximum the act allows.</li>
<li>It does not estimate your distribution by rank at auction or the amount of the 2026 minimum support payment.</li>
</ul>`,
    faqs: (h) => [
      { q: `Jeonse fraud: can I apply if my deposit is over ${h.won(J.depositMax)}?`, a: `You can apply, but the basic deposit condition is ${h.won(J.depositMax)} or less. The Jeonse Fraud Victim Support Committee may raise it by up to ${h.won(J.depositMaxRaise)} for a province or city, so deposits up to ${h.won(J.depositMax + J.depositMaxRaise)} can qualify (Special Act art. 3(1)2). Ask your provincial office whether a raised cap applies where you live.` },
      { q: 'Jeonse fraud: what is the deadline to apply under the Special Act?', a: `The act is in force until ${h.date(J.lawUntil)} (supplementary provision art. 2, as extended in 2025). If you applied to your provincial office or were recognised before that date, your support continues afterwards. No further extension has been decided, so do not wait.` },
      { q: 'Jeonse fraud: does recognition stop the auction of my home?', a: `Not automatically. You must ask the auction court, which may defer or suspend the auction for up to ${h.num(J.auctionDeferMaxYears)} year (Special Act art. 17). For a tax-related public sale, ask the tax office or local government to defer it (arts. 18, 19). That time lets you prepare a priority purchase or an LH purchase.` },
      { q: 'Jeonse fraud: what if my whole deposit is covered by priority repayment?', a: 'Then you are excluded from victim status (Special Act art. 3(2)), and you recover the money by filing a distribution claim in the auction instead. In practice you may still receive less, because the priority share cannot exceed half the value of the home and is shared with other small tenants.' },
      { q: 'Jeonse fraud: how does the priority purchase right work?', a: 'A recognised victim may declare, at the auction of the home, a priority purchase at the highest bid or, with no bid, at the minimum sale price (Special Act art. 20). If you cannot afford to buy, you can pass the right to a public housing provider such as LH, which buys the home and lets you stay as a public-rental tenant (art. 25).' },
    ],
  },
});
