/**
 * 부당해고 구제신청 : 근로기준법 제23조 (정당한 이유), 제27조 (서면통지), 제28조 (3개월), 제30조 (금전보상),
 * 적용 범위 제11조 (상시 5명 이상). Le salaire perdu est une ESTIMATION (mensuel × mois), jamais un barème.
 */
import { defineGuide } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';

const W = P.labor;
const DATES = ['2026-01-31', '2026-04-10', '2026-08-31', '2026-10-15', '2026-11-30'];
const MOIS = [1, W.remedyMonths, 6, 12];
const SALAIRE = 3_000_000;

export default defineGuide({
  id: 'budang-haego',
  group: 'travail',
  order: 1,
  mini: 'haego',
  related: ['haego-yego-sudang', 'imgeum-chebul', 'minsa-sosong', 'byeonhosa-biyong'],
  sources: ['geungi11', 'geungi23', 'geungi27', 'geungi28', 'geungi30'],
  ko: {
    slug: 'budang-haego',
    nav: '부당해고 구제신청',
    card: '해고일로 노동위원회 구제신청 마감일을 내고, 신청할 수 있는 사업장인지와 받지 못한 임금을 추정합니다.',
    title: `부당해고 구제신청 2026: ${W.remedyMonths}개월 기한, ${W.minEmployees}인 이상 사업장`,
    description: `부당해고 구제신청 2026: 상시 근로자 ${W.minEmployees}명 이상 사업장에서 해고일부터 ${W.remedyMonths}개월 안에 노동위원회에 냅니다. 마감일과 받지 못한 임금 추정액을 계산합니다.`,
    h1: '부당해고 구제신청 2026: 마감일, 신청 자격, 금전보상',
    intro: (h) => `부당해고 구제신청은 해고일부터 ${h.num(W.remedyMonths)}개월 안에 지방노동위원회에 해야 합니다. 상시 근로자 ${h.num(W.minEmployees)}명 이상 사업장에서만 할 수 있습니다.`,
    resume: (h) => `부당해고 구제신청은 사용자가 정당한 이유 없이 해고, 휴직, 정직, 전직, 감봉 같은 불이익을 주었을 때 근로자가 노동위원회에 원직 복직이나 금전보상을 요구하는 절차입니다(근로기준법 제23조 제1항, 제28조). 신청은 해고가 있었던 날부터 ${h.num(W.remedyMonths)}개월 안에 사업장 소재지를 관할하는 지방노동위원회에 해야 하며, 이 기간이 지나면 이유가 정당했는지와 상관없이 신청할 수 없습니다. 예를 들어 ${h.date('2026-10-15')}에 해고되었다면 마감일은 ${h.date(h.M.limiteRecours('2026-10-15'))}입니다. 이 절차는 상시 근로자 ${h.num(W.minEmployees)}명 이상 사업장에만 적용되고, 그보다 작은 사업장에는 제23조 제1항과 제28조가 적용되지 않습니다(제11조, 시행령 제7조). 사용자는 해고 사유와 시기를 서면으로 알려야 하며 그렇지 않은 해고는 효력이 없습니다(제27조). 근로자가 복직을 원하지 않으면 노동위원회는 해고기간 동안 받았을 임금 상당액 이상을 지급하라고 명할 수 있습니다(제30조 제3항). 신청에는 비용이 들지 않습니다.`,
    body: (h) => `
<h2>무엇이 부당해고인가</h2>
<p>${h.src('geungi23', '근로기준법 제23조 제1항')}은 사용자가 정당한 이유 없이 근로자를 해고, 휴직, 정직, 전직, 감봉하거나 그 밖의 징벌을 하지 못하도록 합니다. 정당한 이유는 사용자가 증명해야 합니다. 법원과 노동위원회는 해고 사유가 사회통념상 고용 관계를 계속할 수 없을 정도인지, 취업규칙의 징계 절차를 지켰는지, 비슷한 잘못을 한 다른 직원과 비교해 지나치게 무거운지를 봅니다. 경영 악화를 이유로 한 정리해고는 긴박한 경영상 필요, 해고 회피 노력, 공정한 대상자 선정, 근로자대표와의 협의라는 별도 요건을 갖춰야 합니다(제24조).</p>
<p>절차도 중요합니다. 사용자는 해고 사유와 해고 시기를 서면으로 알려야 하고, 서면 통지 없이 말이나 문자로만 한 해고는 효력이 없습니다(${h.src('geungi27', '제27조')}). 이 규정만으로 구제신청이 받아들여지는 경우도 적지 않습니다.</p>

<h2>신청할 수 있는 사업장: 상시 ${h.num(W.minEmployees)}명 이상</h2>
<p>근로기준법은 상시 근로자 ${h.num(W.minEmployees)}명 이상 사업장에 전부 적용되고, 그보다 작은 사업장에는 시행령 별표1에 적힌 조문만 적용됩니다(${h.src('geungi11', '제11조')}, 시행령 제7조). 별표1에는 제23조 제1항, 제27조, 제28조, 제30조가 빠져 있습니다. 그래서 직원이 ${h.num(W.minEmployees - 1)}명 이하인 곳에서 해고되면 노동위원회에 부당해고 구제신청을 할 수 없습니다.</p>
<p>상시 근로자 수는 해고일 직전 기간에 일한 사람을 평균해서 셉니다(시행령 제7조의2). 아르바이트와 단시간 근로자, 일용직도 포함되고, 사업주의 동거 친족만 일하는 곳은 제외됩니다. 작은 사업장이라도 해고예고(제26조)와 업무상 재해 요양 기간이나 출산휴가 기간 중의 해고 금지(제23조 제2항)는 적용됩니다. 예고 없이 해고되었다면 ${h.a('haego-yego-sudang', '해고예고수당 계산')}을 확인하십시오.</p>

<h2>마감일: 해고일부터 ${h.num(W.remedyMonths)}개월</h2>
<p>구제신청은 부당해고가 있었던 날부터 ${h.num(W.remedyMonths)}개월 안에 해야 합니다(${h.src('geungi28', '제28조 제2항')}). 이 기간은 늘릴 수 없는 제척기간이어서, 하루라도 늦으면 노동위원회가 내용을 보지 않고 각하합니다. 해고일 다음 날부터 세므로 마감일은 ${h.num(W.remedyMonths)}개월 뒤 해고일과 같은 날짜가 되고, 그 달에 같은 날짜가 없으면 그 달 말일입니다.</p>
${h.table(['해고일', '구제신청 마감일'], DATES.map((d) => [h.date(d), h.date(h.M.limiteRecours(d))]), `근로기준법 제28조 제2항. 계산기와 같은 엔진으로 계산했습니다.`, ['l', 'r'])}
<p>해고 통지서에 적힌 날짜와 실제 마지막 근무일이 다르면 해고의 효력이 생긴 날을 기준으로 다툼이 생길 수 있으니, 이른 날짜를 기준으로 준비하는 편이 안전합니다. 마감일이 휴일이어도 미리 접수하십시오.</p>

<h2>부당해고 구제신청 방법과 진행</h2>
<p>사업장 소재지를 관할하는 지방노동위원회에 구제신청서를 냅니다. 우편, 방문, 노동위원회 누리집으로 낼 수 있고 비용은 들지 않습니다. 신청서에는 해고 경위와 부당한 이유를 적고, 해고 통지서, 근로계약서, 급여명세서처럼 가진 자료를 붙입니다. 노동위원회는 양쪽 주장을 조사한 뒤 심문회의를 열어 판정합니다. 임금이 낮은 근로자는 공인노무사나 변호사를 무료로 지원받는 권리구제 대리인 제도를 신청할 수 있습니다.</p>
<p>부당해고로 판정되면 사용자에게 구제명령이 내려집니다(${h.src('geungi30', '제30조')}). 판정에 불복하는 쪽은 정해진 짧은 기간 안에 중앙노동위원회에 재심을 신청하고, 그 판정에도 불복하면 행정소송을 낼 수 있습니다(제31조). 사용자가 구제명령을 이행하지 않으면 이행강제금이 부과됩니다(제33조).</p>

<h2>복직 대신 돈: 금전보상</h2>
<p>근로자가 원직 복직을 원하지 않으면, 노동위원회는 복직 명령 대신 해고기간 동안 근로했다면 받을 수 있었던 임금 상당액 이상의 금품을 지급하라고 명할 수 있습니다(제30조 제3항). 정년이 되거나 계약기간이 끝나 복직할 수 없게 된 경우에도 판정을 받을 수 있습니다(제30조 제4항). 아래 표는 이 최저선을 가늠하기 위한 추정치로, 세전 월급에 해고 뒤 지난 개월 수를 곱했을 뿐입니다. 실제 금액은 노동위원회가 사건마다 정하며, 위로금이 더해지기도 합니다.</p>
${h.table(['해고 뒤 지난 기간', `월급 ${h.man(SALAIRE)}일 때 임금 상당액 (추정)`], MOIS.map((m) => [`${h.num(m)}개월`, h.won(SALAIRE * m)]), '추정치이며 법정 금액이 아닙니다. 다른 곳에서 번 소득이 있으면 판정에서 일부 공제될 수 있습니다.', ['l', 'r'])}
<p>해고 기간의 임금과 별개로 이미 일한 기간의 임금이나 퇴직금을 받지 못했다면 지연이자가 붙습니다. ${h.a('imgeum-chebul', '임금체불 지연이자 계산')}에서 확인할 수 있습니다.</p>

<h2>사직서를 썼다면, 그리고 소송이라는 다른 길</h2>
<p>회사가 그만두라고 권해 사직서를 냈다면 형식상 합의 퇴직이어서 해고로 다투기 어렵습니다. 사직을 강요당했다는 사실을 증명해야 하므로, 서명하기 전에 녹음이나 메시지 같은 기록을 남겨 두는 것이 좋습니다. 노동위원회 절차와 별도로 법원에 해고무효확인 소송을 낼 수도 있는데, 비용과 기간은 ${h.a('minsa-sosong', '민사소송 비용 계산')}과 ${h.a('byeonhosa-biyong', '변호사 비용 계산')}을 참고하십시오.</p>

<h2>이 계산기가 하지 않는 것</h2>
<p>계산기는 해고일과 직원 수, 월급으로 마감일, 적용 여부, 받지 못한 임금의 추정치만 냅니다. 해고 사유가 정당한지, 노동위원회가 어떤 판정을 내릴지는 판단하지 않고, 상시 근로자 수의 정확한 산정이나 계약직 갱신 기대권 문제도 다루지 않습니다. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 자문을 하지 않습니다.</p>`,
    faqs: (h) => [
      { q: '부당해고 구제신청 기간은 해고일부터 언제까지인가요?', a: `근로기준법 제28조 제2항에 따라 해고가 있었던 날부터 ${h.num(W.remedyMonths)}개월 안입니다. 예를 들어 ${h.date('2026-10-15')} 해고라면 ${h.date(h.M.limiteRecours('2026-10-15'))}까지입니다. 늘릴 수 없는 제척기간이라 하루만 늦어도 각하되므로 미리 접수하십시오. 해고 통지서의 날짜와 마지막 근무일이 다르면 이른 날을 기준으로 잡는 것이 안전합니다.` },
      { q: `직원 ${W.minEmployees - 1}명인 회사에서 해고되면 부당해고 구제신청을 못 하나요?`, a: `상시 근로자 ${h.num(W.minEmployees)}명 미만 사업장에는 근로기준법 제23조 제1항과 제28조가 적용되지 않아 노동위원회 구제신청을 할 수 없습니다(제11조, 시행령 별표1). 다만 해고예고와 해고수당(제26조), 요양·출산휴가 중 해고 금지(제23조 제2항)는 적용됩니다. 직원 수는 해고일 직전 기간의 평균 인원으로 세며 아르바이트도 포함됩니다.` },
      { q: '부당해고로 인정되면 얼마를 받나요?', a: `복직을 원하지 않으면 노동위원회는 해고기간 동안 받았을 임금 상당액 이상을 지급하라고 명할 수 있습니다(제30조 제3항). 월급에 해고 뒤 지난 개월 수를 곱한 금액이 최저선의 대략적인 추정이고, 실제 금액은 노동위원회가 사건마다 정합니다. 해고기간 중 다른 곳에서 번 소득이 있으면 일부 공제될 수 있어 추정치보다 적을 수도 있습니다.` },
      { q: '문자로 해고 통보를 받았는데 부당해고인가요?', a: `근로기준법 제27조는 해고 사유와 시기를 서면으로 알리도록 하고, 이를 지키지 않은 해고는 효력이 없다고 정합니다. 사유와 시기가 빠진 문자나 말로만 한 해고는 무효가 될 가능성이 큽니다. 상시 근로자 ${h.num(W.minEmployees)}명 이상 사업장에 적용되는 규정입니다. 받은 문자와 통화 기록은 지우지 말고 구제신청서에 증거로 붙이십시오.` },
      { q: '부당해고 구제신청 비용은 얼마인가요?', a: `노동위원회 구제신청에는 인지대 같은 비용이 들지 않습니다. 대리인 없이 혼자 신청할 수 있고, 임금이 낮은 근로자는 공인노무사나 변호사를 무료로 지원하는 권리구제 대리인 제도를 이용할 수 있습니다. 법원에 해고무효확인 소송을 따로 내면 인지대와 송달료, 변호사 비용이 들고 기간도 더 깁니다. 그래서 대부분 노동위원회 절차를 먼저 이용합니다.` },
    ],
  },
  en: {
    slug: 'unfair-dismissal',
    nav: 'Unfair dismissal',
    card: 'Get the deadline to file an unfair dismissal claim, check whether your workplace qualifies and estimate lost wages.',
    title: `Unfair dismissal Korea 2026: ${W.remedyMonths} months to file, calculator`,
    description: `Unfair dismissal Korea 2026: at workplaces of ${W.minEmployees} or more staff, file with the Labor Relations Commission within ${W.remedyMonths} months. Get your deadline and a wage estimate.`,
    h1: 'Unfair dismissal in Korea 2026: filing deadline, who can file, compensation',
    intro: (h) => `An unfair dismissal claim must reach the regional Labor Relations Commission within ${h.num(W.remedyMonths)} months of the dismissal. Only workplaces with ${h.num(W.minEmployees)} or more regular employees are covered.`,
    resume: (h) => `An unfair dismissal claim (budang haego guje sincheong, 부당해고 구제신청) asks the Labor Relations Commission (nodong wiwonhoe, 노동위원회) to order reinstatement or compensation when an employer dismisses, suspends, transfers or cuts the pay of a worker without justifiable cause (Labor Standards Act arts. 23(1) and 28). The claim must be filed within ${h.num(W.remedyMonths)} months of the dismissal with the regional commission for the workplace; after that, it is rejected without a look at the merits. A worker dismissed on ${h.date('2026-10-15')} has until ${h.date(h.M.limiteRecours('2026-10-15'))}. The procedure only exists at workplaces with ${h.num(W.minEmployees)} or more regular employees: below that, articles 23(1) and 28 do not apply (art. 11 and Enforcement Decree art. 7). The employer must give the reason and date of dismissal in writing, or the dismissal is void (art. 27). If the worker does not want the job back, the commission can order payment of at least the wages the worker would have earned during the dismissal period (art. 30(3)). Filing costs nothing, and foreign workers are covered on the same terms.`,
    body: (h) => `
<h2>What makes a dismissal unfair</h2>
<p>${h.src('geungi23', 'Article 23(1) of the Labor Standards Act')} bars an employer from dismissing, suspending, transferring, cutting the pay of, or otherwise disciplining a worker without justifiable cause. The employer has to prove the cause. Commissions and courts ask whether the misconduct made the employment relationship impossible to continue, whether the disciplinary procedure in the work rules was followed, and whether the sanction is out of line with how others were treated. Dismissals for business reasons have their own conditions: an urgent managerial need, efforts to avoid dismissals, fair selection and consultation with worker representatives (art. 24).</p>
<p>Form matters too. The employer must state the reason and the date of the dismissal in writing; a dismissal given only orally or by a text message without them has no effect (${h.src('geungi27', 'art. 27')}). Many claims succeed on this point alone.</p>

<h2>Which workplaces are covered</h2>
<p>The Labor Standards Act applies in full to workplaces with ${h.num(W.minEmployees)} or more regular employees. Smaller ones are bound only by the articles listed in Table 1 of the Enforcement Decree (${h.src('geungi11', 'art. 11')}; Decree art. 7), and that list leaves out articles 23(1), 27, 28 and 30. A worker dismissed by a business of ${h.num(W.minEmployees - 1)} or fewer therefore cannot file with the commission.</p>
<p>The headcount is an average over the period just before the dismissal (Decree art. 7-2), and it includes part-timers and day workers. Even small workplaces must give notice or pay in lieu (art. 26) and may not dismiss during medical leave for a work injury or maternity leave (art. 23(2)). If you got no notice, see ${h.a('haego-yego-sudang', 'dismissal notice pay')}.</p>

<h2>The ${h.num(W.remedyMonths)}-month deadline</h2>
<p>The claim must be filed within ${h.num(W.remedyMonths)} months of the dismissal (${h.src('geungi28', 'art. 28(2)')}). This is a fixed limit that cannot be extended. Counting starts the day after the dismissal, so the last day is the same date ${h.num(W.remedyMonths)} months later, or the last day of that month if the date does not exist.</p>
${h.table(['Dismissed on', 'Last day to file'], DATES.map((d) => [h.date(d), h.date(h.M.limiteRecours(d))]), 'Labor Standards Act art. 28(2), computed by the calculator\'s engine.', ['l', 'r'])}
<p>If the date on the notice differs from your last working day, work from the earlier one. Do not rely on a holiday pushing the deadline back.</p>

<h2>How to file and what happens next</h2>
<p>File with the regional Labor Relations Commission that covers the workplace, by post, in person or on the commission's website. There is no fee. Describe what happened and why the dismissal was unfair, and attach what you have: the dismissal notice, the employment contract, pay slips, messages. The commission investigates and then holds a hearing before deciding. Low-paid workers can ask for a free certified labour attorney (gongin nomusa, 공인노무사) or lawyer through the commission's legal-aid scheme. Ask the commission whether an interpreter can be arranged.</p>
<p>If the dismissal is found unfair, the commission issues a remedy order to the employer (${h.src('geungi30', 'art. 30')}). Either side can ask the National Labor Relations Commission to review the decision within a short fixed period, then go to the administrative court (art. 31). An employer who ignores a final order pays recurring charges (art. 33).</p>

<h2>Money instead of your job back</h2>
<p>If you do not want reinstatement, the commission can order the employer to pay at least the wages you would have earned during the dismissal period (art. 30(3)). It can also rule when reinstatement has become impossible, for example because the contract term or retirement age has passed (art. 30(4)). The table below is only an estimate of that floor: gross monthly pay multiplied by the months since dismissal. The commission sets the real figure case by case.</p>
${h.table(['Months since dismissal', `Wages at ${h.won(SALAIRE)} a month (estimate)`], MOIS.map((m) => [h.num(m), h.won(SALAIRE * m)]), 'An estimate, not a statutory amount. Income earned elsewhere in the meantime can be partly deducted.', ['l', 'r'])}
<p>Wages or severance already owed for time worked carry late-payment interest; see ${h.a('imgeum-chebul', 'unpaid wages and interest')}.</p>

<h2>Resignation letters and the court route</h2>
<p>If you signed a resignation letter after being pushed to leave, the departure looks voluntary and is hard to challenge; you would need to prove the pressure, so keep recordings and messages before signing anything. Separately from the commission, you can sue in court to have the dismissal declared void. For costs, see ${h.a('minsa-sosong', 'civil lawsuit costs')} and ${h.a('byeonhosa-biyong', 'lawyer fees')}.</p>

<h2>What this calculator does not do</h2>
<p>It gives the deadline, whether the commission route is open and a rough wage estimate. It does not judge whether the dismissal was justified, predict the outcome, count regular employees precisely or deal with fixed-term renewal disputes. We are not a law firm and give no advice on individual cases.</p>`,
    faqs: (h) => [
      { q: 'What is the deadline for an unfair dismissal claim in Korea?', a: `${h.num(W.remedyMonths)} months from the dismissal (Labor Standards Act art. 28(2)). A worker dismissed on ${h.date('2026-10-15')} must file by ${h.date(h.M.limiteRecours('2026-10-15'))}. The limit cannot be extended, and a late claim is dismissed without examining the facts, so file early.` },
      { q: `Can I file an unfair dismissal claim at a company with ${W.minEmployees - 1} employees?`, a: `No. Below ${h.num(W.minEmployees)} regular employees, articles 23(1) and 28 of the Labor Standards Act do not apply, so the Labor Relations Commission cannot hear the claim. Notice or pay in lieu (art. 26) and the ban on dismissal during injury or maternity leave (art. 23(2)) still apply.` },
      { q: 'How much compensation can I get for unfair dismissal in Korea?', a: `If you do not want your job back, the commission can order at least the wages you would have earned during the dismissal period (art. 30(3)). Monthly pay times months since dismissal gives a rough estimate of that floor; the commission sets the real amount.` },
      { q: 'Is a dismissal by text message valid in Korea?', a: `Article 27 requires the reason and the date of dismissal in writing, and a dismissal without that notice has no effect. A text or verbal notice that leaves out either is very likely void. The rule applies at workplaces with ${h.num(W.minEmployees)} or more regular employees.` },
      { q: 'Do foreign workers in Korea have the same dismissal protection?', a: `Yes. The Labor Standards Act protects foreign workers like Korean ones, whatever the visa, and the same ${h.num(W.remedyMonths)}-month deadline applies. Filing is free, and you can ask the commission about interpretation. A dismissal may also affect your visa or workplace change, so check with the immigration or employment office.` },
    ],
  },
});
