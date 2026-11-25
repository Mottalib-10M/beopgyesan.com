/**
 * 개인회생 : 월 변제금 = 소득 − 생계비 (기준중위소득 × 60 %), 3년 (최장 5년), 채무 한도 10억/15억, 신청 비용 (M.fraisRehab).
 * 2026 et 2027 (cas déposés à partir du 2027-01-01) via M.vieRehab / M.rehab.
 */
import { defineGuide } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import * as M from '../../lib/engine/index';
import { formatWon, formatPercent } from '../../lib/format';

const R = P.debt.rehab;
const TAILLES = [1, 2, 3, 4, 5, 6];
const CAS: Array<[number, number, number]> = [
  [2_500_000, 1, 40_000_000], [3_000_000, 1, 50_000_000], [3_200_000, 2, 30_000_000],
  [4_000_000, 2, 80_000_000], [4_500_000, 3, 60_000_000], [5_500_000, 4, 120_000_000],
];
const vie1 = M.vieRehab(1, '2026');

export default defineGuide({
  id: 'chaemu-jojeong',
  group: 'dette',
  order: 2,
  mini: 'hoesaeng',
  related: ['pasan', 'sinyong-hoebok', 'wokeuaut', 'apryu'],
  sources: ['hoesaeng579', 'hoesaeng611', 'slbLiving', 'medianIncome', 'medianIncome2027', 'hoesaengGuide'],
  ko: {
    slug: 'chaemu-jojeong',
    nav: '개인회생 변제금',
    card: '월 소득과 가구원 수로 개인회생 월 변제금과 3년 총 변제액을 계산합니다.',
    title: '개인회생 변제금 2026: 생계비 빼고 월 변제액 계산',
    description: `개인회생 변제금 2026: 월 소득에서 생계비(1인 ${formatWon(vie1, 'ko')}, 기준중위소득 ${formatPercent(R.livingShare, 0, 'ko')})를 빼 월 변제액과 3년 총액을 계산합니다. 2027년 기준도 반영합니다.`,
    h1: '개인회생 변제금 2026: 생계비를 빼고 남는 돈',
    intro: (h) => `개인회생 월 변제금은 월 소득에서 법원이 인정하는 생계비를 뺀 금액입니다. 2026년 1인 가구 생계비는 ${h.won(h.M.vieRehab(1, '2026'))}이고, 원칙적으로 ${R.months / 12}년 동안 갚습니다.`,
    resume: (h) => {
      const r = h.M.rehab(3_000_000, 1, 50_000_000, 0, '2026');
      return `개인회생은 계속적인 수입이 있는 채무자가 원칙적으로 ${R.months / 12}년 동안 소득에서 생계비를 뺀 금액을 갚고, 남은 무담보 채무를 면책받는 법원 절차입니다(채무자회생법 제579조, 제611조). 무담보 채무 ${h.man(R.unsecuredMax)}, 담보 채무 ${h.man(R.securedMax)} 이하인 급여소득자나 영업소득자가 신청할 수 있습니다. 월 변제금은 세금과 4대보험을 뺀 월 평균 소득에서 생계비를 빼서 정합니다. 서울회생법원은 생계비를 보건복지부 기준중위소득의 ${h.pct(R.livingShare, 0)}로 보며, 2026년에는 1인 ${h.won(h.M.vieRehab(1, '2026'))}, 4인 ${h.won(h.M.vieRehab(4, '2026'))}입니다. 예를 들어 월 300만 원을 받는 1인 가구는 매달 ${h.won(r.mensualite)}, ${R.months / 12}년 동안 ${h.won(r.total)}을 갚고 나머지 채무는 면책됩니다. 재산이 많아 청산가치를 맞춰야 하면 변제기간이 최장 ${R.monthsMax / 12}년까지 늘어날 수 있습니다. 2027년 1월 1일 이후 신청하는 사건에는 2027년 기준중위소득이 적용되어 1인 생계비가 ${h.won(h.M.vieRehab(1, '2027'))}로 오릅니다.`;
    },
    body: (h) => `
<h2>개인회생 월 변제금은 이렇게 정해집니다</h2>
<p>개인회생 변제계획의 핵심은 가용소득입니다. 채무자회생법 ${h.src('hoesaeng579', '제579조')} 제4호는 채무자가 받는 소득에서 세금과 사회보험료, 그리고 채무자와 피부양자의 인간다운 생활을 위한 생계비를 뺀 금액을 가용소득으로 정의하고, 생계비는 법원이 정한다고 합니다. 이 가용소득 전부를 매달 갚는 것이 원칙입니다.</p>
<ol>
<li><strong>소득</strong>: 최근 1년 정도의 월 평균 실수령액을 씁니다. 상여금이나 수당이 있으면 연간 금액을 12로 나눠 더합니다.</li>
<li><strong>생계비</strong>: 서울회생법원 실무는 가구원 수별 기준중위소득의 ${h.pct(R.livingShare, 0)}를 기본 생계비로 봅니다(${h.src('slbLiving', '서울회생법원 생계비 결정')}). 기준중위소득은 보건복지부가 매년 고시합니다(${h.src('medianIncome', '2026년 고시')}, ${h.src('medianIncome2027', '2027년 고시')}).</li>
<li><strong>추가 생계비</strong>: 주거비, 의료비, 교육비가 기본 생계비로 감당되지 않으면 소명자료를 내고 더 인정받을 수 있습니다. 금액은 법원마다 정하는 기준에 따릅니다.</li>
<li><strong>변제금</strong>: 소득에서 생계비를 뺀 금액을 ${R.months / 12}년, 곧 ${R.months}개월 동안 냅니다.</li>
</ol>
${h.table(['가구원 수', '2026 기준중위소득', '2026 생계비', '2027 생계비'], TAILLES.map((n) => [`${n}인`, h.won(h.M.medianeFoyer(n, '2026')), h.won(h.M.vieRehab(n, '2026')), h.won(h.M.vieRehab(n, '2027'))]), `생계비 = 기준중위소득 × ${h.pct(R.livingShare, 0)}. 2027년 값은 2027년 1월 1일 이후 신청하는 사건에 적용됩니다.`, ['l', 'r', 'r', 'r'])}

<h2>계산 예시</h2>
<p>아래 표는 2026년 기준 생계비로 계산한 예시입니다. 담보 채무는 없다고 가정했고, 추가 생계비나 청산가치는 반영하지 않았습니다. 총 변제액이 채무보다 많아지는 경우에는 채무 전액을 갚는 것으로 표시합니다.</p>
${h.table(['월 소득', '가구', '무담보 채무', '월 변제금', '3년 총 변제액', '갚는 비율'], CAS.map(([rev, t, d]) => {
  const r = h.M.rehab(rev, t, d, 0, '2026');
  return [h.man(rev), `${t}인`, h.man(d), h.won(r.mensualite), h.won(r.total), h.pct(r.part)];
}), '계산기와 같은 엔진으로 계산한 값입니다.', ['r', 'l', 'r', 'r', 'r', 'r'])}
<p>같은 소득이라도 부양가족이 늘면 생계비가 커지고 변제금이 줄어듭니다. 반대로 소득이 생계비보다 적으면 갚을 돈이 남지 않아 개인회생 대신 ${h.a('pasan', '개인파산·면책')}을 검토하게 됩니다.</p>

<h2>변제기간: 3년 원칙과 최장 5년</h2>
<p>${h.src('hoesaeng611', '채무자회생법 제611조')} 제5항은 변제기간을 변제개시일부터 ${R.months / 12}년을 넘지 못하게 하되, 특별한 사정이 있으면 ${R.monthsMax / 12}년까지 늘릴 수 있게 합니다. 대표적인 사정은 청산가치 보장입니다. 개인회생으로 갚는 총액은 채무자가 지금 파산했을 때 채권자들이 받을 금액보다 적어서는 안 됩니다(제614조). 집, 자동차, 예금, 보험 해약환급금, 퇴직금 일부처럼 재산이 많으면 ${R.months / 12}년치 가용소득만으로는 이 기준에 못 미칠 수 있고, 그때는 기간을 늘리거나 월 변제금을 올려야 합니다.</p>
<p>또 무담보 채무 총액에 따라 시행령이 정한 최저변제액 기준이 있어, 가용소득이 아주 적으면 그 기준을 맞추도록 변제계획을 짜야 합니다. 이 계산기는 이 두 기준을 넣지 않았습니다.</p>

<h2>신청 대상과 채무 한도</h2>
<ul>
<li>급여소득자 또는 영업소득자로서 앞으로도 계속 일정한 수입을 얻을 가능성이 있어야 합니다. 아르바이트나 계약직도 소득이 꾸준하면 해당합니다.</li>
<li>신청 당시 무담보 채무가 ${h.man(R.unsecuredMax)} 이하, 담보 채무가 ${h.man(R.securedMax)} 이하여야 합니다(제579조 제1호).</li>
<li>사채나 개인 사이의 빚, 보증채무도 모두 채권자목록에 넣을 수 있습니다. 금융회사 빚만 다루는 ${h.a('sinyong-hoebok', '신용회복위원회 채무조정')}과 다른 점입니다.</li>
</ul>

<h2>신청 비용</h2>
<p>개인회생 신청서에는 ${h.won(h.M.fraisRehab(1).inji)}의 인지를 붙이고, 송달료는 ${P.court.rehabFiling.songdalBase}회분에 채권자 1곳당 ${P.court.rehabFiling.songdalPerCreditor}회분을 1회분 ${h.won(P.court.songdal.unit)}으로 계산해 냅니다(${h.src('hoesaengGuide', '대법원 안내')}). 채권자가 5곳이면 ${h.won(h.M.fraisRehab(5).total)}, 10곳이면 ${h.won(h.M.fraisRehab(10).total)}, 20곳이면 ${h.won(h.M.fraisRehab(20).total)}입니다. 외부 회생위원이 선임되면 그 보수를 예납하라는 명령이 따로 나올 수 있습니다. 변호사나 법무사 수임료는 자유롭게 정하는 금액이라 계산하지 않습니다.</p>

<h2>신청에서 면책까지</h2>
<ol>
<li>주소지를 관할하는 회생법원이나 지방법원 본원에 신청서, 채권자목록, 재산목록, 수입 및 지출 목록, 변제계획안을 냅니다.</li>
<li>법원은 필요하면 신청 직후 금지명령이나 중지명령을 내립니다. 개시결정이 나면 새 강제집행이 금지되고 진행 중인 압류는 중지됩니다(제600조). 월급이 압류된 상태라면 ${h.a('apryu', '압류금지 금액')}도 함께 확인하십시오.</li>
<li>채권자집회를 거쳐 법원이 변제계획을 인가하면 계획대로 매달 회생위원 계좌로 변제금을 냅니다.</li>
<li>변제를 마치면 면책결정을 받습니다(제624조). 다만 세금, 벌금, 고의 불법행위 손해배상, 양육비처럼 제625조 제2항이 정한 채권은 면책되지 않습니다.</li>
</ol>
<p>변제금을 여러 달 밀리면 법원이 회생절차를 폐지할 수 있으니, 소득이 줄면 바로 변제계획 변경을 신청하는 것이 안전합니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<p>이 계산기는 기본 생계비만 빼서 월 변제금을 보여줍니다. 추가 생계비, 청산가치 보장, 최저변제액, 담보 채무의 별제권 처리, 소득이 불규칙한 영업소득자의 소득 산정은 반영하지 않습니다. 실제 변제금은 법원이 변제계획을 인가할 때 정합니다. 연체가 길지 않고 금융회사 빚만 있다면 ${h.a('wokeuaut', '개인워크아웃 월 상환액')}과도 비교해 보십시오.</p>
`,
    faqs: (h) => [
      { q: '개인회생 생계비는 2026년에 얼마인가요?', a: `서울회생법원은 가구원 수별 기준중위소득의 ${h.pct(R.livingShare, 0)}를 기본 생계비로 봅니다. 2026년에는 1인 ${h.won(h.M.vieRehab(1, '2026'))}, 2인 ${h.won(h.M.vieRehab(2, '2026'))}, 3인 ${h.won(h.M.vieRehab(3, '2026'))}, 4인 ${h.won(h.M.vieRehab(4, '2026'))}입니다. 주거비·의료비·교육비가 더 들면 소명해 추가로 인정받을 수 있습니다.` },
      { q: '개인회생 변제기간은 3년인가요 5년인가요?', a: `원칙은 ${R.months / 12}년입니다(채무자회생법 제611조 제5항). 재산이 많아 파산했을 때 채권자가 받을 금액(청산가치)을 ${R.months / 12}년치 변제금으로 채우지 못하는 등 특별한 사정이 있으면 최장 ${R.monthsMax / 12}년까지 늘어납니다. 기간은 첫 변제개시일부터 세며 보통 법원이 변제계획을 인가할 때 함께 정합니다.` },
      { q: '개인회생 신청 비용은 법원에 얼마를 내나요?', a: `인지대 ${h.won(h.M.fraisRehab(1).inji)}에 송달료를 더합니다. 송달료는 ${P.court.rehabFiling.songdalBase}회분과 채권자 1곳당 ${P.court.rehabFiling.songdalPerCreditor}회분이며 1회분은 ${h.won(P.court.songdal.unit)}입니다. 채권자 8곳이면 합계 ${h.won(h.M.fraisRehab(8).total)}입니다. 외부 회생위원이 선임되면 보수 예납이 따로 명령될 수 있고, 사건이 끝나면 쓰고 남은 송달료는 돌려받습니다.` },
      { q: '개인회생은 빚이 얼마까지 신청할 수 있나요?', a: `신청 당시 무담보 채무 ${h.man(R.unsecuredMax)} 이하, 담보 채무 ${h.man(R.securedMax)} 이하여야 합니다(채무자회생법 제579조 제1호). 둘 중 하나라도 넘으면 개인회생이 아니라 일반회생 절차를 이용해야 합니다. 최소 채무액 기준은 따로 없고, 보증채무와 사채도 채권자목록에 넣어 함께 정리할 수 있습니다.` },
      { q: '개인회생 생계비가 2027년에 오르면 변제금이 줄어드나요?', a: `2027년 1월 1일 이후 신청하는 사건에는 2027년 기준중위소득이 적용되어 1인 생계비가 ${h.won(h.M.vieRehab(1, '2027'))}, 4인 ${h.won(h.M.vieRehab(4, '2027'))}가 됩니다. 소득이 같다면 월 변제금이 그만큼 줄어듭니다. 이미 인가된 변제계획은 저절로 바뀌지 않으며, 바꾸려면 법원에 변제계획 변경을 신청해야 합니다.` },
    ],
  },
  en: {
    slug: 'debt-adjustment',
    nav: 'Individual rehabilitation',
    card: 'Work out your monthly rehabilitation payment and three-year total from income and household size.',
    title: 'Individual rehabilitation Korea 2026: monthly repayment',
    description: `Individual rehabilitation in Korea 2026: income minus the court living allowance (${formatWon(vie1, 'en')} for one) gives your monthly payment and three-year total.`,
    h1: 'Individual rehabilitation in Korea 2026: what you repay each month',
    intro: (h) => `Your monthly payment in individual rehabilitation is your income minus the living allowance the court recognises: ${h.won(h.M.vieRehab(1, '2026'))} for a single person in 2026, paid for ${R.months / 12} years as a rule.`,
    resume: (h) => {
      const r = h.M.rehab(3_000_000, 1, 50_000_000, 0, '2026');
      return `Individual rehabilitation (gaein hoesaeng, 개인회생) is a Korean court procedure for debtors with a regular income. You pay your disposable income for ${R.months / 12} years as a rule, and the rest of your unsecured debt is then discharged (Debtor Rehabilitation and Bankruptcy Act, arts. 579 and 611). It is open to employees and self-employed people whose unsecured debt is no more than ${h.won(R.unsecuredMax)} and secured debt no more than ${h.won(R.securedMax)}. The monthly payment is your average take-home income minus a living allowance. The Seoul Bankruptcy Court sets that allowance at ${h.pct(R.livingShare, 0)} of the standard median income published by the Ministry of Health and Welfare: ${h.won(h.M.vieRehab(1, '2026'))} for one person and ${h.won(h.M.vieRehab(4, '2026'))} for four in 2026. A single person taking home ₩3,000,000 would pay ${h.won(r.mensualite)} a month, ${h.won(r.total)} in total. The period can stretch to ${R.monthsMax / 12} years when assets must be matched. Cases filed from 1 January 2027 use the 2027 figures, ${h.won(h.M.vieRehab(1, '2027'))} for one person.`;
    },
    body: (h) => `
<h2>How the monthly payment is set</h2>
<p>The plan turns on disposable income (gayong soduk, 가용소득). Item 4 of ${h.src('hoesaeng579', 'article 579')} defines it as your income minus tax, social insurance and the living costs needed for a decent life for you and your dependants, with the court fixing those living costs. You pay all of it each month.</p>
<ol>
<li><strong>Income</strong>: your average monthly take-home pay over roughly the last year. Bonuses and allowances are spread over twelve months.</li>
<li><strong>Living allowance</strong>: the Seoul Bankruptcy Court uses ${h.pct(R.livingShare, 0)} of the standard median income (gijun jungwi soduk, 기준중위소득) for your household size (${h.src('slbLiving', 'Seoul Bankruptcy Court decision')}). The ministry publishes that median each year (${h.src('medianIncome', '2026 notice')}, ${h.src('medianIncome2027', '2027 notice')}).</li>
<li><strong>Extra allowances</strong>: if rent, medical bills or school fees are not covered by the base allowance, you can document them and ask for more. Each court applies its own scale.</li>
<li><strong>Payment</strong>: income minus allowance, paid for ${R.months} months (${R.months / 12} years).</li>
</ol>
${h.table(['Household', '2026 median income', '2026 allowance', '2027 allowance'], TAILLES.map((n) => [n, h.won(h.M.medianeFoyer(n, '2026')), h.won(h.M.vieRehab(n, '2026')), h.won(h.M.vieRehab(n, '2027'))]), `Allowance = median income × ${h.pct(R.livingShare, 0)}. The 2027 column applies to cases filed from 1 January 2027.`, ['l', 'r', 'r', 'r'])}

<h2>Worked examples</h2>
<p>These use the 2026 allowance, assume no secured debt, and leave out extra allowances and the liquidation-value test. Where three years of payments would exceed the debt, the table shows the debt repaid in full.</p>
${h.table(['Monthly income', 'Household', 'Unsecured debt', 'Monthly payment', '3-year total', 'Share repaid'], CAS.map(([rev, t, d]) => {
  const r = h.M.rehab(rev, t, d, 0, '2026');
  return [h.won(rev), t, h.won(d), h.won(r.mensualite), h.won(r.total), h.pct(r.part)];
}), 'Computed with the same engine as the calculator.', ['r', 'l', 'r', 'r', 'r', 'r'])}
<p>On the same income, each extra dependant raises the allowance and lowers the payment. If your income is below the allowance, nothing is left to repay and ${h.a('pasan', 'personal bankruptcy and discharge')} is usually the better route.</p>

<h2>Three years as a rule, five at most</h2>
<p>Under ${h.src('hoesaeng611', 'article 611(5)')}, the repayment period may not exceed ${R.months / 12} years from the first payment date, but can be extended to ${R.monthsMax / 12} years where there is a special reason. The usual reason is the liquidation-value test: what you repay must be at least what creditors would get if you were declared bankrupt today (art. 614). If you own a flat, a car, savings, insurance surrender values or accrued severance pay, ${R.months / 12} years of disposable income may fall short, and the period or the payment has to go up.</p>
<p>The enforcement decree also sets a minimum total repayment that depends on the size of your unsecured debt, so a very small disposable income may need topping up. The calculator does not apply either test.</p>

<h2>Who can apply for individual rehabilitation in Korea, and debt limits</h2>
<ul>
<li>You need a regular income from employment or business that is likely to continue. Part-time and fixed-term work counts if it is steady.</li>
<li>At filing, unsecured debt must not exceed ${h.won(R.unsecuredMax)} and secured debt ${h.won(R.securedMax)} (art. 579(1)).</li>
<li>Private loans, money owed to individuals and guarantees can all go on the creditor list. That is the main difference from the ${h.a('sinyong-hoebok', 'Credit Counseling and Recovery Service programmes')}, which only cover financial companies.</li>
</ul>

<h2>Filing cost</h2>
<p>The petition carries ${h.won(h.M.fraisRehab(1).inji)} of stamp duty. Service fees are ${P.court.rehabFiling.songdalBase} rounds plus ${P.court.rehabFiling.songdalPerCreditor} per creditor at ${h.won(P.court.songdal.unit)} a round (${h.src('hoesaengGuide', 'Supreme Court guidance')}). That makes ${h.won(h.M.fraisRehab(5).total)} with five creditors, ${h.won(h.M.fraisRehab(10).total)} with ten and ${h.won(h.M.fraisRehab(20).total)} with twenty. If the court appoints an outside rehabilitation commissioner (hoesaeng wiwon, 회생위원), it may order you to prepay the commissioner's fee. Lawyer and legal-scrivener fees are agreed freely and are not included.</p>

<h2>From filing to discharge</h2>
<ol>
<li>File with the bankruptcy court or main district court for your address: petition, creditor list, asset list, income and spending statement, and a draft repayment plan.</li>
<li>The court can issue a stay soon after filing. Once proceedings open, new enforcement is barred and pending seizures are suspended (art. 600). If your salary is already seized, check ${h.a('apryu', 'the amount protected from seizure')} as well.</li>
<li>After the creditors' meeting the court confirms the plan, and you pay into the commissioner's account each month.</li>
<li>When you finish, the court grants discharge (art. 624). Taxes, fines, damages for intentional wrongs, child support and the other claims in article 625(2) are not discharged.</li>
</ol>
<p>Missing several monthly payments can lead the court to end the case, so ask to amend the plan as soon as your income drops.</p>

<h2>What this calculator does not do</h2>
<p>It deducts only the base living allowance. It ignores extra allowances, the liquidation-value test, the minimum repayment, the treatment of secured creditors and the averaging of irregular business income. The court fixes the real payment when it confirms the plan. If your debts are only to financial companies and not long overdue, compare with a ${h.a('wokeuaut', 'personal workout monthly payment')}.</p>
`,
    faqs: (h) => [
      { q: 'What is the individual rehabilitation living allowance in Korea for 2026?', a: `The Seoul Bankruptcy Court allows ${h.pct(R.livingShare, 0)} of the standard median income for your household: in 2026, ${h.won(h.M.vieRehab(1, '2026'))} for one person, ${h.won(h.M.vieRehab(2, '2026'))} for two, ${h.won(h.M.vieRehab(3, '2026'))} for three and ${h.won(h.M.vieRehab(4, '2026'))} for four. Documented rent, medical or school costs can justify a higher allowance.` },
      { q: 'Is individual rehabilitation three years or five years?', a: `Three years is the rule under article 611(5) of the Debtor Rehabilitation and Bankruptcy Act. The court can extend it to ${R.monthsMax / 12} years for a special reason, typically when three years of payments would not reach what creditors would get in a bankruptcy. The period runs from the first payment date.` },
      { q: 'How much are the court fees for individual rehabilitation?', a: `Stamp duty is ${h.won(h.M.fraisRehab(1).inji)}, plus service fees of ${P.court.rehabFiling.songdalBase} rounds and ${P.court.rehabFiling.songdalPerCreditor} per creditor at ${h.won(P.court.songdal.unit)} a round. With eight creditors that is ${h.won(h.M.fraisRehab(8).total)}. The court may also order a deposit for the commissioner's fee, and unused service fees are refunded.` },
      { q: 'What is the maximum debt for individual rehabilitation in Korea?', a: `At filing, unsecured debt must be no more than ${h.won(R.unsecuredMax)} and secured debt no more than ${h.won(R.securedMax)} (art. 579(1)). Above either limit you must use general rehabilitation instead, a heavier procedure. There is no minimum debt, and guarantees and private loans can go on the creditor list too.` },
      { q: 'Will the 2027 living allowance lower my rehabilitation payment?', a: `Cases filed from 1 January 2027 use the 2027 median income, so the allowance rises to ${h.won(h.M.vieRehab(1, '2027'))} for one person and ${h.won(h.M.vieRehab(4, '2027'))} for four. On the same income, the monthly payment falls by the difference. A plan already confirmed does not change by itself: you would have to ask the court to amend it.` },
    ],
  },
});
