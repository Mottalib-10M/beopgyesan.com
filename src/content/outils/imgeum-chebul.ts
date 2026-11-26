/**
 * 임금체불 : 금품 청산 14일 (근로기준법 제36조), 지연이자 연 20% (제37조, 시행령 제17조 ; 재직자도 2025-10-23부터),
 * 간이대지급금·도산대지급금 (임금채권보장법 제7조), 최저임금 2026·2027. Chiffres : P.labor, calculs : moteur.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatPercent, formatMan } from '../../lib/format';

const W = P.labor;
const D = W.daejigeup;
const RATE_KO = formatPercent(W.lateInterest, 0, 'ko');
const RATE_EN = formatPercent(W.lateInterest, 0, 'en');
/** Cas du tableau : montant dû, jours écoulés depuis le départ. */
const CAS: Array<[number, number]> = [[2_000_000, 30], [3_000_000, 60], [6_000_000, 120], [10_000_000, 200], [20_000_000, 379]];
const mensuelMin = (h: Helpers, an: '2026' | '2027') => h.P.labor.minWage[an] * h.M.heuresMois(h.P.labor.weeklyHoursMax);

export default defineGuide({
  id: 'imgeum-chebul',
  group: 'travail',
  order: 2,
  mini: 'chebul',
  related: ['haego-yego-sudang', 'budang-haego', 'jigeup-myeongnyeong', 'minsa-sosong', 'apryu'],
  sources: ['geungi36', 'geungi37', 'geungiSi17', 'daejigeup', 'daejigeupMoel', 'minWage2027'],
  ko: {
    slug: 'imgeum-chebul',
    nav: '못 받은 월급 (임금체불)',
    card: '퇴직 후 못 받은 임금에 붙는 연 20% 지연이자와 나라가 먼저 주는 간이대지급금을 계산합니다.',
    title: `임금체불 2026: 지연이자 연 ${RATE_KO}·간이대지급금 계산`,
    description: `임금체불 2026: 퇴직 후 ${W.paymentDeadlineDays}일이 지나면 연 ${RATE_KO} 지연이자가 붙습니다. 체불액과 날수만 넣으면 이자와 간이대지급금(최대 ${formatMan(D.simpleRetired, 'ko')})을 계산합니다.`,
    h1: '임금체불 2026: 지연이자와 간이대지급금 계산',
    intro: (h) => `퇴직하고 ${h.num(W.paymentDeadlineDays)}일 안에 임금을 못 받았다면 임금체불이 되고, 그다음 날부터 연 ${h.pct(W.lateInterest, 0)}의 지연이자가 붙습니다. 사업주가 끝내 주지 않으면 나라가 간이대지급금으로 최대 ${h.man(D.simpleRetired)}까지 먼저 지급합니다.`,
    resume: (h) => {
      const r = h.M.interetsRetard(6_000_000, 120);
      return `임금체불은 사업주가 정해진 날에 임금이나 퇴직금을 주지 않는 것입니다. 근로자가 퇴직하면 사업주는 ${h.num(W.paymentDeadlineDays)}일 안에 임금, 퇴직금, 그 밖의 모든 금품을 지급해야 합니다(근로기준법 제36조). 이 기한을 넘기면 그다음 날부터 실제로 지급하는 날까지 연 ${h.pct(W.lateInterest, 0)}의 지연이자가 붙습니다(같은 법 제37조, 시행령 제17조). ${h.date(W.lateInterestFrom)}부터는 회사에 다니고 있는 재직자도 정기 지급일에 못 받은 임금에 같은 이율의 지연이자를 받습니다. 예를 들어 퇴직 후 120일 동안 ${h.man(6_000_000)}을 못 받았다면 이자가 붙는 날은 ${h.num(r.jours)}일이고, 지연이자는 ${h.won(r.interets)}입니다. 사업주가 끝내 주지 않으면 고용노동부에 진정을 넣어 체불을 확인받은 뒤, 퇴직자는 간이대지급금으로 최대 ${h.man(D.simpleRetired)}(임금과 퇴직금 각 ${h.man(D.simpleRetiredWage)} 한도), 재직자는 ${h.man(D.simpleEmployed)}까지 근로복지공단에서 먼저 받을 수 있습니다(임금채권보장법 제7조).`;
    },
    body: (h) => {
      const m26 = mensuelMin(h, '2026'), m27 = mensuelMin(h, '2027');
      return `
<h2>퇴직하면 ${h.num(W.paymentDeadlineDays)}일 안에 모두 받아야 합니다</h2>
<p>${h.src('geungi36', '근로기준법 제36조')}는 근로자가 퇴직하거나 사망한 때 사업주가 ${h.num(W.paymentDeadlineDays)}일 안에 임금, 퇴직금, 그 밖의 일체의 금품을 지급하도록 정합니다. 마지막 달 월급, 남은 연차휴가 수당, 퇴직금이 모두 여기에 들어갑니다. 특별한 사정이 있으면 근로자와 사업주가 합의해 기일을 늦출 수 있지만, 근로자가 동의하지 않았다면 기한은 그대로입니다.</p>
<p>재직 중에는 매월 1회 이상 정해진 날짜에 임금을 전액, 통화로 직접 지급해야 합니다(근로기준법 제43조). 정기 지급일에 월급이 들어오지 않았다면 그날부터 이미 체불입니다. 이 규정은 상시 근로자 ${h.num(W.minEmployees)}명 미만 사업장에도 적용됩니다(${h.src('geungi11', '근로기준법 제11조')}, 시행령 별표 1).</p>

<h2>지연이자 연 ${h.pct(W.lateInterest, 0)}: 계산 방법</h2>
<p>${h.src('geungi37', '근로기준법 제37조')}는 기한 안에 주지 않은 임금과 퇴직금에 지연이자를 붙이고, 이율은 대통령령으로 정하도록 했습니다. ${h.src('geungiSi17', '시행령 제17조')}가 정한 이율이 연 ${h.pct(W.lateInterest, 0)}입니다. 민법상 법정이율(연 ${h.pct(h.P.court.interest.civil, 0)})이나 상사 이율(연 ${h.pct(h.P.court.interest.commercial, 0)})보다 훨씬 높아서, 사업주가 지급을 미룰수록 부담이 빠르게 커집니다.</p>
<ul>
<li><strong>퇴직자:</strong> 퇴직일부터 ${h.num(W.paymentDeadlineDays)}일이 지난 다음 날부터 지급하는 날까지</li>
<li><strong>재직자:</strong> 정기 지급일 다음 날부터 지급하는 날까지 (${h.date(W.lateInterestFrom)} 이후 발생한 체불분)</li>
<li><strong>계산식:</strong> 체불액 × 연 ${h.pct(W.lateInterest, 0)} × 지연 일수 ÷ 365</li>
</ul>
${h.table(['못 받은 금액', '퇴직 후 지난 날수', '이자 붙는 날수', '지연이자'], CAS.map(([m, j]) => {
  const r = h.M.interetsRetard(m, j);
  return [h.man(m), `${h.num(j)}일`, `${h.num(r.jours)}일`, h.won(r.interets)];
}), `퇴직자 기준. 계산기와 같은 엔진으로 계산했습니다(연 ${h.pct(W.lateInterest, 0)}, 1년 365일).`, ['r', 'r', 'r', 'r'])}
<p>지연이자는 원금과 따로 청구할 수 있는 법정 채권입니다. 다만 ${h.src('geungiSi17', '시행령')} 제18조는 사업주가 파산선고나 회생절차 개시결정을 받은 경우, 법령상 제약으로 임금 재원을 마련하기 어려운 경우, 임금이 있는지를 법원이나 노동위원회에서 다투는 것이 적절하다고 인정되는 경우에는 그 기간 동안 지연이자를 적용하지 않도록 합니다. 사업주가 이런 사유를 내세우면 지연이자는 줄어들 수 있습니다.</p>

<h2>최저임금보다 적게 받았다면 그 차액도 체불입니다</h2>
<p>최저임금보다 적은 임금은 그 차액만큼 체불입니다. 근로계약서에 더 낮은 금액을 적었어도 그 부분은 무효입니다(최저임금법 제6조). 2026년과 2027년 최저임금은 다음과 같고, 월 환산액은 주 ${h.num(W.weeklyHoursMax)}시간 근무에 유급 주휴시간을 더한 월 ${h.num(h.M.heuresMois(W.weeklyHoursMax))}시간 기준입니다.</p>
${h.table(['연도', '시간급', `월 환산액 (${h.num(h.M.heuresMois(W.weeklyHoursMax))}시간)`, '근거'], [
  ['2026년', h.won(W.minWage['2026']), h.won(m26), h.src('minWage', '최저임금위원회 결정')],
  ['2027년', h.won(W.minWage['2027']), h.won(m27), h.src('minWage2027', `${h.date(h.P.sources.minWage2027.published)} 고시`)],
], '최저임금 시간급과 월 환산액', ['l', 'r', 'r', 'l'])}
<p>예를 들어 2026년에 주 ${h.num(W.weeklyHoursMax)}시간 일하고 월 ${h.man(2_000_000)}을 받았다면 매달 ${h.won(m26 - 2_000_000)}이 모자랍니다. 이 차액이 쌓인 금액도 퇴직 후 ${h.num(W.paymentDeadlineDays)}일이 지나면 지연이자 대상입니다.</p>

<h2>사업주가 끝내 안 주면: 간이대지급금</h2>
<p>사업주가 돈이 없거나 버티는 경우, 근로복지공단이 체불 임금 일부를 먼저 지급하고 나중에 사업주에게 받아 냅니다. 이것이 대지급금입니다(${h.src('daejigeup', '임금채권보장법 제7조')}). 회사가 망하지 않았어도 받을 수 있는 것이 <strong>간이대지급금</strong>입니다.</p>
${h.table(['구분', '임금 한도', '퇴직금 한도', '합계 상한'], [
  ['퇴직자', h.man(D.simpleRetiredWage), h.man(D.simpleRetiredSeverance), h.man(D.simpleRetired)],
  ['재직자 (저임금)', h.man(D.simpleEmployed), '해당 없음', h.man(D.simpleEmployed)],
], '간이대지급금 상한 (임금채권보장법 제7조, 고용노동부 고시)', ['l', 'r', 'r', 'r'])}
<p>간이대지급금을 받으려면 체불 사실이 공식적으로 확인돼야 합니다. 보통은 고용노동부 지방관서에 진정을 넣어 근로감독관이 발급하는 체불임금등·사업주확인서를 받거나, 법원의 확정판결이나 지급명령을 받아 둡니다. 재직자는 고시가 정한 저임금 기준에 해당해야 신청할 수 있습니다. 신청 기한은 퇴직일(재직자는 마지막 체불 발생일)과 진정·소송 제기일, 확인서·판결일을 기준으로 따로 정해져 있으므로(임금채권보장법 시행령 제7조, 제9조), 확인서를 받으면 미루지 말고 근로복지공단에 신청하십시오.</p>

<h2>회사가 도산했다면: 도산대지급금 ${h.num(D.insolvencyMonths)}개월분</h2>
<p>사업주가 파산선고나 회생절차 개시결정을 받았거나 고용노동부가 도산을 인정한 경우에는 도산대지급금을 받습니다. ${h.date(D.insolvencyFrom)} 이후 파산·회생·도산인정이 이루어진 사건부터 임금 보장 기간이 최종 ${h.num(D.insolvencyMonths)}개월분으로 늘었고, 1인당 최대 금액은 ${h.man(D.insolvencyMax)}입니다(${h.src('daejigeupMoel', '고용노동부 보도자료')}). 다만 월 상한이 퇴직 당시 나이에 따라 다르기 때문에 최대 금액은 연령대마다 다릅니다.</p>
${h.table(['퇴직 당시 나이', '임금·퇴직금 월 상한'], D.ageCaps.map((c, i) => [i === 0 ? `${c.under}세 미만` : i === D.ageCaps.length - 1 ? `${D.ageCaps[i - 1].under}세 이상` : `${D.ageCaps[i - 1].under}세 이상 ${c.under}세 미만`, h.man(c.cap)]), '도산대지급금 월 상한 (고용노동부 고시)', ['l', 'r'])}

<h2>못 받은 임금을 받아 내는 순서</h2>
<ol>
<li><strong>증거 모으기:</strong> 근로계약서, 급여명세서, 통장 입금 내역, 출퇴근 기록, 업무 메신저를 보관합니다. 계약서가 없어도 근로자임을 보여 주는 자료가 있으면 됩니다.</li>
<li><strong>진정 제기:</strong> 고용노동부 노동포털이나 사업장 관할 지방고용노동관서에 임금체불 진정을 넣습니다. 비용은 들지 않습니다. 근로감독관이 사업주를 불러 조사하고 지급을 지도합니다.</li>
<li><strong>확인서 받기:</strong> 사업주가 그래도 주지 않으면 체불임금등·사업주확인서를 받습니다. 이 확인서로 간이대지급금을 신청하거나, 대한법률구조공단의 무료 소송 지원을 받을 수 있습니다.</li>
<li><strong>법원 절차:</strong> 사업주가 체불 자체는 인정한다면 ${h.a('jigeup-myeongnyeong', '지급명령 신청')}이 싸고 빠릅니다. 다툼이 있으면 ${h.a('minsa-sosong', '민사소송')}으로 갑니다. 판결을 받은 뒤에는 사업주의 예금이나 거래처 대금을 압류할 수 있습니다.</li>
</ol>
<p>임금을 주지 않은 사업주는 형사처벌 대상이기도 합니다(근로기준법 제109조). 다만 형사처벌과 돈을 받는 것은 별개이므로, 처벌 절차와 함께 지급명령이나 대지급금 신청을 함께 진행하는 것이 좋습니다. 임금채권에는 소멸시효가 있으므로(근로기준법 제49조), 퇴직 후 오래 미루지 않는 것이 안전합니다.</p>

<h2>자주 헷갈리는 점</h2>
<ul>
<li><strong>해고로 그만둔 경우:</strong> 해고예고 없이 바로 해고됐다면 체불 임금과 별도로 ${h.a('haego-yego-sudang', '해고예고수당')}도 청구할 수 있습니다. 해고 자체가 부당하다고 보면 ${h.a('budang-haego', '부당해고 구제신청')}을 따로 검토합니다.</li>
<li><strong>퇴직금:</strong> 근로자퇴직급여 보장법 제4조의 계속 근로기간과 근로시간 요건을 채웠다면 퇴직금이 생깁니다. 못 받은 퇴직금에도 같은 지연이자가 붙고, 간이대지급금도 퇴직금 몫이 따로 있습니다.</li>
<li><strong>5인 미만 사업장:</strong> 금품 청산과 지연이자 규정은 상시 근로자 ${h.num(W.minEmployees)}명 미만 사업장에도 그대로 적용됩니다.</li>
<li><strong>외국인 근로자:</strong> 체류 자격과 관계없이 일한 대가는 받을 수 있고, 진정도 같은 방법으로 넣습니다. 고용노동부 상담센터는 국번 없이 1350입니다.</li>
</ul>

<h2>이 계산기가 하지 않는 것</h2>
<p>계산기는 입력한 체불액과 날수로 법정 지연이자와 간이대지급금 상한을 계산합니다. 체불액 자체가 얼마인지(연장근로수당, 주휴수당, 통상임금 범위), 사업주가 시행령 제18조의 예외 사유를 주장할 수 있는지, 대지급금 신청 요건을 갖췄는지는 판단하지 않습니다. 실제 지급액은 근로복지공단의 심사로 정해지며, 이미 받은 돈은 빼고 지급됩니다. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 자문을 하지 않습니다.</p>`;
    },
    faqs: (h) => {
      const r = h.M.interetsRetard(3_000_000, 14 + 365);
      return [
        { q: '임금체불 지연이자는 언제부터 붙나요?', a: `퇴직자는 퇴직일부터 ${h.num(W.paymentDeadlineDays)}일이 지난 다음 날부터 실제로 받는 날까지 연 ${h.pct(W.lateInterest, 0)}가 붙습니다(근로기준법 제37조). 재직자는 ${h.date(W.lateInterestFrom)} 이후 생긴 체불분에 대해 정기 지급일 다음 날부터 같은 이율이 적용됩니다. 이자는 체불액 × 연 ${h.pct(W.lateInterest, 0)} × 지연 일수 ÷ 365로 계산하며, 원금과 함께 청구할 수 있습니다.` },
        { q: '임금체불 300만 원이면 1년 지연이자는 얼마인가요?', a: `퇴직 후 ${h.num(W.paymentDeadlineDays)}일 기한이 지나고 1년(365일) 동안 ${h.man(3_000_000)}을 못 받았다면 지연이자는 ${h.won(r.interets)}입니다. 연 ${h.pct(W.lateInterest, 0)}를 날수로 나눠 계산하므로 기간이 길수록 그대로 늘어납니다. 사업주가 파산했거나 법원에서 다투는 기간은 빠질 수 있습니다. 진정서나 지급명령 신청서에 원금과 함께 적어 청구하면 됩니다.` },
        { q: '임금체불 간이대지급금은 얼마까지 받나요?', a: `퇴직자는 임금 ${h.man(D.simpleRetiredWage)}, 퇴직금 ${h.man(D.simpleRetiredSeverance)} 한도 안에서 합계 최대 ${h.man(D.simpleRetired)}입니다. 재직자는 저임금 근로자에 한해 최대 ${h.man(D.simpleEmployed)}입니다(임금채권보장법 제7조). 체불임금등·사업주확인서나 판결이 있어야 근로복지공단에 신청할 수 있습니다. 실제 지급액은 공단 심사로 정해지고, 사업주에게 이미 받은 돈은 빠집니다.` },
        { q: '임금체불 진정은 어디에 넣고 비용이 드나요?', a: `사업장 관할 지방고용노동관서나 고용노동부 노동포털에 넣으며 비용은 들지 않습니다. 근로감독관이 사업주를 조사하고 지급을 지도합니다. 해결되지 않으면 체불임금등·사업주확인서를 발급받아 간이대지급금이나 대한법률구조공단 무료 소송에 씁니다. 외국인 근로자도 같은 방법으로 진정할 수 있습니다.` },
        { q: '회사에 다니면서 월급이 밀려도 지연이자를 받을 수 있나요?', a: `받을 수 있습니다. ${h.date(W.lateInterestFrom)}부터 근로기준법 제37조가 바뀌어 재직자의 체불 임금에도 연 ${h.pct(W.lateInterest, 0)} 지연이자가 붙습니다. 그 이전에 생긴 체불분에는 이 규정 대신 민법·상법의 일반 지연손해금 이율이 적용됩니다. 퇴직하면 퇴직 후 ${h.num(W.paymentDeadlineDays)}일이 지난 때부터 전액에 연 ${h.pct(W.lateInterest, 0)}가 붙습니다.` },
      ];
    },
  },
  en: {
    slug: 'unpaid-wages',
    nav: 'Unpaid wages',
    card: 'Work out the 20% late interest on wages your Korean employer has not paid, and what the state will advance.',
    title: `Unpaid wages Korea 2026: ${RATE_EN} late interest and state payout`,
    description: `Unpaid wages in Korea 2026: after ${W.paymentDeadlineDays} days, ${RATE_EN} a year runs on what you are owed. Enter amount and days for the interest and the state advance up to ${formatMan(D.simpleRetired, 'en')}.`,
    h1: 'Unpaid wages in Korea 2026: late interest and state substitute payment',
    intro: (h) => `Unpaid wages in Korea carry late interest: if your employer has not paid everything within ${h.num(W.paymentDeadlineDays)} days of your last day, ${h.pct(W.lateInterest, 0)} a year runs from the next day. If the employer never pays, the state can advance up to ${h.won(D.simpleRetired)}.`,
    resume: (h) => {
      const r = h.M.interetsRetard(6_000_000, 120);
      return `Unpaid wages (imgeum chebul, 임금체불) means an employer has not paid wages or severance on time. When a worker leaves, Korean law gives the employer ${h.num(W.paymentDeadlineDays)} days to pay every wage, severance and other sum owed (Labor Standards Act, article 36). After that deadline, interest at ${h.pct(W.lateInterest, 0)} a year runs on the unpaid amount until the day it is paid (article 37 and Enforcement Decree article 17). Since ${h.date(W.lateInterestFrom)}, current employees also earn the same interest on wages missed on a regular payday. For example, a worker who left 120 days ago and is still owed ${h.won(6_000_000)} has ${h.num(r.jours)} days of interest, which comes to ${h.won(r.interets)}. If the employer never pays, a complaint to the Ministry of Employment and Labor produces an arrears certificate, and the Korea Workers' Compensation and Welfare Service then advances a simplified substitute payment of up to ${h.won(D.simpleRetired)} to a leaver, or ${h.won(D.simpleEmployed)} to a low-paid current employee (Wage Claim Guarantee Act, article 7).`;
    },
    body: (h) => {
      const m26 = mensuelMin(h, '2026'), m27 = mensuelMin(h, '2027');
      return `
<h2>The ${h.num(W.paymentDeadlineDays)}-day deadline after you leave</h2>
<p>Under ${h.src('geungi36', 'article 36 of the Labor Standards Act')}, when a worker leaves or dies, the employer must pay all wages, severance and any other money owed within ${h.num(W.paymentDeadlineDays)} days. That covers the last month's salary, pay for unused annual leave and severance pay (toejikgeum, 퇴직금). The deadline can be pushed back only by agreement between the worker and the employer for a special reason; if you did not agree, it stands.</p>
<p>While you are still employed, wages must be paid in full, in cash or by transfer, directly to you, at least once a month on a fixed date (article 43). If your salary does not arrive on payday, it is already in arrears. These rules apply even to workplaces with fewer than ${h.num(W.minEmployees)} regular employees (${h.src('geungi11', 'article 11')} and Enforcement Decree table 1).</p>

<h2>How the ${h.pct(W.lateInterest, 0)} late interest is calculated</h2>
<p>${h.src('geungi37', 'Article 37')} attaches late interest (jiyeon ija, 지연이자) to unpaid wages and severance, at a rate set by presidential decree. ${h.src('geungiSi17', 'Enforcement Decree article 17')} sets it at ${h.pct(W.lateInterest, 0)} a year, ${h.num(W.lateInterest / h.P.court.interest.civil)} times the ${h.pct(h.P.court.interest.civil, 0)} civil statutory rate, so delay quickly becomes expensive for the employer.</p>
<ul>
<li><strong>Leavers:</strong> from the day after the ${h.num(W.paymentDeadlineDays)}-day deadline until the day of payment.</li>
<li><strong>Current employees:</strong> from the day after the regular payday until payment, for arrears arising on or after ${h.date(W.lateInterestFrom)}.</li>
<li><strong>Formula:</strong> amount owed × ${h.pct(W.lateInterest, 0)} × days late ÷ 365.</li>
</ul>
${h.table(['Amount owed', 'Days since leaving', 'Days of interest', 'Late interest'], CAS.map(([m, j]) => {
  const r = h.M.interetsRetard(m, j);
  return [h.won(m), h.num(j), h.num(r.jours), h.won(r.interets)];
}), `For a worker who has left, computed by the same engine as the calculator (${h.pct(W.lateInterest, 0)} a year, 365-day year).`, ['r', 'r', 'r', 'r'])}
<p>The interest is a separate statutory claim you can add to the principal. Article 18 of the Enforcement Decree suspends it, however, for any period in which the employer is in bankruptcy or court rehabilitation, cannot raise the funds because of legal restrictions, or is reasonably disputing before a court or labour commission whether the wages are owed. An employer who relies on one of these grounds can reduce the interest.</p>

<h2>Pay below the minimum wage counts as unpaid wages</h2>
<p>Anything below the minimum wage (choejeo imgeum, 최저임금) is owed as arrears, whatever the contract says; a lower contractual rate is void to that extent (Minimum Wage Act, article 6). The monthly figure below assumes a ${h.num(W.weeklyHoursMax)}-hour week plus paid weekly rest, which is ${h.num(h.M.heuresMois(W.weeklyHoursMax))} paid hours a month.</p>
${h.table(['Year', 'Hourly', `Monthly (${h.num(h.M.heuresMois(W.weeklyHoursMax))} hours)`, 'Basis'], [
  ['2026', h.won(W.minWage['2026']), h.won(m26), h.src('minWage', 'Minimum Wage Commission')],
  ['2027', h.won(W.minWage['2027']), h.won(m27), h.src('minWage2027', `notice of ${h.date(h.P.sources.minWage2027.published)}`)],
], 'Minimum wage, hourly and monthly', ['l', 'r', 'r', 'l'])}
<p>A full-time worker paid ${h.won(2_000_000)} a month in 2026 is short by ${h.won(m26 - 2_000_000)} every month. The shortfall builds up as arrears and, once you leave, carries late interest after the ${h.num(W.paymentDeadlineDays)}-day deadline like any other wage.</p>

<h2>When the employer still will not pay: the simplified substitute payment</h2>
<p>When an employer has no money or simply refuses, the Korea Workers' Compensation and Welfare Service (Geunro Bokji Gongdan, 근로복지공단) pays part of the arrears itself and recovers it from the employer later. This is the substitute payment (daejigeupgeum, 대지급금) under ${h.src('daejigeup', 'article 7 of the Wage Claim Guarantee Act')}. The <strong>simplified</strong> version (gani daejigeupgeum, 간이대지급금) does not require the business to be insolvent.</p>
${h.table(['Who', 'Wage cap', 'Severance cap', 'Overall cap'], [
  ['Worker who has left', h.won(D.simpleRetiredWage), h.won(D.simpleRetiredSeverance), h.won(D.simpleRetired)],
  ['Current employee (low-paid)', h.won(D.simpleEmployed), 'not covered', h.won(D.simpleEmployed)],
], 'Simplified substitute payment caps (Wage Claim Guarantee Act art. 7 and ministry notice)', ['l', 'r', 'r', 'r'])}
<p>The arrears must be officially established first. Usually that means a complaint (jinjeong, 진정) to the local labour office, after which the labour inspector issues an arrears certificate (chebul imgeumdeung saeopju hwaginseo, 체불임금등·사업주확인서); a final judgment or payment order also works. Current employees qualify only below the low-pay threshold set by ministry notice. Filing windows run from your leaving date (or the last missed payday), from the complaint or lawsuit and from the certificate or judgment (Enforcement Decree articles 7 and 9), so apply to the Service as soon as you hold the certificate.</p>

<h2>If the company is insolvent: ${h.num(D.insolvencyMonths)} months covered</h2>
<p>Where the employer has been declared bankrupt, has entered court rehabilitation or has been recognised as insolvent by the ministry, the insolvency substitute payment applies instead. For cases where that event occurred on or after ${h.date(D.insolvencyFrom)}, it covers the last ${h.num(D.insolvencyMonths)} months of wages, with an overall ceiling of ${h.won(D.insolvencyMax)} per person (${h.src('daejigeupMoel', 'ministry press release')}). Monthly caps depend on your age when you left, so the real ceiling differs by age group.</p>
${h.table(['Age when leaving', 'Monthly cap (wages and severance)'], D.ageCaps.map((c, i) => [i === 0 ? `Under ${c.under}` : i === D.ageCaps.length - 1 ? `${D.ageCaps[i - 1].under} and over` : `${D.ageCaps[i - 1].under} to ${c.under - 1}`, h.won(c.cap)]), 'Insolvency substitute payment, monthly caps (ministry notice)', ['l', 'r'])}

<h2>Steps to recover what you are owed</h2>
<ol>
<li><strong>Keep evidence:</strong> contract, payslips, bank statements, clock-in records and work chats. A missing contract is not fatal if other records show you worked there.</li>
<li><strong>File a complaint:</strong> online on the ministry's labour portal or at the local labour office for your workplace. It is free, and the inspector summons the employer and orders payment.</li>
<li><strong>Get the certificate:</strong> if the employer still refuses, ask for the arrears certificate. It opens the simplified substitute payment and free legal representation from the Korea Legal Aid Corporation (대한법률구조공단).</li>
<li><strong>Go to court:</strong> if the employer does not deny the debt, a ${h.a('jigeup-myeongnyeong', 'payment order')} is cheaper than a lawsuit; if it does, a ${h.a('minsa-sosong', 'civil lawsuit')}. With a judgment you can garnish the employer's bank accounts or receivables.</li>
</ol>
<p>Failing to pay wages is also a criminal offence (article 109), but a conviction does not put money in your account, so run the payment order or substitute payment claim alongside any criminal case. Wage claims are subject to a limitation period (article 49), so do not wait long after leaving.</p>

<h2>Common questions behind the numbers</h2>
<ul>
<li><strong>Dismissed without warning:</strong> you can claim ${h.a('haego-yego-sudang', 'dismissal notice pay')} on top of unpaid wages. If you think the dismissal itself was unjustified, look at an ${h.a('budang-haego', 'unfair dismissal application')}.</li>
<li><strong>Severance:</strong> owed once you meet the service-length and weekly-hours conditions of article 4 of the Employee Retirement Benefit Security Act. Unpaid severance carries the same late interest and has its own share of the substitute payment.</li>
<li><strong>Foreign workers:</strong> you are owed pay for work done whatever your visa status, and complaints work the same way. The ministry helpline is 1350, with interpreters.</li>
</ul>

<h2>What this calculator does not do</h2>
<p>It computes the statutory interest and the simplified substitute payment cap from the amount and number of days you enter. It does not work out what you are owed in the first place (overtime, weekly rest pay, what counts as ordinary wages), whether the employer can invoke an article 18 exception, or whether you meet every condition for the substitute payment. The Service decides the actual amount and deducts anything already paid. This site is not a law firm and does not advise on individual cases.</p>`;
    },
    faqs: (h) => {
      const r = h.M.interetsRetard(3_000_000, 14 + 365);
      return [
        { q: 'When does late interest on unpaid wages start in Korea?', a: `For a worker who has left, interest at ${h.pct(W.lateInterest, 0)} a year starts the day after the ${h.num(W.paymentDeadlineDays)}-day payment deadline and runs until payment (Labor Standards Act, article 37). For current employees it starts the day after the missed payday, for arrears arising on or after ${h.date(W.lateInterestFrom)}.` },
        { q: 'How much interest does ₩3 million of unpaid wages earn in a year?', a: `If ${h.won(3_000_000)} is still unpaid a full year (365 days) after the ${h.num(W.paymentDeadlineDays)}-day deadline, the interest is ${h.won(r.interets)}. It grows day by day at ${h.pct(W.lateInterest, 0)} a year, though periods of employer bankruptcy or a reasonable court dispute can be excluded under the Enforcement Decree.` },
        { q: 'How much is the simplified substitute payment for unpaid wages?', a: `A worker who has left can receive up to ${h.won(D.simpleRetiredWage)} for wages and ${h.won(D.simpleRetiredSeverance)} for severance, ${h.won(D.simpleRetired)} at most in total. A low-paid current employee can receive up to ${h.won(D.simpleEmployed)}. You need an arrears certificate from the labour office or a court judgment first.` },
        { q: 'Where do I file an unpaid wage complaint, and does it cost anything?', a: `File with the regional labour office for your workplace or online on the Ministry of Employment and Labor portal; it is free. An inspector investigates and orders payment. If that fails, the arrears certificate lets you claim the substitute payment or free legal aid for a lawsuit.` },
      ];
    },
  },
});
