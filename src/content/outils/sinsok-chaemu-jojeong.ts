/**
 * 신속채무조정 (신용회복위원회) : 연체 초기 또는 연체 우려 단계의 금리 인하, 원리금균등 분할상환.
 * Chiffres CCRS = P.debt.programs.fast (page officielle archivée début 2026). L'annuité vient de minis/sinsok
 * (le moteur n'en a pas encore).
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatPercent } from '../../lib/format';
import { annuite, nouveau } from '../../lib/minis/sinsok';

const D = P.debt;
const F = D.programs.fast;
const DETTE = 20_000_000;
const TAUX = [0.06, 0.1, 0.14, 0.18, 0.2];
const p0 = (h: Helpers, x: number) => h.pct(x, 0);
const p2 = (h: Helpers, x: number) => h.pct(x, 2);
const mois = F.years * 12;
/** Ligne d'exemple : taux actuel → fourchette de nouveau taux et de mensualité. */
const cas = (t: number) => {
  const bas = nouveau(t, F.rateCutMax), haut = nouveau(t, F.rateCutMin);
  return { bas, haut, mBas: annuite(DETTE, bas, mois), mHaut: annuite(DETTE, haut, mois), mAvant: annuite(DETTE, t, mois) };
};

export default defineGuide({
  id: 'sinsok-chaemu-jojeong',
  group: 'dette',
  order: 6,
  mini: 'sinsok',
  related: ['sinyong-hoebok', 'wokeuaut', 'saechulbal-gigeum', 'chaemu-jojeong'],
  sources: ['ccrsFast', 'ccrsPre', 'ccrsFee', 'fscVulnerable'],
  ko: {
    slug: 'sinsok-chaemu-jojeong',
    nav: '신속채무조정',
    card: '연체 초기에 금리를 낮췄을 때 새 금리와 월 상환액을 계산합니다.',
    title: `신속채무조정 2026: 금리 최대 ${formatPercent(F.rateCutMax, 0, 'ko')} 인하, 상환액 계산`,
    description: `신속채무조정 2026: 연체 ${F.maxDays}일 이하이거나 연체가 우려되면 약정금리를 ${formatPercent(F.rateCutMin, 0, 'ko')}~${formatPercent(F.rateCutMax, 0, 'ko')} 낮추고 최장 ${F.years}년에 나눠 갚습니다. 새 금리와 월 상환액을 계산합니다.`,
    h1: '신속채무조정 2026: 새 금리와 월 상환액 계산',
    intro: (h) => `빚을 ${h.num(F.maxDays)}일 이하로 연체했거나 곧 연체할 것 같다면, 신용회복위원회의 신속채무조정으로 금리를 ${p0(h, F.rateCutMin)}~${p0(h, F.rateCutMax)} 낮추고 최장 ${h.num(F.years)}년에 나눠 갚을 수 있습니다. 원금과 지금 금리를 넣으면 조정 뒤 월 상환액이 나옵니다.`,
    resume: (h) => {
      const c = cas(0.14);
      return `신속채무조정은 신용회복위원회(신복위)가 연체 초기의 채무자를 위해 운영하는 채무조정 제도로, 흔히 연체 전 채무조정이라고도 부릅니다. 금융회사 빚의 연체가 ${h.num(F.maxDays)}일 이하이거나, 아직 연체하지 않았더라도 실직, 폐업, 낮은 신용평점처럼 연체가 우려되는 사정이 있으면 신청할 수 있습니다. 신용회복위원회 안내 기준으로 약정이자율을 ${p0(h, F.rateCutMin)}~${p0(h, F.rateCutMax)} 낮추되 조정 금리는 최고 연 ${p0(h, F.rateMax)}, 최저 연 ${p2(h, F.rateFloor)}이고, 연체이자는 전액 감면됩니다. 남은 빚은 원리금균등 방식으로 최장 ${h.num(F.years)}년에 나눠 갚습니다. 원금은 줄지 않습니다. 총채무 ${h.man(D.ccrsDebtMax)} 이하가 대상이고 신청 비용은 ${h.won(D.ccrsFee)}입니다. 예를 들어 연 ${p0(h, 0.14)} 신용대출 ${h.man(DETTE)}은 금리가 ${p2(h, c.bas)}~${p2(h, c.haut)}로 내려가고, ${h.num(F.years)}년 분할 시 월 상환액이 ${h.won(c.mAvant)}에서 ${h.won(c.mBas)}~${h.won(c.mHaut)}으로 줄어듭니다. 인하 폭은 심사로 정해지는 범위이며 보장되지 않습니다.`;
    },
    body: (h) => `
<h2>신속채무조정은 언제 쓰는 제도인가</h2>
<p>연체가 길어질수록 연체이자가 붙고 신용정보에 연체 기록이 쌓이며, 결국 추심과 압류로 이어집니다. 신속채무조정은 그 전에 금리를 낮추고 상환 기간을 늘려 매달 갚을 금액을 줄여 주는 제도입니다. 연체가 ${h.num(F.maxDays)}일을 넘으면 사전채무조정, ${h.num(D.programs.workout.fromDays)}일 이상이면 ${h.a('wokeuaut', '개인워크아웃')} 대상이 되므로, 연체 초기에 신청할수록 선택지가 넓습니다.</p>
<p>신청할 수 있는 경우는 두 가지입니다.</p>
<ul>
<li><strong>연체 초기:</strong> 금융회사 빚을 ${h.num(F.maxDays)}일 이하로 연체하고 있는 경우</li>
<li><strong>연체 우려:</strong> 아직 연체는 없지만 최근 실직하거나 폐업했거나, 신용평점이 하위권이거나, 소득이 낮은 청년처럼 곧 갚기 어려워질 사정이 있는 경우</li>
</ul>
<p>공통 요건으로 총채무가 ${h.man(D.ccrsDebtMax)}(무담보 ${h.man(D.ccrsUnsecuredMax)}, 담보 ${h.man(D.ccrsSecuredMax)}) 이하여야 하고, 신청 직전에 새로 받은 대출이 전체 원금의 ${p0(h, D.ccrsNewDebtShare)} 이상이면 안 됩니다.</p>

<h2>새 금리는 이렇게 정해집니다</h2>
<p>${h.src('ccrsFast', '신용회복위원회 신속채무조정 안내')}에 따른 규칙은 다음과 같습니다.</p>
<ol>
<li>지금 약정금리에서 ${p0(h, F.rateCutMin)}~${p0(h, F.rateCutMax)}를 낮춥니다. 예를 들어 연 ${p0(h, 0.18)}라면 낮추는 폭은 연 ${p2(h, 0.18 * F.rateCutMin)}~${p2(h, 0.18 * F.rateCutMax)}입니다.</li>
<li>낮춘 금리가 연 ${p0(h, F.rateMax)}를 넘으면 ${p0(h, F.rateMax)}로 맞춥니다.</li>
<li>낮춘 금리가 연 ${p2(h, F.rateFloor)}보다 낮아지면 ${p2(h, F.rateFloor)}에서 멈춥니다. 지금 금리가 이미 그보다 낮다면 금리는 그대로입니다.</li>
<li>연체이자는 전액 감면되고, 원금은 줄지 않습니다.</li>
<li>조정된 빚은 매달 원금과 이자를 합한 같은 금액으로 최장 ${h.num(F.years)}년(${h.num(mois)}개월) 동안 갚습니다.</li>
</ol>
<p>카드 빚은 조정 금리 상한이 더 낮게 정해져 있고, 형편이 어려우면 상환을 일정 기간 유예받을 수도 있습니다. 이 숫자들은 2026년 초 보관된 신복위 공식 화면을 기준으로 정리한 것이므로, 신청 전에 ccrs.or.kr이나 1600-5500에서 현재 조건을 확인하십시오.</p>

<h2>금리별 월 상환액 예시</h2>
<p>원금 ${h.man(DETTE)}을 ${h.num(F.years)}년(${h.num(mois)}개월)에 원리금균등으로 갚는다고 보고, 지금 금리 그대로일 때와 신속채무조정 뒤를 비교했습니다. 왼쪽 값은 최대 인하, 오른쪽 값은 최소 인하를 받은 경우입니다.</p>
${h.table(['지금 금리', '조정 뒤 금리', '지금 금리로 갚을 때', '조정 뒤 월 상환액'], TAUX.map((t) => {
  const c = cas(t);
  return [p0(h, t), `${p2(h, c.bas)} ~ ${p2(h, c.haut)}`, h.won(c.mAvant), `${h.won(c.mBas)} ~ ${h.won(c.mHaut)}`];
}), `원금 ${h.man(DETTE)}, ${h.num(mois)}개월 원리금균등 상환 기준`, ['l', 'r', 'r', 'r'])}
<p>표에서 보듯 금리가 높을수록 줄어드는 폭이 큽니다. 반대로 금리가 이미 낮은 담보대출이라면 금리 인하 효과는 작고, 기간을 늘리는 효과가 더 큽니다.</p>

<h2>사전채무조정, 개인워크아웃과의 차이</h2>
${h.table(['제도', '연체 기간', '금리·이자', '원금', '최장 기간'], [
  ['신속채무조정', `${h.num(F.maxDays)}일 이하 또는 연체 우려`, `${p0(h, F.rateCutMin)}~${p0(h, F.rateCutMax)} 인하`, '감면 없음', `${h.num(F.years)}년`],
  ['사전채무조정', `${h.num(F.maxDays + 1)}~${h.num(D.programs.pre.maxDays)}일`, `최대 ${p0(h, D.programs.pre.rateCutMax)} 인하`, '원칙적으로 없음', `${h.num(D.programs.pre.years)}년`],
  ['개인워크아웃', `${h.num(D.programs.workout.fromDays)}일 이상`, '이자 전액 감면', `최대 ${p0(h, D.programs.workout.principalCutUnwritten)} (상각 ${p0(h, D.programs.workout.principalCutWrittenMax)})`, `${h.num(D.programs.workout.years)}년`],
], '신용회복위원회 안내 기준. 감면 폭은 모두 최대치입니다.', ['l', 'l', 'l', 'l', 'r'])}
<p>사전채무조정의 조건은 ${h.src('ccrsPre', '금융위원회 사전채무조정 발표')}를 따릅니다. 기초생활수급자, 중증장애인, 고령자 같은 취약채무자는 연체 초기에도 원금 일부를 감면하는 특례가 발표된 적이 있지만(${h.src('fscVulnerable', '금융위원회 취약채무자 특례')}), 현재 적용 여부는 신복위 상담에서 확인해야 합니다. 어느 제도가 맞는지는 ${h.a('sinyong-hoebok', '신용회복위원회 채무조정 선택')} 페이지에서 연체 일수로 골라 볼 수 있습니다. 자영업자라면 ${h.a('saechulbal-gigeum', '새출발기금')}도 함께 비교해 보십시오.</p>

<h2>신청 방법과 주의할 점</h2>
<ol>
<li>신복위 사이버상담부(온라인)나 전국 상담센터에서 신청합니다. 신청 비용은 ${h.won(D.ccrsFee)}이고 미취업 청년과 대학생은 면제됩니다(${h.src('ccrsFee', '신청 비용 안내')}).</li>
<li>신분증과 소득 자료를 내면 신복위가 금융회사별 채무를 조회해 조정안을 만듭니다.</li>
<li>채권자들이 동의하면 조정이 확정되고, 새 금리와 기간으로 갚기 시작합니다.</li>
</ol>
<p>채무조정을 받았다는 정보는 신용정보에 등록되어 한동안 새 대출이나 카드 발급이 어려울 수 있습니다. 그래도 연체가 길어져 연체 기록과 추심이 쌓이는 것보다는 피해가 작은 경우가 많습니다. 조정된 금액을 여러 번 갚지 못하면 조정이 실효되어 원래 금리와 연체이자가 되살아날 수 있습니다. 소득으로 도저히 감당할 수 없는 규모라면 법원의 ${h.a('chaemu-jojeong', '개인회생')}을 함께 검토하십시오.</p>

<h2>계산기가 하지 않는 것</h2>
<p>계산기는 원금, 지금 금리, 기간으로 조정 뒤 금리 범위와 원리금균등 월 상환액을 계산합니다. 카드 빚의 별도 상한, 상환 유예, 취약계층 특례, 채권자마다 다른 금리를 따로 조정하는 경우는 반영하지 않습니다. 실제 인하 폭은 신복위 심사로 정해집니다. 이 사이트는 법률사무소나 상담기관이 아니며 개별 사건에 대한 조언을 하지 않습니다.</p>`,
    faqs: (h) => [
      { q: '신속채무조정 하면 금리가 얼마나 내려가나요?', a: `신용회복위원회 안내 기준으로 지금 약정금리의 ${p0(h, F.rateCutMin)}~${p0(h, F.rateCutMax)}를 낮춥니다. 조정 금리는 최고 연 ${p0(h, F.rateMax)}, 최저 연 ${p2(h, F.rateFloor)}이고 연체이자는 전액 감면됩니다. 실제 인하 폭은 소득과 채무 상황을 심사해 정하므로 최대치가 보장되지는 않습니다. 지금 금리가 이미 최저 금리보다 낮다면 금리는 그대로 유지됩니다.` },
      { q: '신속채무조정은 연체하기 전에도 신청할 수 있나요?', a: `가능합니다. 연체가 ${h.num(F.maxDays)}일 이하인 사람뿐 아니라, 아직 연체하지 않았어도 최근 실직이나 폐업, 낮은 신용평점처럼 연체가 우려되는 사정이 있으면 대상입니다. 총채무는 ${h.man(D.ccrsDebtMax)} 이하여야 하고, 자세한 요건은 1600-5500에서 상담받을 수 있습니다. 연체가 길어지기 전에 신청할수록 받을 수 있는 제도의 폭이 넓습니다.` },
      { q: '신속채무조정으로 원금도 줄어드나요?', a: `일반적으로 원금은 줄지 않습니다. 금리 인하, 연체이자 감면, 최장 ${h.num(F.years)}년 분할상환으로 매달 부담을 줄이는 제도입니다. 원금 감면이 필요하다면 연체 ${h.num(D.programs.workout.fromDays)}일 이상부터 신청하는 개인워크아웃이나 법원의 개인회생을 비교해 보십시오. 어느 쪽이든 실제 감면율은 소득과 재산을 따져 심사로 정해집니다.` },
      { q: '신속채무조정 기간은 최대 몇 년인가요?', a: `원리금균등 방식으로 최장 ${h.num(F.years)}년, 즉 ${h.num(mois)}개월까지 나눠 갚을 수 있습니다. 기간을 길게 잡을수록 월 상환액은 줄지만 전체 이자는 늘어납니다. 실직이나 질병으로 당장 갚기 어려우면 상환 유예도 신청할 수 있습니다. 실제 기간은 소득과 채무 규모를 보고 신용회복위원회가 조정안에 정합니다.` },
      { q: '신속채무조정을 받으면 신용점수가 떨어지나요?', a: `채무조정 정보가 신용정보에 등록되므로 한동안 새 대출이나 카드 발급이 어려울 수 있습니다. 다만 연체가 ${h.num(D.programs.workout.fromDays)}일을 넘겨 장기 연체 기록과 추심이 쌓이는 것보다는 불이익이 작은 경우가 많고, 조정된 금액을 성실하게 갚아 나가면 시간이 지나면서 신용을 다시 회복할 수 있습니다. 상담은 1600-5500에서 받습니다.` },
    ],
  },
  en: {
    slug: 'fast-track-debt-adjustment',
    nav: 'Fast-track adjustment',
    card: 'See the lower rate and monthly payment when you adjust debt early.',
    title: `Fast-track debt adjustment Korea 2026: rate cut up to ${formatPercent(F.rateCutMax, 0, 'en')}`,
    description: `Fast-track debt adjustment Korea 2026: up to ${F.maxDays} days late or at risk, your rate drops ${formatPercent(F.rateCutMin, 0, 'en')} to ${formatPercent(F.rateCutMax, 0, 'en')} and you repay over up to ${F.years} years. Work out your new payment.`,
    h1: 'Fast-track debt adjustment Korea 2026: new rate and payment',
    intro: (h) => `Fast-track debt adjustment in Korea is for anyone no more than ${h.num(F.maxDays)} days behind, or about to fall behind: the Credit Counseling and Recovery Service can cut your rate by ${p0(h, F.rateCutMin)} to ${p0(h, F.rateCutMax)} and spread repayment over up to ${h.num(F.years)} years. Enter your principal and rate to see the new payment.`,
    resume: (h) => {
      const c = cas(0.14);
      return `Fast-track debt adjustment (sinsok chaemu jojeong, 신속채무조정) is the scheme of the Credit Counseling and Recovery Service (Sinyong Hoebok Wiwonhoe, 신용회복위원회, CCRS) for borrowers at the very start of trouble. You can apply if you are no more than ${h.num(F.maxDays)} days late on a debt to a financial institution, or not late yet but at risk, for example after losing your job, closing a business or with a very low credit score. Under the CCRS terms published in early 2026, your contract rate is cut by ${p0(h, F.rateCutMin)} to ${p0(h, F.rateCutMax)}, the new rate is capped at ${p0(h, F.rateMax)} a year and never goes below ${p2(h, F.rateFloor)}, and late interest is waived. The rest is repaid in equal monthly instalments of principal and interest over up to ${h.num(F.years)} years. The principal itself is not reduced. Total debt must be ${h.won(D.ccrsDebtMax)} or less and the fee is ${h.won(D.ccrsFee)}. A ${h.won(DETTE)} loan at ${p0(h, 0.14)} would move to between ${p2(h, c.bas)} and ${p2(h, c.haut)}, and over ${h.num(F.years)} years the payment would fall from ${h.won(c.mAvant)} to between ${h.won(c.mBas)} and ${h.won(c.mHaut)}. The cut is decided case by case and is not guaranteed.`;
    },
    body: (h) => `
<h2>When fast-track adjustment helps</h2>
<p>The longer you stay in arrears, the more late interest you pay, the longer the default stays on your credit record, and the closer you get to collection and seizure. Fast-track adjustment steps in before that: it lowers the rate and lengthens the term so the monthly payment falls. Past ${h.num(F.maxDays)} days late you move to the pre-workout, and from ${h.num(D.programs.workout.fromDays)} days to the ${h.a('wokeuaut', 'personal workout')}, so applying early keeps more options open.</p>
<p>There are two ways in:</p>
<ul>
<li><strong>Early arrears:</strong> you are up to ${h.num(F.maxDays)} days late on a debt to a financial institution.</li>
<li><strong>At risk:</strong> you are not late yet, but something makes default likely, such as a recent job loss, a closed business, a credit score near the bottom of the scale, or being a young person on a low income.</li>
</ul>
<p>The common CCRS limits apply: total debt of ${h.won(D.ccrsDebtMax)} or less (${h.won(D.ccrsUnsecuredMax)} unsecured, ${h.won(D.ccrsSecuredMax)} secured), and new borrowing just before you apply must be under ${p0(h, D.ccrsNewDebtShare)} of your total principal.</p>

<h2>How the new rate is set</h2>
<p>The rules on the ${h.src('ccrsFast', 'CCRS fast-track page')} work in this order:</p>
<ol>
<li>Your contract rate is cut by ${p0(h, F.rateCutMin)} to ${p0(h, F.rateCutMax)}. At ${p0(h, 0.18)} a year, that is a cut of ${p2(h, 0.18 * F.rateCutMin)} to ${p2(h, 0.18 * F.rateCutMax)} percentage points.</li>
<li>If the result is still above ${p0(h, F.rateMax)}, it is brought down to ${p0(h, F.rateMax)}.</li>
<li>If the result would fall below ${p2(h, F.rateFloor)}, it stops at ${p2(h, F.rateFloor)}. A rate already below that floor stays as it is.</li>
<li>Late-payment interest is waived in full; the principal is not reduced.</li>
<li>The adjusted debt is repaid in equal monthly instalments of principal and interest over up to ${h.num(F.years)} years (${h.num(mois)} months).</li>
</ol>
<p>Card debt has a lower rate cap, and in hardship repayment can be deferred for a while. These terms come from official CCRS pages archived in early 2026; check ccrs.or.kr or call 1600-5500 for the current version before applying.</p>

<h2>Monthly payment by current rate</h2>
<p>The table compares ${h.won(DETTE)} repaid over ${h.num(F.years)} years (${h.num(mois)} months) in equal instalments, at today's rate and after the adjustment. The first figure in each range is the largest cut, the second the smallest.</p>
${h.table(['Current rate', 'Rate after adjustment', 'Payment at current rate', 'Payment after adjustment'], TAUX.map((t) => {
  const c = cas(t);
  return [p0(h, t), `${p2(h, c.bas)} ~ ${p2(h, c.haut)}`, h.won(c.mAvant), `${h.won(c.mBas)} ~ ${h.won(c.mHaut)}`];
}), `${h.won(DETTE)} principal, ${h.num(mois)} equal monthly instalments`, ['l', 'r', 'r', 'r'])}
<p>The higher your current rate, the more you save. On a cheap secured loan the rate cut matters little; the longer term does most of the work.</p>

<h2>How it compares with the pre-workout and the personal workout</h2>
${h.table(['Scheme', 'Arrears', 'Rate and interest', 'Principal', 'Longest term'], [
  ['Fast-track adjustment', `Up to ${h.num(F.maxDays)} days, or at risk`, `${p0(h, F.rateCutMin)} to ${p0(h, F.rateCutMax)} lower`, 'No cut', `${h.num(F.years)} years`],
  ['Pre-workout', `${h.num(F.maxDays + 1)} to ${h.num(D.programs.pre.maxDays)} days`, `Up to ${p0(h, D.programs.pre.rateCutMax)} lower`, 'No cut as a rule', `${h.num(D.programs.pre.years)} years`],
  ['Personal workout', `${h.num(D.programs.workout.fromDays)} days or more`, 'All interest waived', `Up to ${p0(h, D.programs.workout.principalCutUnwritten)} (${p0(h, D.programs.workout.principalCutWrittenMax)} if written off)`, `${h.num(D.programs.workout.years)} years`],
], 'CCRS terms; every cut is a maximum.', ['l', 'l', 'l', 'l', 'r'])}
<p>The pre-workout terms follow the ${h.src('ccrsPre', 'FSC pre-workout announcement')}. Special terms announced for vulnerable debtors, such as basic livelihood recipients, people with severe disabilities and elderly borrowers, have included a partial principal cut even at an early stage (${h.src('fscVulnerable', 'FSC special terms')}); whether they still apply must be checked with the CCRS. The ${h.a('sinyong-hoebok', 'CCRS scheme finder')} picks a scheme from your days in arrears, and business owners should also compare the ${h.a('saechulbal-gigeum', 'Fresh Start Fund')}.</p>

<h2>How to apply, and what to watch</h2>
<ol>
<li>Apply online through the CCRS cyber counselling service or at a counselling centre. The fee is ${h.won(D.ccrsFee)}, waived for unemployed young people and university students (${h.src('ccrsFee', 'fee page')}).</li>
<li>Hand in ID and proof of income; the CCRS looks up your debts with each lender and drafts a plan.</li>
<li>Once your lenders agree, the plan is confirmed and you start paying at the new rate and term.</li>
</ol>
<p>The adjustment is recorded with the credit bureau, so new loans and cards may be hard to get for a while. That usually costs less than a long default with its own record and collection calls. If you miss several instalments, the plan can lapse and the old rate and late interest come back. If the debt is simply too large for your income, compare ${h.a('chaemu-jojeong', 'individual rehabilitation')} at court.</p>

<h2>What the calculator does not do</h2>
<p>The calculator takes your principal, current rate and term and returns the range of new rates and the equal monthly instalment. It ignores the separate cap on card debt, deferrals, special terms for vulnerable debtors and cases where each lender's rate is adjusted differently. The actual cut is set by the CCRS. This site is not a law firm or a counselling agency and gives no advice on individual cases.</p>`,
    faqs: (h) => [
      { q: 'How much does fast-track debt adjustment lower my rate?', a: `Under the CCRS terms your contract rate is cut by ${p0(h, F.rateCutMin)} to ${p0(h, F.rateCutMax)}, with the new rate capped at ${p0(h, F.rateMax)} and floored at ${p2(h, F.rateFloor)} a year. Late interest is waived in full. The CCRS sets the actual cut after reviewing your income and debts, so the maximum is not guaranteed.` },
      { q: 'Can I apply for fast-track adjustment before I miss a payment?', a: `Yes. Besides borrowers up to ${h.num(F.maxDays)} days late, people who are not yet late but at risk, for example after a recent job loss or business closure or with a very low credit score, can apply. Total debt must be ${h.won(D.ccrsDebtMax)} or less. Call 1600-5500 to check the details.` },
      { q: 'Does fast-track debt adjustment reduce the principal?', a: `As a rule, no. It lowers the rate, waives late interest and spreads repayment over up to ${h.num(F.years)} years. If you need the principal itself reduced, compare the personal workout, open from ${h.num(D.programs.workout.fromDays)} days of arrears, or individual rehabilitation at court.` },
      { q: 'How long can a fast-track repayment plan run?', a: `Up to ${h.num(F.years)} years, that is ${h.num(mois)} monthly instalments of principal and interest. A longer term lowers each payment but raises the total interest you pay. If a job loss or illness makes paying impossible for now, you can also ask for a deferral.` },
      { q: 'Will fast-track adjustment hurt my credit score?', a: `The adjustment is recorded with the credit bureau, so new loans and cards may be hard to get for a while. That is usually less damaging than letting arrears pass ${h.num(D.programs.workout.fromDays)} days, with a long default record and collection. Paying the plan on time is how you rebuild your credit.` },
    ],
  },
});
