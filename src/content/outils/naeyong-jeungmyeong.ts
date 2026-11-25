/**
 * 내용증명 : tarif (고시 제2026-45호, P.court.post via M.contenuCertifie) et ce que la lettre prouve ou ne fait pas :
 * preuve de date et de contenu, aucun effet forcé, 최고 et interruption de prescription (민법 제174조, 6개월 en clair,
 * absent de params).
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { contenuCertifie } from '../../lib/engine/court';
import { formatWon } from '../../lib/format';

const Po = P.court.post;
const UN = contenuCertifie(1).total;
const CAS: Array<[number, number, boolean]> = [[1, 1, false], [2, 1, false], [3, 1, false], [2, 1, true], [2, 2, false], [5, 1, true]];
const fee = (h: Helpers, p: number, d: number, b: boolean) => h.M.contenuCertifie(p, d, b);

export default defineGuide({
  id: 'naeyong-jeungmyeong',
  group: 'proces',
  order: 5,
  mini: 'naeyong',
  related: ['jigeup-myeongnyeong', 'minsa-sosong', 'imchagwon-deunggi', 'byeonhosa-biyong'],
  sources: ['post', 'minso462', 'jigeupGuide', 'jutaek3_3'],
  ko: {
    slug: 'naeyong-jeungmyeong',
    nav: '내용증명 요금',
    card: '내용증명 우편 요금을 장수와 받는 사람 수로 계산하고, 법적으로 무엇을 증명하는지 설명합니다.',
    title: `내용증명 비용 2026: 1장 ${formatWon(UN, 'ko')}, 우체국 요금 계산`,
    description: `내용증명 비용 2026: 1장짜리 1통은 ${formatWon(UN, 'ko')}이고 한 장마다 ${formatWon(Po.certExtraPage, 'ko')}이 더 붙습니다. 고시 제2026-45호 요금으로 배달증명까지 계산하고 효력도 설명합니다.`,
    h1: '내용증명 비용 2026: 우체국 요금과 법적 효력',
    intro: (h) => `우체국 창구에서 1장짜리 내용증명을 1명에게 보내면 ${h.won(UN)}입니다. 한 장 늘 때마다 ${h.won(Po.certExtraPage)}, 받는 사람이 1명 늘 때마다 내용증명 수수료 ${h.won(Po.certExtraRecipient)}과 등기 우편요금이 더 듭니다.`,
    resume: (h) => {
      const b = fee(h, 2, 1, true);
      return `내용증명은 우체국이 어떤 내용의 문서를 언제, 누가, 누구에게 보냈는지를 등본으로 증명해 주는 등기우편입니다. 같은 문서를 3부 만들어 1부는 상대방에게 보내고, 1부는 우체국이 보관하며, 1부는 보낸 사람이 가집니다. 요금은 과학기술정보통신부 고시 제2026-45호에 따라 규격 우편요금 ${h.won(Po.letter)}, 등기 수수료 ${h.won(Po.registered)}, 내용증명 수수료 첫 장 ${h.won(Po.certFirstPage)}, 추가 장마다 ${h.won(Po.certExtraPage)}을 더합니다. 1장이면 ${h.won(UN)}이고, 2장에 받은 날짜까지 증명하는 배달증명 ${h.won(Po.deliveryProof)}을 더하면 ${h.won(b.total)}입니다. 내용증명 자체에는 상대방에게 돈을 내게 하거나 무언가를 하게 할 강제력이 없습니다. 증명하는 것은 문서를 보낸 날짜와 내용뿐입니다. 다만 채무 이행을 요구하는 최고로 쓰면, 그로부터 6개월 안에 소송이나 지급명령, 압류 같은 절차를 밟을 때 소멸시효가 최고한 때 중단된 것으로 봅니다(민법 제174조).`;
    },
    body: (h) => `
<h2>내용증명이 증명하는 것과 하지 못하는 것</h2>
<p>내용증명은 "이런 내용의 편지를 이날 이 사람에게 보냈다"는 사실을 국가기관인 우체국이 확인해 주는 제도입니다. 나중에 상대방이 "그런 통지를 받은 적 없다", "그런 말은 없었다"고 할 때 등본이 증거가 됩니다. 우체국이 등본을 보관하므로 보낸 사람이 자기 등본을 잃어버려도 다시 증명받을 수 있습니다.</p>
<p>반대로 내용증명은 문서에 적힌 주장이 옳다는 것을 증명하지 않습니다. "1,000만 원을 갚으라"고 써 보내도 상대방에게 갚을 의무가 생기지 않고, 받은 사람이 답장할 의무도 없습니다. 판결이나 확정된 지급명령과 달리 내용증명으로는 압류 같은 강제집행을 할 수 없습니다. 내용증명은 분쟁의 기록을 남기고 상대방에게 압박을 주는 수단이며, 실제로 돈을 받으려면 ${h.a('jigeup-myeongnyeong', '지급명령')}이나 ${h.a('minsa-sosong', '민사소송')}으로 넘어가야 합니다.</p>

<h2>요금은 네 가지를 더해 정해집니다</h2>
<p>요금은 ${h.src('post', '과학기술정보통신부 고시 제2026-45호')}가 정합니다. 우체국 창구에서 보내는 일반 내용증명은 다음 항목을 더합니다.</p>
${h.table(['항목', '요금', '붙는 단위'], [
  ['규격 우편요금 (기본 무게)', h.won(Po.letter), '받는 사람 1명당'],
  ['등기 수수료', h.won(Po.registered), '받는 사람 1명당'],
  ['내용증명 수수료, 첫 장', h.won(Po.certFirstPage), '1통'],
  ['내용증명 수수료, 추가 장', h.won(Po.certExtraPage), '추가 1장마다'],
  ['같은 내용을 여러 명에게 (동문 내용증명)', h.won(Po.certExtraRecipient), '추가 수취인 1명마다'],
  ['배달증명 (발송 때 신청)', h.won(Po.deliveryProof), '받는 사람 1명당'],
], '과학기술정보통신부 고시 제2026-45호 별표', ['l', 'r', 'l'])}
<p>아래 표는 이 페이지 계산기와 같은 엔진으로 계산한 실제 예시입니다. 문서가 두꺼워 기본 무게 구간을 넘으면 우편요금이 조금 올라갑니다.</p>
${h.table(['장수', '받는 사람', '배달증명', '합계'], CAS.map(([p, d, b]) => [`${h.num(p)}장`, `${h.num(d)}명`, b ? '예' : '아니요', h.won(fee(h, p, d, b).total)]), '우체국 창구 발송, 규격 우편 기본 무게 기준', ['l', 'l', 'l', 'r'])}

<h2>법적으로 쓰이는 대표적인 경우</h2>
<h3>돈을 갚으라는 최고와 소멸시효</h3>
<p>빌려준 돈이나 받을 대금의 소멸시효가 얼마 남지 않았다면 내용증명으로 갚으라고 요구(최고)하는 것이 첫 단계가 될 수 있습니다. 최고만으로는 시효가 완전히 멈추지 않습니다. 최고 후 6개월 안에 재판상 청구, 지급명령 신청, 압류·가압류·가처분 같은 절차를 밟아야 시효가 최고한 때 중단된 것으로 인정됩니다(민법 제174조). 최고를 여러 번 보내도 6개월이 계속 늘어나지는 않는다는 것이 판례입니다. 따라서 내용증명을 보낸 날을 기록해 두고, 그로부터 6개월 안에 법원 절차를 시작해야 합니다.</p>
<h3>계약 해제 전의 이행 최고</h3>
<p>상대방이 계약을 이행하지 않을 때 계약을 해제하려면 보통 상당한 기간을 정해 이행하라고 먼저 최고해야 합니다(민법 제544조). 이 최고를 내용증명으로 보내면 언제 어떤 기한을 주었는지 다툼이 없어집니다.</p>
<h3>채권양도 통지</h3>
<p>받을 돈을 다른 사람에게 넘길 때, 채무자가 아닌 제3자에게도 양도를 주장하려면 확정일자 있는 증서로 통지해야 합니다(민법 제450조). 내용증명 우편은 그 발송일이 확정일자로 인정되므로 이 용도로 널리 쓰입니다.</p>
<h3>임대차 관련 통지</h3>
<p>임대인이 계약 갱신을 거절하거나 임차인이 계약 해지를 알릴 때도 내용증명이 흔히 쓰입니다. 보증금을 돌려받지 못한 채 이사해야 한다면 통지와 별도로 ${h.a('imchagwon-deunggi', '임차권등기명령')}을 신청해 대항력을 지켜야 합니다(${h.src('jutaek3_3', '주택임대차보호법 제3조의3')}).</p>

<h2>배달증명은 언제 필요한가</h2>
<p>의사표시는 상대방에게 도달한 때 효력이 생깁니다(민법 제111조). 내용증명은 보낸 날짜와 내용을 증명할 뿐, 상대방이 언제 받았는지는 따로 증명하지 않습니다. 해지 통보처럼 도달한 날짜가 기간 계산의 기준이 되는 경우에는 발송할 때 배달증명을 함께 신청하는 것이 좋습니다. 상대방이 정당한 이유 없이 수령을 거절해도 도달한 것으로 볼 수 있다는 판례가 있으나, 주소가 틀려 반송되면 도달로 인정되지 않습니다.</p>

<h2>보내는 방법</h2>
<ol>
<li>보낼 문서를 같은 내용으로 3부 준비합니다. 보내는 사람과 받는 사람의 이름과 주소를 문서 안에 적습니다.</li>
<li>가까운 우체국 창구에 문서 3부와 봉투를 가져가 내용증명으로 보내겠다고 말합니다. 인터넷우체국에서도 보낼 수 있는데, 이 경우 요금 구성이 창구와 다를 수 있습니다.</li>
<li>등기번호가 적힌 영수증과 우체국 확인이 찍힌 등본 1부를 받아 보관합니다. 등기번호로 배달 결과를 조회할 수 있습니다.</li>
</ol>
<p>상대방이 기한까지 답하지 않으면 다음 단계는 법원입니다. 다툼이 없는 금전 채권이면 ${h.a('jigeup-myeongnyeong', '지급명령 비용 계산')}부터 보십시오(${h.src('minso462', '민사소송법 제462조')}, ${h.src('jigeupGuide', '대법원 나홀로소송 안내')}).</p>

<h2>이 계산기가 하지 않는 것</h2>
<p>계산기는 우체국 창구 요금만 계산합니다. 무게가 기본 구간을 넘는 경우, 인터넷우체국 발송, 본인지정배달 같은 추가 서비스는 넣지 않았습니다. 문서를 어떻게 써야 하는지, 보낸 뒤 상대방이 어떻게 할지는 판단하지 않습니다. 이 사이트는 법률사무소가 아니므로 문안 작성이 필요하면 대한법률구조공단(국번 없이 132)이나 변호사와 상의하십시오. 변호사에게 맡길 때의 비용은 ${h.a('byeonhosa-biyong', '변호사 비용')}에서 다룹니다.</p>`,
    faqs: (h) => [
      { q: '내용증명을 보내면 상대방이 꼭 따라야 하나요?', a: `아닙니다. 내용증명은 어떤 내용의 문서를 언제 보냈는지만 우체국이 증명해 줄 뿐, 상대방에게 지급 의무나 답변 의무를 만들지 않습니다. 강제집행도 할 수 없습니다. 상대방이 응하지 않으면 지급명령이나 소송으로 판결 등 집행권원을 받아야 합니다. 다만 나중에 소송이 되면 언제 어떤 요구를 했는지 보여 주는 증거로 쓰입니다.` },
      { q: '내용증명으로 소멸시효를 멈출 수 있나요?', a: `내용증명으로 갚으라고 최고하면 시효 중단의 효과가 잠정적으로 생깁니다. 그러나 최고 후 6개월 안에 소송, 지급명령, 압류나 가압류 같은 절차를 밟지 않으면 효력이 없습니다(민법 제174조). 최고를 거듭해도 기간이 계속 늘어나지 않으므로 날짜를 꼭 기록해 두십시오. 시효가 이미 지난 채권은 내용증명으로 되살릴 수 없습니다.` },
      { q: '내용증명을 수취 거절하면 효력이 없나요?', a: `상대방이 정당한 이유 없이 받기를 거절했다면 상대방이 알 수 있는 상태에 놓인 것으로 보아 도달을 인정한 판례가 있습니다. 다만 주소가 틀리거나 폐문부재로 반송되면 도달로 보기 어렵습니다. 반송된 등기 봉투와 배달 조회 기록은 버리지 말고 증거로 보관하십시오. 주소를 다시 확인해 재발송하는 것도 방법입니다.` },
      { q: '내용증명을 여러 사람에게 같은 내용으로 보내면 요금은?', a: `동문 내용증명으로 보내면 내용증명 수수료는 첫 장 요금에 추가 수취인 1명마다 ${h.won(Po.certExtraRecipient)}이 붙고, 우편요금과 등기 수수료는 받는 사람마다 따로 냅니다. 1장을 2명에게 보내면 ${h.won(fee(h, 1, 2, false).total)}입니다. 받는 사람마다 별도 봉투로 발송됩니다. 연대보증인과 주채무자에게 함께 독촉할 때 흔히 이 방식을 씁니다.` },
      { q: '내용증명 배달증명은 꼭 해야 하나요?', a: `필수는 아닙니다. 그러나 해지 통보처럼 상대방이 받은 날부터 기간이 계산되는 경우에는 도달 날짜를 증명할 수 있도록 배달증명을 함께 신청하는 것이 안전합니다. 발송할 때 신청하면 받는 사람 1명당 ${h.won(Po.deliveryProof)}이 더 듭니다. 나중에 따로 신청하면 절차가 번거롭고 요금도 다르게 매겨집니다. 등기번호로 하는 배달 조회는 무료이지만 공식 증명서는 아닙니다.` },
    ],
  },
  en: {
    slug: 'certified-letter',
    nav: 'Certified letter',
    card: 'What a Korean certified letter (naeyong jeungmyeong) costs and what it proves in law.',
    title: `Certified letter Korea 2026: one page ${formatWon(UN, 'en')}, calculator`,
    description: `Certified letter Korea 2026: one page to one person costs ${formatWon(UN, 'en')}, each extra page ${formatWon(Po.certExtraPage, 'en')}, per notice 2026-45. Add recipients and proof of delivery here.`,
    h1: 'Certified letter Korea 2026: post office fees and legal effect',
    intro: (h) => `A one-page certified letter sent to one person from a post office counter costs ${h.won(UN)}. Each extra page adds ${h.won(Po.certExtraPage)}; each extra recipient adds ${h.won(Po.certExtraRecipient)} plus registered postage.`,
    resume: (h) => {
      const b = fee(h, 2, 1, true);
      return `A certified letter (naeyong jeungmyeong, 내용증명) is registered mail for which Korea Post certifies, by keeping a copy, what document was sent, when, by whom and to whom. You prepare three identical copies: one goes to the recipient, one stays at the post office and one is stamped and returned to you. Under Ministry of Science and ICT notice 2026-45, the fee adds standard postage of ${h.won(Po.letter)}, a registered-mail fee of ${h.won(Po.registered)}, and a certification fee of ${h.won(Po.certFirstPage)} for the first page and ${h.won(Po.certExtraPage)} for each extra page. One page costs ${h.won(UN)}; two pages with proof of delivery (baedal jeungmyeong, 배달증명, ${h.won(Po.deliveryProof)}) cost ${h.won(b.total)}. The letter has no binding force: it cannot make anyone pay or act, and it proves only the sending date and the content. Used as a formal demand for payment (choego, 최고), it can interrupt the limitation period, but only if you start a lawsuit, payment order, attachment or similar step within six months (Civil Act, art. 174).`;
    },
    body: (h) => `
<h2>What a certified letter proves, and what it does not</h2>
<p>The system lets Korea Post, a state body, confirm that "a letter with this content was sent to this person on this date". If the other side later says "I never got any notice" or "the letter said something else", your certified copy is the evidence. Because the post office keeps its own copy, you can have the content certified again even if you lose yours.</p>
<p>It does not prove that what you wrote is right. Writing "repay ₩10 million" creates no duty to repay, and the recipient need not reply. Unlike a judgment or a final payment order, a certified letter cannot be used to garnish wages or freeze an account. It is a way to put a dispute on record and apply pressure; to actually collect money you move on to a ${h.a('jigeup-myeongnyeong', 'payment order')} or a ${h.a('minsa-sosong', 'civil lawsuit')}.</p>

<h2>Four items make up the fee</h2>
<p>Fees are set by ${h.src('post', 'Ministry of Science and ICT notice 2026-45')}. A certified letter sent from a post office counter adds the following items.</p>
${h.table(['Item', 'Fee', 'Charged per'], [
  ['Standard postage (base weight)', h.won(Po.letter), 'recipient'],
  ['Registered-mail fee', h.won(Po.registered), 'recipient'],
  ['Certification fee, first page', h.won(Po.certFirstPage), 'letter'],
  ['Certification fee, each extra page', h.won(Po.certExtraPage), 'extra page'],
  ['Same text to several people (동문 내용증명)', h.won(Po.certExtraRecipient), 'extra recipient'],
  ['Proof of delivery (requested when sending)', h.won(Po.deliveryProof), 'recipient'],
], 'Ministry of Science and ICT notice 2026-45, annexed table', ['l', 'r', 'l'])}
<p>Worked examples below come from the same engine as the calculator. A thick letter that goes over the base weight band costs a little more in postage.</p>
${h.table(['Pages', 'Recipients', 'Proof of delivery', 'Total'], CAS.map(([p, d, b]) => [h.num(p), h.num(d), b ? 'Yes' : 'No', h.won(fee(h, p, d, b).total)]), 'Sent at a post office counter, standard base weight', ['l', 'l', 'l', 'r'])}

<h2>Common legal uses</h2>
<h3>Demanding payment and the limitation period</h3>
<p>If the limitation period on a loan or unpaid invoice is close to running out, a certified demand for payment is often the first step. A demand alone does not stop the clock for good. The limitation period is treated as interrupted on the date of the demand only if, within six months, you file a lawsuit, apply for a payment order, or obtain an attachment, provisional attachment or injunction (Civil Act, art. 174). Case law holds that sending demand after demand does not keep pushing the six months forward. Note the date of your letter and start a court step within that window.</p>
<h3>Notice before cancelling a contract</h3>
<p>To cancel a contract the other side has not performed, you usually first demand performance within a reasonable period (Civil Act, art. 544). Sending that demand by certified letter removes any argument about when, and with what deadline, it was given.</p>
<h3>Notice of assignment of a debt</h3>
<p>If you transfer a claim to someone else, notice of the assignment must bear a certified date to be relied on against third parties, not just the debtor (Civil Act, art. 450). The sending date of a certified letter counts as such a date, so this is a standard use.</p>
<h3>Lease notices</h3>
<p>Landlords refusing renewal and tenants ending a lease often give notice this way. If you must move out before your deposit is returned, also apply for a ${h.a('imchagwon-deunggi', 'lease registration order')} to keep your priority rights (${h.src('jutaek3_3', 'Housing Lease Protection Act, art. 3-3')}).</p>

<h2>When proof of delivery matters</h2>
<p>A declaration takes effect when it reaches the other party (Civil Act, art. 111). A certified letter proves the sending date and content, not the day it arrived. Where a deadline runs from receipt, such as a termination notice, ask for proof of delivery when you send it. Courts have held that a refusal to accept without good reason can still count as delivery, but a letter returned because the address was wrong does not.</p>

<h2>How to send one</h2>
<ol>
<li>Print three identical copies. Write the sender's and recipient's names and addresses in the document itself.</li>
<li>Take the three copies and an envelope to a post office counter and ask for naeyong jeungmyeong. Korea Post's online service can also send one, with a different fee structure.</li>
<li>Keep the receipt with the registered-mail number and your stamped copy. The number lets you track delivery.</li>
</ol>
<p>If there is no reply by your deadline, the next stop is the court. For an undisputed money claim, start with the ${h.a('jigeup-myeongnyeong', 'payment order cost')} page (${h.src('minso462', 'Civil Procedure Act, art. 462')}; ${h.src('jigeupGuide', 'Supreme Court self-help guide')}).</p>

<h2>What the calculator leaves out</h2>
<p>It covers counter fees only. Letters over the base weight, online sending and extras such as delivery to the named addressee only are not included. It does not judge how to word the letter or how the other side will react. This site is not a law firm; for drafting help, ask the Korea Legal Aid Corporation (phone 132) or a lawyer. What a lawyer charges is on the ${h.a('byeonhosa-biyong', 'lawyer fees')} page.</p>`,
    faqs: (h) => [
      { q: 'Certified letter Korea: does the recipient have to comply?', a: `No. Korea Post only certifies what was sent and when. The letter creates no duty to pay or reply, and it cannot be enforced. If the other side ignores it, you need an enforceable title such as a final payment order or a judgment before you can garnish anything.` },
      { q: 'Certified letter Korea: can it stop the limitation period?', a: `Only provisionally. A demand by certified letter interrupts the period only if you file a lawsuit, a payment order or an attachment within six months (Civil Act, art. 174). Repeated demands do not keep extending the window, so record the sending date.` },
      { q: 'Certified letter Korea: what if the recipient refuses it?', a: `Courts have treated an unjustified refusal as delivery, since the letter was put within the recipient's reach. A letter returned because of a wrong address or nobody at home is harder to count as delivered. Keep the returned envelope and the tracking record as evidence.` },
      { q: 'Certified letter Korea: what does it cost to send the same text to several people?', a: `The certification fee adds ${h.won(Po.certExtraRecipient)} for each extra recipient, and postage plus the registered fee are paid once per recipient. One page to two people costs ${h.won(fee(h, 1, 2, false).total)}. Each recipient gets a separate envelope. This is the usual way to chase a main debtor and a guarantor at the same time.` },
      { q: 'Certified letter Korea: do I need proof of delivery?', a: `It is optional. When a deadline runs from the day the other side receives the notice, such as a lease termination, proof of delivery fixes that date. Requested at sending, it adds ${h.won(Po.deliveryProof)} per recipient; asking later is more cumbersome.` },
    ],
  },
});
