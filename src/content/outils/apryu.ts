/**
 * Montants insaisissables (압류금지) : salaire, comptes, 생계비계좌, 퇴직금, assurances.
 * Tous les chiffres viennent de params-2026.json (h.P) ou du moteur (h.M).
 */
import { defineGuide } from '../../lib/guide-types';
import type { Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan, formatWon, displayDate } from '../../lib/format';

const S = P.seizure;
const SAL = [2_000_000, 3_000_000, 4_000_000, 5_000_000, 8_000_000, 12_000_000];
const avant = (h: Helpers) => h.M.ajouterJours(S.from, -1);

export default defineGuide({
  id: 'apryu',
  group: 'proces',
  order: 1,
  mini: 'apryu',
  related: ['jigeup-myeongnyeong', 'chaemu-jojeong', 'pasan', 'sinyong-hoebok'],
  sources: ['minjip246', 'minjip246_2', 'minjipSi3', 'minjipSi4', 'minjipSi7', 'minjipSi6'],
  ko: {
    slug: 'apryu',
    nav: '압류금지 금액',
    card: '월급과 통장에서 채권자가 가져갈 수 없는 돈을 압류명령 접수일 기준으로 계산합니다.',
    title: `압류금지 금액 2026: 월급·통장 ${formatMan(S.wageMin.after, 'ko')} 보호 계산`,
    description: `압류금지 금액 2026: ${displayDate(S.from, 'ko-KR')} 이후 접수된 압류명령은 월급 최저 ${formatMan(S.wageMin.after, 'ko')}, 통장 잔액 ${formatMan(S.deposit.after, 'ko')}까지 압류할 수 없습니다. 생계비계좌·퇴직금·보험금 기준까지 정리했습니다.`,
    h1: '압류금지 금액 2026: 월급과 통장에서 지켜지는 돈',
    intro: (h) => `${h.date(S.from)} 이후 접수된 압류명령부터 압류금지 금액은 세후 월급 가운데 최소 ${h.man(S.wageMin.after)}, 모든 통장 잔액을 합쳐 ${h.man(S.deposit.after)}입니다. 월급과 잔액을 넣으면 남는 돈과 압류될 수 있는 돈이 바로 나옵니다. 법원에서 받은 종이 맨 위에 '지급명령'이라고 써 있다면, 받은 날부터 2주 안에 그 법원에 이의신청서부터 내세요.`,
    resume: (h) => {
      const e = h.M.salaire(4_000_000);
      return `압류금지 금액은 채권자가 판결이나 지급명령으로 강제집행을 하더라도 채무자의 생계를 위해 남겨 두어야 하는 돈입니다. 「민사집행법」 제246조 제1항 제4호에 따라 월급은 절반을 압류할 수 없고, 그 절반이 시행령 제3조의 최저금액에 못 미치면 최저금액까지 보호됩니다. 이 최저금액은 ${h.date(S.from)} 이후 접수된 압류명령부터 ${h.man(S.wageMin.after)}이며, 그 전에 접수된 사건은 ${h.man(S.wageMin.before)}입니다. 월급이 많으면 시행령 제4조의 최고금액이 적용되어 보호액이 ${h.man(S.wageMaxBase)}에 초과분의 일부를 더한 금액으로 묶입니다. 예를 들어 세후 월급이 ${h.man(e.mensuel)}이면 ${h.man(e.protege)}은 남고 ${h.man(e.saisissable)}만 압류될 수 있습니다. 예금은 모든 금융기관 잔액을 합쳐 ${h.man(S.deposit.after)}까지(시행령 제7조), 퇴직금은 절반이 보호되며, 새로 생긴 생계비계좌(법 제246조의2)는 잔액과 한 달 입금액이 각각 ${h.man(S.livingAccount)} 이하일 때 보호됩니다.`;
    },
    body: (h) => {
      const old = avant(h);
      return `
<h2>무엇을 압류할 수 없나</h2>
<p>채권자가 법원에서 채권압류 및 추심명령을 받으면 채무자의 회사나 은행(제3채무자)은 채무자에게 줄 돈을 채권자에게 대신 지급합니다. 그래도 법은 채무자가 최소한의 생활을 이어 갈 수 있도록 일부 돈을 압류 대상에서 뺍니다. ${h.src('minjip246', '민사집행법 제246조')}가 정한 주요 압류금지채권은 다음과 같습니다.</p>
<ul>
<li><strong>급여</strong>: 월급, 상여금, 연금 성격의 급여 가운데 절반(제1항 제4호). 최저·최고금액은 시행령이 정합니다.</li>
<li><strong>퇴직금</strong>: 퇴직연금이나 퇴직금 같은 퇴직 급여의 절반(제1항 제5호).</li>
<li><strong>주택임대차 최우선변제금</strong>: 소액임차인이 먼저 돌려받는 보증금(제1항 제6호).</li>
<li><strong>보장성 보험금</strong>: 사망보험금, 치료비 보험금, 해약·만기환급금의 일부(시행령 제6조).</li>
<li><strong>생계비계좌</strong>: 압류금지 전용 계좌의 잔액(제1항 제8호, 제246조의2).</li>
<li><strong>예금</strong>: 개인별 예금 잔액 가운데 시행령이 정한 금액(제1항 제9호).</li>
</ul>
<p>판결을 받기까지의 절차와 비용은 ${h.a('jigeup-myeongnyeong', '지급명령 비용과 절차')}에서 다룹니다. 이 페이지는 그다음 단계, 곧 압류가 들어왔을 때 무엇이 남는지를 계산합니다.</p>

<h2>월급 계산법: 절반, 최저금액, 최고금액</h2>
<p>기본은 월급의 절반입니다. 여기서 월급은 회사가 주는 총액이 아니라 소득세, 지방소득세, 국민연금·건강보험·고용보험 같은 4대보험을 뺀 세후 금액으로 보는 것이 법원 실무입니다. 이 절반에 두 가지 한도가 붙습니다.</p>
<ul>
<li><strong>최저금액</strong>(${h.src('minjipSi3', '시행령 제3조')}): 절반이 ${h.man(S.wageMin.after)}보다 적으면 ${h.man(S.wageMin.after)}까지 보호합니다. 월급 자체가 그보다 적으면 전액이 보호됩니다.</li>
<li><strong>최고금액</strong>(${h.src('minjipSi4', '시행령 제4조')}): 절반이 ${h.man(S.wageMaxBase)}을 넘으면, 보호액은 ${h.man(S.wageMaxBase)}에 (절반 − ${h.man(S.wageMaxBase)})의 ${h.pct(S.wageMaxShare, 0)}를 더한 금액에 그칩니다. 세후 월급이 ${h.man(S.wageMaxBase * 2)}을 넘을 때만 문제가 됩니다.</li>
</ul>
<p>회사가 두 곳 이상이거나 월급과 상여금처럼 급여가 여러 종류이면 모두 더한 다음 한 번에 계산합니다(시행령 제5조).</p>
<p>지금은 아래 금액이 적용됩니다. ${h.date(S.from)} 전에 이미 접수된 압류만 옛 기준 ${h.man(S.wageMin.before)}으로 계산합니다.</p>
${h.table(['세후 월급 (세금·보험료 빼고 손에 받는 돈)', '보호되는 금액', '압류 가능한 금액'], SAL.map((m) => {
  const n = h.M.salaire(m);
  return [h.man(m), h.man(n.protege), h.man(n.saisissable)];
}), `매달 기준. 계산기와 같은 엔진으로 계산한 값입니다.`, ['l', 'r', 'r'])}

<h2>기준일: 압류명령 신청을 접수한 날</h2>
<p>최저금액과 예금 보호액은 ${h.date(S.from)}부터 ${h.man(S.wageMin.before)}에서 ${h.man(S.wageMin.after)}으로 올랐습니다. 개정 시행령 부칙은 이 금액을 그날 이후 <strong>접수된 압류명령 신청사건</strong>에 적용합니다. 그러니 월급이 들어온 날이나 결정문을 받은 날이 아니라, 채권자가 법원에 신청서를 낸 날을 봐야 합니다. 그 전에 접수된 사건은 지금도 옛 금액으로 계산됩니다. 결정문에 적힌 사건번호와 접수일로 확인할 수 있습니다.</p>

<h2>통장: 모든 계좌를 합쳐 ${h.man(S.deposit.after)}</h2>
<p>예금은 계좌마다가 아니라 사람마다 계산합니다. 은행, 저축은행, 새마을금고, 우체국에 흩어진 본인 명의 잔액을 모두 더해 ${h.man(S.deposit.after)}까지 보호됩니다(${h.src('minjipSi7', '시행령 제7조')}). 이 한도에서는 압류가 금지된 현금(${h.man(S.cash.after)}까지)과 생계비계좌 잔액이 먼저 빠집니다. 그래서 생계비계좌에 이미 돈이 있다면 다른 통장의 보호액은 그만큼 줄어듭니다.</p>
<p>월급이 통장에 들어오면 그 돈은 급여채권이 아니라 예금채권이 됩니다. 이때는 월급 기준이 아닌 예금 기준이 적용되어, 압류가 금지된 급여였다는 사실을 채무자가 직접 밝혀야 합니다. 법원은 채무자가 신청하면 압류금지채권이 계좌로 이체된 부분의 압류명령을 취소해야 합니다(제246조 제2항). 은행은 보통 계좌 전체를 먼저 묶어 두므로, 이 신청을 해야 돈을 꺼낼 수 있는 경우가 많습니다.</p>

<h2>생계비계좌: 압류되지 않는 전용 통장</h2>
<p>${h.date(S.from)}부터 개인은 압류가 금지되는 생계비계좌를 하나 만들 수 있습니다(${h.src('minjip246_2', '민사집행법 제246조의2')}). 조건은 두 가지입니다. 잔액이 ${h.man(S.livingAccount)} 이하이고, 한 달 동안 들어온 돈도 ${h.man(S.livingAccount)} 이하여야 합니다. 금융기관을 가리지 않고 한 사람당 한 계좌만 허용되며, 이는 신용정보집중기관을 통해 확인합니다. 은행, 저축은행, 농협·수협·신협, 새마을금고, 우체국 등에서 개설합니다. 이자 때문에 잔액이 한도를 조금 넘는 것은 문제가 되지 않습니다.</p>
<p>생계비계좌는 일반 통장 보호액과 겹쳐서 늘어나지 않습니다. 생계비계좌와 다른 통장, 현금을 모두 합쳐 하나의 한도 안에서 지켜진다고 보면 됩니다.</p>

<h2>퇴직금과 보험금</h2>
<p>퇴직금은 금액과 상관없이 절반이 보호됩니다. 월급과 달리 최저·최고금액이 없습니다. 보장성 보험은 ${h.src('minjipSi6', '시행령 제6조')}가 정합니다. 사망보험금은 모든 보험을 합쳐 ${h.man(S.insuranceDeath.after)}까지, 해약환급금과 만기환급금은 각각 ${h.man(S.insuranceRefund.after)}까지 보호됩니다. 실제 치료비를 보상하는 실손보험금은 전액, 그 밖의 치료·장애 회복 보험금은 절반이 보호됩니다. 채권자가 채무자 대신 보험을 해지해 환급금을 가져가려는 경우에는 환급금 전액이 보호됩니다. 이 금액들도 ${h.date(S.from)} 이후 접수된 사건부터 올라간 금액입니다(그 전에는 사망보험금 ${h.man(S.insuranceDeath.before)}, 환급금 ${h.man(S.insuranceRefund.before)}).</p>

<h2>남는 돈으로 살 수 없다면: 압류금지채권 범위변경 신청</h2>
<p>계산상 보호액이 있어도 가족이 많거나 병원비가 큰 사람에게는 부족할 수 있습니다. ${h.src('minjip246', '민사집행법 제246조 제3항')}은 당사자가 신청하면 법원이 채권자와 채무자의 생활 형편을 고려해 압류명령의 전부나 일부를 취소할 수 있다고 정합니다. 반대로 채권자도 같은 조항으로 압류금지 범위를 줄여 달라고 신청할 수 있습니다. 신청은 압류명령을 낸 집행법원에 서면으로 하고, 가족관계증명서, 급여명세서, 통장 거래내역, 의료비 영수증처럼 생활비가 필요한 이유를 보여 주는 자료를 붙입니다.</p>
<p>빚이 월급으로 감당할 수 없을 만큼 크다면 압류 대응만으로는 끝나지 않습니다. 법원 절차인 ${h.a('chaemu-jojeong', '개인회생 변제금 계산')}이나 ${h.a('pasan', '개인파산 비용')}, 또는 법원 밖의 ${h.a('sinyong-hoebok', '신용회복위원회 채무조정')}을 함께 살펴보세요. 개인회생이나 파산을 신청하면 법원의 중지·금지명령으로 진행 중인 압류를 멈출 수 있습니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<ul>
<li>세전 급여에서 세금과 보험료를 빼 주지 않습니다. 급여명세서의 실수령액을 넣으세요.</li>
<li>국세·지방세 체납으로 세무서나 지자체가 하는 압류는 「국세징수법」 등 다른 법을 따르므로 이 계산과 다를 수 있습니다.</li>
<li>보험금, 퇴직금, 생계비계좌의 한 달 입금 한도는 위 설명으로만 다루고, 입력값으로 계산하지 않습니다.</li>
<li>법원이 범위변경 신청을 받아들일지, 얼마를 더 남겨 줄지는 판단하지 않습니다.</li>
</ul>`;
    },
    faqs: (h) => [
      { q: '압류 통장이 묶이면 월급도 못 받나요?', a: `월급이 통장에 들어오는 순간 예금으로 바뀌어, 모든 계좌를 합쳐 ${h.man(S.deposit.after)}까지만 자동으로 보호됩니다. 그 이상은 압류될 수 있으므로, 압류가 금지된 급여가 이체된 것이라는 자료를 붙여 집행법원에 압류명령 취소를 신청해야 합니다(민사집행법 제246조 제2항). 미리 생계비계좌로 급여 계좌를 바꿔 두는 것도 방법입니다.` },
      { q: `압류금지 ${h.man(S.wageMin.after)} 기준은 언제부터 적용되나요?`, a: `채권자가 압류명령 신청서를 법원에 낸 날이 ${h.date(S.from)} 이후인 사건부터입니다. 그 전에 접수된 사건은 결정이 늦게 나왔더라도 옛 기준 ${h.man(S.wageMin.before)}이 그대로 적용됩니다(민사집행법 시행령 부칙). 통장 보호액도 같은 날을 기준으로 바뀌었습니다. 결정문의 사건번호 옆 접수일을 확인하세요.` },
      { q: '압류금지 생계비계좌는 어디서 어떻게 만드나요?', a: `은행, 저축은행, 농협·수협·신협, 새마을금고, 우체국에서 개인이 한 사람당 한 계좌만 만들 수 있습니다. 잔액과 한 달 입금액이 각각 ${h.man(S.livingAccount)} 이하일 때 압류되지 않습니다(민사집행법 제246조의2). 이미 다른 기관에 계좌가 있으면 신용정보집중기관 조회로 개설이 거절됩니다.` },
      { q: '압류 대상이 된 퇴직금은 얼마까지 지킬 수 있나요?', a: `퇴직금과 퇴직연금 같은 퇴직 급여는 금액과 관계없이 절반이 압류금지입니다(민사집행법 제246조 제1항 제5호). 월급과 달리 ${h.man(S.wageMin.after)} 최저금액이나 최고금액이 붙지 않으므로, 퇴직금이 1,000만 원이면 500만 원은 채권자가 가져갈 수 없습니다. 통장에 들어온 뒤에는 예금 기준으로 바뀝니다.` },
      { q: '압류금지채권 범위변경 신청은 누가 언제 하나요?', a: `채무자는 남은 돈으로 생활이 어려울 때, 채권자는 보호 범위가 지나치게 넓다고 볼 때 집행법원에 서면으로 신청합니다(민사집행법 제246조 제3항). 법원은 양쪽의 생활 형편을 보고 압류명령의 전부나 일부를 취소하거나 범위를 넓힙니다. 가족 수, 의료비, 소득 자료를 함께 내야 합니다.` },
    ],
  },
  en: {
    slug: 'seizure-protected-amount',
    nav: 'Seizure protection',
    card: 'How much of your pay and bank balance a creditor cannot take, based on the filing date of the seizure order.',
    title: `Seizure-protected amount Korea 2026: ${formatWon(S.wageMin.after, 'en')} of pay`,
    description: `Seizure-protected amount in Korea 2026: for orders filed from ${displayDate(S.from, 'en-GB')}, ${formatWon(S.wageMin.after, 'en')} of monthly pay and ${formatWon(S.deposit.after, 'en')} in your bank accounts stay yours.`,
    h1: 'Seizure-protected amount in Korea 2026: what a creditor must leave you',
    intro: (h) => `For seizure orders filed on or after ${h.date(S.from)}, the seizure-protected amount in Korea is the first ${h.won(S.wageMin.after)} of your monthly take-home pay and the first ${h.won(S.deposit.after)} across all your bank accounts: a creditor cannot take it.`,
    resume: (h) => {
      const e = h.M.salaire(4_000_000);
      return `In Korea, a creditor who holds a judgment or a final payment order can have a court seize your wages and bank deposits, but the Civil Execution Act (minsa jiphaengbeop, 민사집행법) article 246 keeps part of them out of reach. Half of your monthly pay cannot be seized. If that half is below the floor in article 3 of the Enforcement Decree, the floor applies instead: ${h.won(S.wageMin.after)} for seizure orders filed on or after ${h.date(S.from)}, and ${h.won(S.wageMin.before)} for orders filed earlier. High earners hit a ceiling set by article 4: ${h.won(S.wageMaxBase)} plus part of the excess. Someone taking home ${h.won(e.mensuel)} a month therefore keeps ${h.won(e.protege)} and can lose ${h.won(e.saisissable)}. Bank deposits are protected up to ${h.won(S.deposit.after)} per person across every institution (Decree art. 7), half of any severance pay is protected, and the new living-expenses account (article 246-2) shields a balance of up to ${h.won(S.livingAccount)} as long as monthly deposits also stay within that amount.`;
    },
    body: (h) => {
      const old = avant(h);
      return `
<h2>The seizure-protected amount in Korea: what a creditor cannot take</h2>
<p>When a creditor obtains a seizure and collection order (chaegwon amnyu mit chusim myeongnyeong, 채권압류 및 추심명령), your employer or bank, called the third-party debtor (je3 chaemuja, 제3채무자), must pay the creditor instead of you. The law still carves out money you need to live on. ${h.src('minjip246', 'Article 246 of the Civil Execution Act')} lists the main protected claims:</p>
<ul>
<li><strong>Wages</strong>: half of salary, bonuses and similar pay (para. 1, item 4), with a floor and a ceiling set by decree.</li>
<li><strong>Severance</strong>: half of severance pay and retirement pension benefits (item 5).</li>
<li><strong>Small-tenant priority deposit</strong>: the part of a lease deposit repaid first to small tenants (item 6).</li>
<li><strong>Protection-type insurance</strong>: parts of death benefits, medical benefits and surrender or maturity refunds (Decree art. 6).</li>
<li><strong>Living-expenses account</strong>: the balance of a dedicated protected account (item 8 and art. 246-2).</li>
<li><strong>Bank deposits</strong>: a fixed amount per person (item 9).</li>
</ul>
<p>How a creditor gets the right to seize in the first place is covered on the ${h.a('jigeup-myeongnyeong', 'payment order cost and timeline')} page. This page deals with the next step: what you keep once a seizure lands.</p>

<h2>How wage protection is worked out</h2>
<p>The starting point is half of your pay. Courts apply it to take-home pay, meaning pay after income tax, local income tax and the four social insurance contributions. Two limits then apply:</p>
<ul>
<li><strong>Floor</strong> (${h.src('minjipSi3', 'Decree art. 3')}): if half your pay is below ${h.won(S.wageMin.after)}, you keep ${h.won(S.wageMin.after)}. If your whole pay is below that, all of it is protected.</li>
<li><strong>Ceiling</strong> (${h.src('minjipSi4', 'Decree art. 4')}): if half your pay exceeds ${h.won(S.wageMaxBase)}, protection is capped at ${h.won(S.wageMaxBase)} plus ${h.pct(S.wageMaxShare, 0)} of the amount by which the half exceeds it. This only matters above ${h.won(S.wageMaxBase * 2)} of take-home pay.</li>
</ul>
<p>Pay from several employers, or several kinds of pay, is added together before the rule is applied (Decree art. 5).</p>
${h.table(['Monthly take-home pay', 'Protected', 'Can be seized', `Protected if filed by ${h.date(old)}`], SAL.map((m) => {
  const n = h.M.salaire(m);
  return [h.won(m), h.won(n.protege), h.won(n.saisissable), h.won(h.M.salaire(m, old).protege)];
}), `Per month, for seizure orders filed on or after ${h.date(S.from)}. Same engine as the calculator.`, ['l', 'r', 'r', 'r'])}

<h2>The date that matters: when the seizure order was filed</h2>
<p>The floor and the deposit allowance rose from ${h.won(S.wageMin.before)} to ${h.won(S.wageMin.after)} on ${h.date(S.from)}. The transitional rule of the amended decree applies the new amounts to seizure applications received by the court on or after that day. What counts is the day the creditor filed, not the day your salary was paid or the day you received the decision. Older cases keep the old figures. The filing date appears next to the case number on the court decision.</p>

<h2>Bank accounts: ${h.won(S.deposit.after)} per person</h2>
<p>The deposit allowance is counted per person, not per account. Balances at banks, savings banks, Saemaeul Geumgo and the post office are added together and protected up to ${h.won(S.deposit.after)} (${h.src('minjipSi7', 'Decree art. 7')}). Protected cash (up to ${h.won(S.cash.after)}) and the balance of a living-expenses account come out of that same allowance first, so money already in a living-expenses account reduces the protection on your other accounts.</p>
<p>Once wages land in your account, they legally become a bank deposit, and the deposit rule applies instead of the wage rule. Under article 246(2), the court must cancel the seizure for the part of an account that came from protected money, such as wages or severance, when you apply for it. In practice banks often freeze the whole account first, so this application is frequently the only way to release the money.</p>

<h2>The living-expenses account</h2>
<p>Since ${h.date(S.from)}, each individual may open one seizure-proof living-expenses account (saenggyebi gyejwa, 생계비계좌) under ${h.src('minjip246_2', 'article 246-2')}. Two limits apply: the balance must stay at or below ${h.won(S.livingAccount)}, and so must the total paid in during a month. Only one such account per person is allowed across all institutions, checked through the national credit information agency. Banks, savings banks, agricultural, fisheries and credit cooperatives, Saemaeul Geumgo and the post office offer it. Interest that pushes the balance slightly over the limit does not cost you the protection. This account does not add a second allowance on top of the general deposit one: cash, this account and your other accounts share one ceiling.</p>

<h2>Severance and insurance</h2>
<p>Half of severance pay is protected whatever the amount, with no floor or ceiling. Insurance is governed by ${h.src('minjipSi6', 'Decree art. 6')}: death benefits are protected up to ${h.won(S.insuranceDeath.after)} across all policies, and surrender and maturity refunds up to ${h.won(S.insuranceRefund.after)} each. Indemnity medical insurance that reimburses actual treatment costs is fully protected; other treatment or disability benefits are half protected. If the creditor itself cancels your policy to collect the refund, the whole refund is protected. These figures also apply to cases filed from ${h.date(S.from)}; earlier cases use ${h.won(S.insuranceDeath.before)} and ${h.won(S.insuranceRefund.before)}.</p>

<h2>When what is left is not enough: asking the court to change the scope</h2>
<p>The statutory amounts can fall short for a large family or someone with heavy medical bills. Under ${h.src('minjip246', 'article 246(3)')}, either party may file an application to change the scope of non-seizable claims (amnyugeumji chaegwon beomwi byeongyeong sincheong, 압류금지채권 범위변경 신청). The court weighs both sides' living conditions and can cancel all or part of the seizure, or, at the creditor's request, allow seizure of normally protected money. File it in writing with the court that issued the seizure order and attach a family relations certificate, payslips, bank statements and medical receipts.</p>
<p>If the debt is too large for your income, a seizure response will not settle it. Look at ${h.a('chaemu-jojeong', 'individual rehabilitation repayments')}, ${h.a('pasan', 'personal bankruptcy costs')} or the out-of-court ${h.a('sinyong-hoebok', 'Credit Counseling and Recovery Service programmes')}. Filing for rehabilitation or bankruptcy lets the court issue a stay that halts ongoing seizures.</p>

<h2>What this calculator does not do</h2>
<ul>
<li>It does not deduct tax or insurance from gross pay. Enter the take-home figure from your payslip.</li>
<li>Seizures by the tax office or a local government for unpaid taxes follow the National Tax Collection Act and related laws and can differ.</li>
<li>Insurance, severance and the monthly deposit cap of the living-expenses account are explained above but not calculated from your inputs.</li>
<li>It cannot predict whether a court will grant a scope change, or by how much.</li>
</ul>`;
    },
    faqs: (h) => [
      { q: 'Seizure: if my bank account is frozen, can I still get my salary?', a: `Once your salary reaches your account it counts as a bank deposit, and only ${h.won(S.deposit.after)} across all your accounts is protected automatically. To free the rest, apply to the court that issued the seizure order and show the money was protected wages; the court must then cancel that part (Civil Execution Act art. 246(2)). Moving your salary to a living-expenses account avoids the problem.` },
      { q: `Seizure: when does the ${h.won(S.wageMin.after)} threshold apply?`, a: `It applies to seizure orders whose application reached the court on or after ${h.date(S.from)}. A case filed before that date keeps the old ${h.won(S.wageMin.before)} threshold, even if the decision came later (transitional rule of the Enforcement Decree). Check the filing date next to the case number on the court decision you received.` },
      { q: 'Seizure: how do I open a living-expenses account?', a: `Ask a bank, savings bank, cooperative, Saemaeul Geumgo or the post office. Each individual may hold only one, across all institutions. It is protected while both the balance and the money paid in during a month stay at or below ${h.won(S.livingAccount)} (Civil Execution Act art. 246-2). If you already hold one elsewhere, the institution will refuse after a credit-agency check.` },
      { q: 'Seizure: how much of my severance pay is protected?', a: `Half of severance pay and retirement pension benefits is protected, whatever the amount (Civil Execution Act art. 246(1)5). Unlike wages, there is no ${h.won(S.wageMin.after)} floor and no ceiling, so on ₩10,000,000 of severance the creditor cannot reach ₩5,000,000. Once it is paid into your account, the deposit rule applies instead.` },
      { q: 'Seizure: who can ask the court to change the protected amount?', a: `Both sides can. A debtor who cannot live on what remains, or a creditor who thinks the protection is too wide, files a written application with the enforcement court (Civil Execution Act art. 246(3)). The court weighs both parties' circumstances and may cancel all or part of the seizure, or extend it. Bring proof of family size, income and medical costs.` },
    ],
  },
});
