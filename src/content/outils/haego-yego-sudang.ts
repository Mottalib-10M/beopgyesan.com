/**
 * 해고예고수당 : 30일 전 예고 또는 30일분 이상 통상임금 (근로기준법 제26조), exception 3개월 미만 (단서 1호, 2019-01-15).
 * Chiffres : P.labor ; montants : M.preavis.
 */
import { defineGuide } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatWon, formatMan } from '../../lib/format';
import { preavis } from '../../lib/engine/labor';

const W = P.labor;
/** Exemple de la description : 300만 원 par mois, temps plein, prévenu le jour même. */
const EX = preavis(3_000_000, W.weeklyHoursMax, 12, 0).montant;
/** Cas du tableau : salaire mensuel, heures par semaine. Le premier = salaire minimum mensuel 2026. */
const CAS = (min: number): Array<[number, number]> => [[min, W.weeklyHoursMax], [2_500_000, W.weeklyHoursMax], [3_000_000, W.weeklyHoursMax], [4_000_000, W.weeklyHoursMax], [5_000_000, W.weeklyHoursMax], [1_200_000, 20]];

/** Millésime du salaire minimum au jour du build : 10 700 wons dès le 1er janvier 2027 (minimumwage.go.kr, lu le 2026-12-24). */
const anMin = (h: { today: string }): '2026' | '2027' => (h.today >= '2027-01-01' ? '2027' : '2026');
export default defineGuide({
  id: 'haego-yego-sudang',
  group: 'travail',
  order: 3,
  mini: 'yego',
  related: ['budang-haego', 'imgeum-chebul', 'jigeup-myeongnyeong'],
  sources: ['geungi26', 'geungi27', 'geungi23', 'geungiSi6', 'geungi11', 'minWage'],
  ko: {
    slug: 'haego-yego-sudang',
    nav: '해고예고수당',
    card: `${W.noticeDays}일 전에 알리지 않고 해고했다면 받을 ${W.noticeDays}일분 통상임금을 계산합니다.`,
    title: `해고예고수당 2026: 월급 300만 원이면 약 ${formatMan(Math.round(EX / 10000) * 10000, 'ko')}, 계산기`,
    description: `해고예고수당 2026: 해고일 ${W.noticeDays}일 전에 알리지 않았다면 ${W.noticeDays}일분 통상임금을 줘야 합니다. 월급 300만 원이면 약 ${formatMan(Math.round(EX / 10000) * 10000, 'ko')}. 계속 근로 ${W.noticeMinMonths}개월 미만은 예외입니다.`,
    h1: `해고예고수당 2026: ${W.noticeDays}일분 통상임금 계산`,
    intro: (h) => `사업주가 해고하려면 ${h.num(W.noticeDays)}일 전에 알려야 하고, 그러지 않았다면 ${h.num(W.noticeDays)}일분 이상의 통상임금을 해고예고수당으로 줘야 합니다. <!--ex-->월 통상임금 ${h.man(3_000_000)}인 주 ${h.num(W.weeklyHoursMax)}시간 근로자라면 ${h.won(EX)}입니다.<!--/ex-->`,
    resume: (h) => `해고예고수당은 사업주가 근로자를 해고하면서 ${h.num(W.noticeDays)}일 전에 예고하지 않았을 때 지급해야 하는 ${h.num(W.noticeDays)}일분 이상의 통상임금입니다(근로기준법 제26조). 금액은 통상시급에 1일 소정근로시간을 곱한 1일 통상임금에 ${h.num(W.noticeDays)}일을 곱해 구합니다. 주 ${h.num(W.weeklyHoursMax)}시간 근로자는 유급 주휴시간을 더해 월 ${h.num(h.M.heuresMois(W.weeklyHoursMax))}시간으로 시급을 나누므로, 월 통상임금 ${h.man(3_000_000)}이면 ${h.won(EX)}입니다. 예고를 했더라도 ${h.num(W.noticeDays)}일에 하루라도 모자라면 ${h.num(W.noticeDays)}일분 전액을 줘야 합니다. 다만 계속 근로한 기간이 ${h.num(W.noticeMinMonths)}개월 미만인 근로자, 천재·사변 등 부득이한 사유로 사업을 계속할 수 없는 경우, 근로자가 고의로 사업에 막대한 지장을 주어 고용노동부령이 정한 사유에 해당하는 경우에는 예고 의무가 없습니다. 이 규정은 상시 근로자 ${h.num(W.minEmployees)}명 미만 사업장에도 적용되고, 해고가 정당한지와는 별개로 판단합니다.`,
    body: (h) => {
      const an = anMin(h), min = h.P.labor.minWage[an] * h.M.heuresMois(W.weeklyHoursMax);
      return `
<h2>해고예고 의무: ${h.num(W.noticeDays)}일 전 예고 또는 ${h.num(W.noticeDays)}일분 임금</h2>
<p>${h.src('geungi26', '근로기준법 제26조')}에 따라 사업주는 근로자를 해고하려면 적어도 ${h.num(W.noticeDays)}일 전에 예고해야 합니다. 예고하지 않았다면 ${h.num(W.noticeDays)}일분 이상의 통상임금을 지급해야 하는데, 이 돈이 해고예고수당입니다. 갑자기 일자리를 잃은 근로자가 다음 일을 찾을 동안 생계를 유지하도록 하려는 제도입니다.</p>
<p>예고 기간은 날짜를 기준으로 셉니다. 예를 들어 해고 통보를 20일 전에 받았다면 법이 요구한 기간을 채우지 못했으므로, 사업주는 모자란 10일분이 아니라 ${h.num(W.noticeDays)}일분 전액을 지급해야 합니다. 제26조는 모자란 날수만큼 나눠 계산하는 방식을 두고 있지 않기 때문입니다.</p>

<h2>통상임금으로 계산하는 방법</h2>
<p>해고예고수당의 기준은 평균임금이 아니라 <strong>통상임금</strong>입니다. 통상임금은 소정근로에 대해 정기적·일률적으로 주기로 정한 임금으로, 기본급과 매달 고정으로 받는 직무수당·직책수당이 대표적입니다. 연장·야간·휴일근로 수당처럼 실제로 일한 만큼 달라지는 돈은 들어가지 않습니다. 대법원은 2024년 12월 19일 전원합의체 판결(2023다302838)에서 재직 조건이나 근무일수 조건이 붙은 정기상여금도 통상임금에 들어갈 수 있다고 판단 기준을 바꿨습니다.</p>
<ol>
<li><strong>통상시급:</strong> 월 통상임금 ÷ 월 소정근로시간. 주 ${h.num(W.weeklyHoursMax)}시간이면 유급 주휴시간을 더해 월 ${h.num(h.M.heuresMois(W.weeklyHoursMax))}시간입니다(${h.src('geungiSi6', '근로기준법 시행령 제6조')}).</li>
<li><strong>1일 통상임금:</strong> 통상시급 × 1일 소정근로시간(최대 ${h.num(W.dailyHours)}시간).</li>
<li><strong>해고예고수당:</strong> 1일 통상임금 × ${h.num(W.noticeDays)}일.</li>
</ol>
${h.table(['월 통상임금', '주 소정근로시간', '통상시급', '1일 통상임금', '해고예고수당'], CAS(min).map(([m, hs]) => {
  const r = h.M.preavis(m, hs, 12, 0);
  return [h.won(m), `${h.num(hs)}시간`, h.won(r.horaire), h.won(r.journalier), h.won(r.montant)];
}), `계속 근로 12개월, 당일 해고 통보 기준. 첫 줄은 ${an}년 최저임금(시간급 ${h.won(h.P.labor.minWage[an])}) 월 환산액입니다. 계산기와 같은 엔진으로 계산했습니다.`, ['r', 'r', 'r', 'r', 'r'])}
<p>단시간 근로자는 1주 소정근로시간을 ${h.num(W.workDaysPerWeek)}일로 나눈 시간이 1일 소정근로시간이 됩니다. 주 ${h.num(W.juhyuMinWeeklyHours)}시간 미만으로 일하는 초단시간 근로자는 주휴시간이 없으므로 월 시간 수가 그만큼 줄어듭니다.</p>

<h2>해고예고수당을 받지 못하는 세 가지 경우</h2>
<p>제26조 단서는 다음 경우에 예고 의무를 면제합니다.</p>
<ul>
<li><strong>계속 근로 ${h.num(W.noticeMinMonths)}개월 미만:</strong> 입사한 지 ${h.num(W.noticeMinMonths)}개월이 안 된 근로자는 수습이든 정규직이든 예고 대상이 아닙니다. ${h.date(h.P.sources.geungi26.published)} 시행된 개정으로 예전의 일용근로자, 단기 계약직, 수습 사용 중인 근로자 등 개별 예외가 이 하나의 기준으로 바뀌었습니다.</li>
<li><strong>천재·사변 등 부득이한 사유:</strong> 화재나 재해 같은 사유로 사업을 계속하는 것이 불가능한 경우입니다. 단순한 경영난은 여기에 해당하지 않습니다.</li>
<li><strong>근로자의 고의로 인한 중대한 손해:</strong> 근로기준법 시행규칙 별표 1이 정한 사유(공금을 착복하거나 횡령한 경우, 사업의 기밀을 경쟁 업체에 넘긴 경우, 사업장 기물을 고의로 부숴 생산에 막대한 지장을 준 경우 등)에 해당해야 합니다. 사업주가 징계해고 사유가 있다고 주장하는 것만으로는 부족합니다.</li>
</ul>

<h2>해고예고와 부당해고는 다른 문제입니다</h2>
<p>해고예고수당을 받았다고 해서 해고가 정당해지는 것은 아니고, 반대로 정당한 해고여도 예고를 하지 않았다면 수당은 줘야 합니다. 대법원은 해고가 나중에 무효로 판단되더라도 이미 받은 해고예고수당을 돌려줄 필요가 없다고 보았습니다(대법원 2018. 9. 13. 선고 2017다16778 판결). 해고 자체를 다투려면 해고일부터 ${h.num(W.remedyMonths)}개월 안에 노동위원회에 구제신청을 해야 합니다(${h.src('geungi28', '근로기준법 제28조')}). 자세한 절차는 ${h.a('budang-haego', '부당해고 구제신청 기간')} 페이지에서 다룹니다.</p>
<p>해고는 사유와 시기를 적은 서면으로 알려야 효력이 있습니다(${h.src('geungi27', '근로기준법 제27조')}). 문자나 구두로만 해고했다면 해고 자체가 무효일 수 있습니다. 해고예고를 서면으로 하면서 사유와 시기를 함께 적었다면 서면통지를 한 것으로 봅니다. 업무상 부상이나 질병으로 요양하는 기간과 그 뒤 ${h.num(W.noticeDays)}일, 출산 전후 휴가 기간과 그 뒤 ${h.num(W.noticeDays)}일 동안은 원칙적으로 해고할 수 없습니다(${h.src('geungi23', '제23조 제2항')}).</p>

<h2>${h.num(W.minEmployees)}인 미만 사업장도 적용됩니다</h2>
<p>상시 근로자 ${h.num(W.minEmployees)}명 미만 사업장에는 근로기준법 일부만 적용되는데, 해고예고(제26조)는 적용되는 조항에 들어 있습니다(${h.src('geungi11', '근로기준법 제11조')}, 시행령 별표 1). 반면 정당한 이유 없는 해고 금지(제23조 제1항)와 부당해고 구제신청(제28조)은 적용되지 않습니다. 그래서 작은 가게나 식당에서 갑자기 해고된 경우에는 해고예고수당이 사실상 받을 수 있는 가장 확실한 돈입니다.</p>

<h2>받지 못했다면: 청구 방법</h2>
<ol>
<li>해고 통보를 받은 날짜와 방식(문자, 녹음, 서면)을 기록해 둡니다.</li>
<li>사업주에게 해고예고수당을 요구합니다. 고용노동부는 해고와 동시에 지급해야 하는 것으로 해석합니다.</li>
<li>지급하지 않으면 지방고용노동관서에 진정을 넣습니다. 해고예고수당을 주지 않는 것도 근로기준법 위반으로 형사처벌 대상입니다(제110조).</li>
<li>남은 임금과 퇴직금도 함께 못 받았다면 ${h.a('imgeum-chebul', '임금체불 지연이자 계산')}으로 이자까지 확인하고, 사업주가 버티면 ${h.a('jigeup-myeongnyeong', '지급명령')}을 신청합니다.</li>
</ol>

<h2>이 계산기가 하지 않는 것</h2>
<p>계산기는 입력한 월 통상임금과 근로시간으로 제26조의 최소 금액을 계산합니다. 어떤 수당이 통상임금에 들어가는지, 천재·사변이나 근로자 귀책 사유에 해당하는지, 해고가 정당한지는 판단하지 않습니다. 취업규칙이나 단체협약이 더 긴 예고 기간이나 더 많은 수당을 정했다면 그 기준이 우선합니다. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 자문을 하지 않습니다.</p>`;
    },
    faqs: (h) => {
      const r = h.M.preavis(2_500_000, W.weeklyHoursMax, 6, 0);
      return [
        { q: '해고예고수당은 어떻게 계산하나요?', a: `월 통상임금을 월 소정근로시간(주 ${h.num(W.weeklyHoursMax)}시간이면 ${h.num(h.M.heuresMois(W.weeklyHoursMax))}시간)으로 나눠 통상시급을 구하고, 1일 소정근로시간을 곱해 1일 통상임금을 낸 뒤 ${h.num(W.noticeDays)}일을 곱합니다. 월 ${h.man(2_500_000)}이면 ${h.won(r.montant)}입니다(근로기준법 제26조). 연장·야간·휴일근로 수당은 통상임금에 들어가지 않습니다.` },
        { q: '해고예고수당은 입사 몇 개월부터 받을 수 있나요?', a: `계속 근로한 기간이 ${h.num(W.noticeMinMonths)}개월 이상이면 받을 수 있습니다. ${h.num(W.noticeMinMonths)}개월 미만이면 수습이든 정규직이든 예고 의무가 없습니다(근로기준법 제26조 단서 1호). 기간은 입사일부터 해고일까지로 셉니다. 예고수당이 없더라도 일한 날의 임금과 수당은 퇴직 후 정해진 기한 안에 모두 받아야 합니다.` },
        { q: '해고 20일 전에 통보받았는데 해고예고수당을 받을 수 있나요?', a: `받을 수 있습니다. 법은 ${h.num(W.noticeDays)}일 전 예고를 요구하므로 하루라도 모자라면 예고하지 않은 것으로 봅니다. 이때는 모자란 날수가 아니라 ${h.num(W.noticeDays)}일분 통상임금 전액을 받습니다. 남은 20일 동안 일한 임금은 별도로 받습니다. 통보 날짜를 증명할 문자, 녹음, 서면은 꼭 보관해 두고, 사업주가 주지 않으면 지방고용노동관서에 진정을 넣습니다.` },
        { q: `${h.num(W.minEmployees)}인 미만 사업장에서도 해고예고수당을 받나요?`, a: `받습니다. 상시 근로자 ${h.num(W.minEmployees)}명 미만 사업장에도 근로기준법 제26조는 적용됩니다(시행령 별표 1). 다만 부당해고 구제신청은 ${h.num(W.minEmployees)}인 미만 사업장에 적용되지 않으므로, 작은 사업장에서는 해고예고수당이 중요한 구제 수단입니다. 해고 사유를 서면으로 알려야 한다는 제27조도 ${h.num(W.minEmployees)}인 미만 사업장에는 적용되지 않습니다.` },
        { q: '해고예고수당을 받으면 부당해고를 다툴 수 없나요?', a: `다툴 수 있습니다. 해고예고수당은 해고가 정당한지와 관계없이 주는 돈이고, 받았다고 해서 해고에 동의한 것이 아닙니다. 해고가 무효로 판단돼도 돌려줄 필요가 없다는 대법원 판결이 있습니다(대법원 2018. 9. 13. 선고 2017다16778 판결). 구제신청은 해고일부터 ${h.num(W.remedyMonths)}개월 안에 해야 합니다.` },
      ];
    },
  },
  en: {
    slug: 'dismissal-notice-pay',
    nav: 'Dismissal notice pay',
    card: `Fired in Korea without ${W.noticeDays} days’ notice? Work out the ${W.noticeDays} days of ordinary wages your employer owes you.`,
    title: `Dismissal notice pay Korea 2026: ${W.noticeDays} days' wages, calculator`,
    description: `Dismissal notice pay in Korea 2026: an employer who fires you without ${W.noticeDays} days' notice owes ${W.noticeDays} days of ordinary wages, about ${formatWon(Math.round(EX / 1000) * 1000, 'en')} on ₩3m a month.`,
    h1: `Dismissal notice pay in Korea 2026: ${W.noticeDays} days of ordinary wages`,
    intro: (h) => `A Korean employer must give ${h.num(W.noticeDays)} days' notice of dismissal or pay at least ${h.num(W.noticeDays)} days of ordinary wages instead. <!--ex-->On ${h.won(3_000_000)} a month for a ${h.num(W.weeklyHoursMax)}-hour week, that is ${h.won(EX)}.<!--/ex-->`,
    resume: (h) => `Dismissal notice pay (haego yego sudang, 해고예고수당) is the sum a Korean employer must pay when it dismisses a worker without giving at least ${h.num(W.noticeDays)} days' notice: no less than ${h.num(W.noticeDays)} days of ordinary wages (tongsang imgeum, 통상임금), under article 26 of the Labor Standards Act. It is worked out as the ordinary hourly wage times the contractual daily hours, times ${h.num(W.noticeDays)}. For a ${h.num(W.weeklyHoursMax)}-hour week, the monthly wage is divided by ${h.num(h.M.heuresMois(W.weeklyHoursMax))} paid hours, which include paid weekly rest, so ${h.won(3_000_000)} a month gives ${h.won(EX)}. Notice that falls even one day short of ${h.num(W.noticeDays)} days triggers the full amount. Three exceptions apply: a worker with less than ${h.num(W.noticeMinMonths)} months of continuous service; a natural disaster or similar event that makes it impossible to carry on the business; and deliberate serious harm to the business listed in a ministry ordinance. The rule covers workplaces of every size, including those with fewer than ${h.num(W.minEmployees)} employees, and applies whether or not the dismissal itself was justified.`,
    body: (h) => {
      const an = anMin(h), min = h.P.labor.minWage[an] * h.M.heuresMois(W.weeklyHoursMax);
      return `
<h2>The rule: ${h.num(W.noticeDays)} days' notice or ${h.num(W.noticeDays)} days' pay</h2>
<p>${h.src('geungi26', 'Article 26 of the Labor Standards Act')} requires an employer to warn a worker at least ${h.num(W.noticeDays)} days before dismissal. Without that warning, it must pay at least ${h.num(W.noticeDays)} days of ordinary wages. The point is to give someone who loses their job suddenly enough to live on while they look for the next one.</p>
<p>The period is counted in calendar days. If you were told 20 days before your last day, the employer did not meet the requirement and owes the full ${h.num(W.noticeDays)} days, not the 10 that were missing. Article 26 has no pro-rata rule.</p>

<h2>Ordinary wages, step by step</h2>
<p>The basis is <strong>ordinary wages</strong>, not average wages (pyeonggyun imgeum, 평균임금). Ordinary wages are what is agreed to be paid regularly and uniformly for contractual working hours: base pay and fixed monthly allowances such as job or position allowances. Overtime, night and holiday premiums, which vary with hours actually worked, are left out. On 19 December 2024 the Supreme Court en banc (2023Da302838) changed the test so that regular bonuses conditioned on being employed on a given date, or on working a minimum number of days, can now count as ordinary wages.</p>
<ol>
<li><strong>Hourly ordinary wage:</strong> monthly ordinary wage ÷ monthly paid hours. For a ${h.num(W.weeklyHoursMax)}-hour week that is ${h.num(h.M.heuresMois(W.weeklyHoursMax))} hours, including paid weekly rest (${h.src('geungiSi6', 'Enforcement Decree art. 6')}).</li>
<li><strong>Daily ordinary wage:</strong> hourly wage × contractual hours per day (at most ${h.num(W.dailyHours)}).</li>
<li><strong>Notice pay:</strong> daily ordinary wage × ${h.num(W.noticeDays)}.</li>
</ol>
${h.table(['Monthly wage', 'Hours a week', 'Hourly', 'Daily', 'Notice pay'], CAS(min).map(([m, hs]) => {
  const r = h.M.preavis(m, hs, 12, 0);
  return [h.won(m), h.num(hs), h.won(r.horaire), h.won(r.journalier), h.won(r.montant)];
}), `Twelve months of service, dismissed on the day. The first row is the ${an} minimum wage (${h.won(h.P.labor.minWage[an])} an hour) as a monthly sum. Same engine as the calculator.`, ['r', 'r', 'r', 'r', 'r'])}
<p>For part-time workers, daily hours are the weekly contractual hours divided by ${h.num(W.workDaysPerWeek)}. A worker contracted for fewer than ${h.num(W.juhyuMinWeeklyHours)} hours a week gets no paid weekly rest, so the monthly hour count is lower.</p>

<h2>When no notice pay is owed</h2>
<ul>
<li><strong>Less than ${h.num(W.noticeMinMonths)} months of service:</strong> whether on probation or permanent. Since ${h.date(h.P.sources.geungi26.published)}, this single test replaced the older list of day labourers, short fixed-term and probationary workers.</li>
<li><strong>Disaster or similar event:</strong> a fire, natural disaster or comparable event that makes it impossible to continue the business. Ordinary financial difficulty is not enough.</li>
<li><strong>Deliberate serious harm by the worker:</strong> only the grounds listed in table 1 of the Enforcement Rule, such as embezzling company funds, leaking trade secrets to a competitor or deliberately wrecking equipment so that production is seriously disrupted. An employer's bare claim of misconduct is not enough.</li>
</ul>

<h2>Notice pay and unfair dismissal are separate questions</h2>
<p>Being paid notice pay does not make a dismissal lawful, and a lawful dismissal without notice still requires the payment. The Supreme Court has held that notice pay need not be returned even if the dismissal is later found void (judgment of 13 September 2018, 2017Da16778). To challenge the dismissal itself, apply to the Labour Relations Commission within ${h.num(W.remedyMonths)} months of the dismissal (${h.src('geungi28', 'article 28')}); see the ${h.a('budang-haego', 'unfair dismissal deadline')} page.</p>
<p>A dismissal takes effect only if its reason and date are given in writing (${h.src('geungi27', 'article 27')}). Notice given only by text message or orally may make the dismissal void. A written notice that states both the reason and the date counts as the written notification. Dismissal is also barred during sick leave for a work injury and the ${h.num(W.noticeDays)} days after, and during maternity leave and the ${h.num(W.noticeDays)} days after (${h.src('geungi23', 'article 23(2)')}).</p>

<h2>Small workplaces are covered too</h2>
<p>Only part of the Labor Standards Act applies to workplaces with fewer than ${h.num(W.minEmployees)} regular employees, but article 26 is in that part (${h.src('geungi11', 'article 11')} and Enforcement Decree table 1). The ban on dismissal without just cause (article 23(1)) and the unfair dismissal remedy (article 28) are not. For someone let go from a small shop or restaurant, notice pay is often the one sum the law guarantees.</p>

<h2>How to claim it</h2>
<ol>
<li>Write down when and how you were told (text message, recording, letter).</li>
<li>Ask the employer for the notice pay. The ministry's view is that it is due at the time of dismissal.</li>
<li>If it is not paid, file a complaint at the regional labour office. Withholding notice pay is an offence under article 110.</li>
<li>If wages or severance are also missing, check the interest on the ${h.a('imgeum-chebul', 'unpaid wages')} page, and apply for a ${h.a('jigeup-myeongnyeong', 'payment order')} if the employer still refuses.</li>
</ol>

<h2>What this calculator does not do</h2>
<p>It works out the statutory minimum under article 26 from the monthly ordinary wage and hours you enter. It does not decide which allowances count as ordinary wages, whether a disaster or misconduct exception applies, or whether the dismissal was fair. If your work rules or collective agreement give longer notice or more pay, those terms prevail. This site is not a law firm and does not advise on individual cases.</p>`;
    },
    faqs: (h) => {
      const r = h.M.preavis(2_500_000, W.weeklyHoursMax, 6, 0);
      return [
        { q: 'How is dismissal notice pay calculated in Korea?', a: `Divide the monthly ordinary wage by monthly paid hours (${h.num(h.M.heuresMois(W.weeklyHoursMax))} for a ${h.num(W.weeklyHoursMax)}-hour week), multiply by daily contractual hours, then by ${h.num(W.noticeDays)}. On ${h.won(2_500_000)} a month the result is ${h.won(r.montant)} under article 26 of the Labor Standards Act. Overtime, night and holiday premiums are not part of ordinary wages.` },
        { q: 'After how many months am I entitled to dismissal notice pay?', a: `After ${h.num(W.noticeMinMonths)} months of continuous service. Below that, no notice or pay is required, whether you are on probation or permanent (article 26, proviso 1). Service is counted from your start date to the date of dismissal. Wages for the days you actually worked are owed either way.` },
        { q: 'I got 20 days of notice. Do I still get dismissal notice pay?', a: `Yes. The law requires ${h.num(W.noticeDays)} days, so any shorter notice counts as no notice, and the full ${h.num(W.noticeDays)} days of ordinary wages are owed, not just the missing days. Wages for the 20 days you actually worked are paid on top.` },
        { q: `Does dismissal notice pay apply at a workplace with under ${h.num(W.minEmployees)} staff?`, a: `Yes. Article 26 applies to workplaces with fewer than ${h.num(W.minEmployees)} regular employees (Enforcement Decree table 1). The unfair dismissal remedy does not, so at a small workplace notice pay is often the main protection you have. The article 27 duty to give reasons in writing does not apply there either.` },
        { q: 'If I accept dismissal notice pay, can I still challenge the dismissal?', a: `Yes. Notice pay is owed whether or not the dismissal is justified, and accepting it is not consent to being dismissed. The Supreme Court has ruled it need not be repaid if the dismissal is later held void. The remedy application must be filed within ${h.num(W.remedyMonths)} months of dismissal.` },
      ];
    },
  },
});
