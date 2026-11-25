/**
 * 개인워크아웃 (신용회복위원회) : 이자 전액 감면, 원금 감면 최대치, 최장 상환 기간, 월 상환액.
 * Chiffres CCRS = pages officielles archivées début 2026 (P.debt.programs.workout) : toujours des maximums.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatPercent } from '../../lib/format';

const D = P.debt;
const W = D.programs.workout;
const DETTES = [10_000_000, 30_000_000, 50_000_000, 100_000_000, 200_000_000];
const pk = (x: number) => formatPercent(x, 0, 'ko');
const pe = (x: number) => formatPercent(x, 0, 'en');
const p0 = (h: Helpers, x: number) => h.pct(x, 0);
/** Mensualité au maximum publié, sur la durée maximale. */
const mens = (h: Helpers, dette: number, cut: number) => h.M.mensualite(dette, cut, W.years * 12).mensualite;

export default defineGuide({
  id: 'wokeuaut',
  group: 'dette',
  order: 4,
  mini: 'workout',
  related: ['sinyong-hoebok', 'sinsok-chaemu-jojeong', 'chaemu-jojeong', 'pasan', 'apryu'],
  sources: ['ccrsWorkout', 'ccrsFee', 'ccrsSpecial', 'fscVulnerable', 'hoesaeng579'],
  ko: {
    slug: 'wokeuaut',
    nav: '개인워크아웃',
    card: `${W.fromDays}일 넘게 연체한 빚의 이자 감면과 원금 감면 뒤 월 상환액을 계산합니다.`,
    title: `개인워크아웃 2026: 원금 최대 ${pk(W.principalCutWrittenMax)} 감면, 월 상환액 계산`,
    description: `개인워크아웃 2026: ${W.fromDays}일 이상 연체한 빚의 이자는 전액, 원금은 최대 ${pk(W.principalCutWrittenMax)}까지 줄고 최장 ${W.years}년에 나눠 갚습니다. 감면 뒤 월 상환액을 바로 계산합니다.`,
    h1: `개인워크아웃 2026: 감면 뒤 월 상환액 계산`,
    intro: (h) => `빚을 ${h.num(W.fromDays)}일 이상 연체했다면 신용회복위원회의 개인워크아웃으로 이자를 모두 감면받고 원금을 줄여 최장 ${h.num(W.years)}년에 나눠 갚을 수 있습니다. 원금과 감면율을 넣으면 매달 낼 금액이 나옵니다.`,
    resume: (h) => `개인워크아웃은 신용회복위원회(신복위)가 운영하는 채무조정 제도로, 금융회사 빚을 ${h.num(W.fromDays)}일 이상 연체한 사람이 법원에 가지 않고 빚을 줄여 나눠 갚게 해 줍니다. 신용회복위원회 안내 기준으로 이자와 연체이자는 전액 감면되고, 원금은 아직 상각되지 않은 채권이면 최대 ${p0(h, W.principalCutUnwritten)}, 이미 상각된 채권이면 ${p0(h, W.principalCutWrittenMin)}에서 ${p0(h, W.principalCutWrittenMax)}까지 줄어들 수 있습니다. 남은 원금은 무담보 빚 기준 최장 ${h.num(W.years)}년 동안 매달 같은 금액으로 갚고, 형편이 어려우면 최장 ${h.num(W.deferYears)}년까지 상환을 미룰 수 있습니다. 대상은 총채무 ${h.man(D.ccrsDebtMax)} 이하(무담보 ${h.man(D.ccrsUnsecuredMax)}, 담보 ${h.man(D.ccrsSecuredMax)})이고 신청 비용은 ${h.man(D.ccrsFee)}입니다. 법원 결정이 아니라 「서민의 금융생활 지원에 관한 법률」에 따라 세워진 신복위와 금융회사들이 맺은 신용회복지원협약에 근거하므로, 협약에 들지 않은 채권자의 빚과 사채는 조정되지 않습니다. 감면율은 소득과 재산을 심사해 정하는 최대치이며 보장되지 않습니다. 예를 들어 미상각 원금 ${h.man(30_000_000)}을 최대로 감면받아 ${h.num(W.years)}년에 갚으면 월 ${h.won(mens(h, 30_000_000, W.principalCutUnwritten))}입니다.`,
    body: (h) => `
<h2>개인워크아웃으로 무엇이 줄어드나</h2>
<p>개인워크아웃은 이미 오래 연체한 사람을 위한 신복위의 마지막 단계 채무조정입니다. 연체가 짧으면 금리만 낮추는 ${h.a('sinsok-chaemu-jojeong', '신속채무조정')}이나 사전채무조정을 이용하고, ${h.num(W.fromDays)}일을 넘기면 개인워크아웃 대상이 됩니다. 조정이 확정되면 세 가지가 바뀝니다.</p>
<ul>
<li><strong>이자:</strong> 약정이자와 연체이자가 전액 감면됩니다. 앞으로는 남은 원금만 갚습니다.</li>
<li><strong>원금:</strong> 미상각 채권은 최대 ${p0(h, W.principalCutUnwritten)}, 상각 채권은 ${p0(h, W.principalCutWrittenMin)}~${p0(h, W.principalCutWrittenMax)} 범위에서 줄어듭니다. 실제 감면율은 소득, 부양가족, 재산, 연체 기간을 보고 신복위가 정합니다.</li>
<li><strong>기간:</strong> 무담보 빚은 최장 ${h.num(W.years)}년 동안 원금을 똑같이 나눠 갚습니다. 실직이나 질병으로 당장 갚기 어려우면 최장 ${h.num(W.deferYears)}년 유예를 받을 수 있습니다.</li>
</ul>
<p>이 숫자들은 ${h.src('ccrsWorkout', '신용회복위원회 개인워크아웃 안내')}에 공시된 값입니다. 신복위 홈페이지는 2026년 초에 보관된 공식 화면을 기준으로 정리했으므로, 신청 전에 ccrs.or.kr이나 대표번호 1600-5500에서 현재 조건을 확인하십시오. 흔히 「개인워크아웃은 ${h.num(D.programs.fast.years)}년」이라고 알려져 있지만, 일반 무담보 채무의 최장 기간은 ${h.num(W.years)}년입니다. 더 긴 기간은 청년 특례나 다른 프로그램의 조건입니다.</p>

<h2>원금별 월 상환액 예시</h2>
<p>아래 표는 계산기와 같은 엔진으로, 공시된 최대 감면율을 적용해 최장 ${h.num(W.years)}년(${h.num(W.years * 12)}개월)에 나눠 갚는 경우를 계산한 것입니다. 감면이 적게 나오면 월 상환액은 「감면 없음」 열 쪽으로 올라갑니다.</p>
${h.table(['연체 원금', '감면 없음', `미상각 최대 ${p0(h, W.principalCutUnwritten)} 감면`, `상각 최대 ${p0(h, W.principalCutWrittenMax)} 감면`], DETTES.map((d) => [h.man(d), h.won(mens(h, d, 0)), h.won(mens(h, d, W.principalCutUnwritten)), h.won(mens(h, d, W.principalCutWrittenMax))]), `월 상환액, ${h.num(W.years * 12)}개월 원금 균등 분할, 이자 전액 감면 기준`, ['l', 'r', 'r', 'r'])}

<h2>상각채권과 미상각채권은 무엇이 다른가</h2>
<p>상각은 금융회사가 회수하기 어렵다고 보고 그 채권을 장부에서 손실로 처리하는 것입니다. 상각되어도 빚이 사라지는 것은 아니고, 채권자는 계속 갚으라고 할 수 있습니다. 다만 금융회사 입장에서는 이미 손실로 떨어낸 돈이므로 신복위 협약은 상각 채권에 더 큰 감면을 허용합니다. 연체한 지 오래될수록 상각되었을 가능성이 높지만, 언제 상각하는지는 금융회사마다 다릅니다. 내 채권이 상각되었는지는 채무자가 고를 수 없고, 신복위 상담 때 채권자별로 확인됩니다. 한 사람의 빚 중 일부는 미상각, 일부는 상각일 수 있으므로 계산기에는 채권별로 나눠 넣어 보는 것이 정확합니다.</p>

<h2>누가 신청할 수 있나</h2>
<ul>
<li>협약에 가입한 금융회사(은행, 카드사, 캐피탈, 저축은행, 상당수 대부업체)의 빚을 ${h.num(W.fromDays)}일 이상 연체했을 것</li>
<li>총채무가 ${h.man(D.ccrsDebtMax)} 이하일 것: 무담보 ${h.man(D.ccrsUnsecuredMax)}, 담보 ${h.man(D.ccrsSecuredMax)}까지</li>
<li>신청 직전에 새로 받은 대출이 전체 원금의 ${p0(h, D.ccrsNewDebtShare)} 이상이 아닐 것: 조정을 노리고 빚을 늘린 것으로 보기 때문입니다</li>
<li>조정된 금액을 갚을 수 있는 소득이 있을 것: 소득이 거의 없다면 ${h.a('pasan', '개인파산')}이 더 맞을 수 있습니다</li>
</ul>
<p>신청 비용은 ${h.won(D.ccrsFee)}이고, 미취업 청년과 대학생은 면제됩니다(${h.src('ccrsFee', '신복위 신청 비용 안내')}). 친구나 가족에게 빌린 돈, 사채, 협약에 가입하지 않은 대부업체 빚은 조정 대상이 아니므로 따로 해결해야 합니다.</p>

<h2>신속채무조정, 사전채무조정과 비교</h2>
${h.table(['제도', '연체 기간', '이자', '원금', '최장 기간'], [
  ['신속채무조정', `${h.num(D.programs.fast.maxDays)}일 이하 또는 연체 우려`, `${p0(h, D.programs.fast.rateCutMin)}~${p0(h, D.programs.fast.rateCutMax)} 인하`, '감면 없음', `${h.num(D.programs.fast.years)}년`],
  ['사전채무조정', `${h.num(D.programs.fast.maxDays + 1)}~${h.num(D.programs.pre.maxDays)}일`, `최대 ${p0(h, D.programs.pre.rateCutMax)} 인하`, '원칙적으로 없음', `${h.num(D.programs.pre.years)}년`],
  ['개인워크아웃', `${h.num(W.fromDays)}일 이상`, '전액 감면', `최대 ${p0(h, W.principalCutUnwritten)} (상각 ${p0(h, W.principalCutWrittenMax)})`, `${h.num(W.years)}년`],
], '신용회복위원회 안내 기준. 감면 폭은 모두 최대치입니다.', ['l', 'l', 'l', 'l', 'r'])}
<p>소득이 꾸준한데 빚이 너무 많다면 법원의 ${h.a('chaemu-jojeong', '개인회생')}도 비교해 보십시오. 개인회생은 생계비를 뺀 소득으로 원칙 ${h.num(D.rehab.months / 12)}년간 갚고 나머지를 면책받는 법원 절차로, 사채와 개인 간 빚까지 함께 묶이고 진행 중인 압류를 멈출 수 있습니다(${h.src('hoesaeng579', '채무자회생법 제579조')}). 어느 제도가 맞는지는 ${h.a('sinyong-hoebok', '신용회복위원회 채무조정 선택')} 페이지에서 연체 일수로 골라 볼 수 있습니다.</p>

<h2>신청 절차와 주의할 점</h2>
<ol>
<li>신복위 사이버상담부(온라인) 또는 전국 상담센터를 방문해 신청합니다. 신분증과 소득 자료가 필요하고, 채권 내역은 신복위가 조회합니다.</li>
<li>접수되면 신복위가 채권자에게 접수 사실을 알리고, 그때부터 협약 가입 금융회사의 추심이 멈춥니다.</li>
<li>신복위가 상환 능력을 심사해 감면율과 기간을 정한 조정안을 만들고, 채권자들의 동의를 받으면 조정이 확정됩니다.</li>
<li>확정된 금액을 매달 갚습니다. 여러 번 밀리면 조정이 실효되어 감면받은 이자와 원금이 되살아날 수 있습니다.</li>
</ol>
<p>이미 법원에서 진행 중인 급여 압류나 통장 압류는 개인워크아웃 신청만으로 법적으로 정지되지 않습니다. 확정 뒤 채권자가 압류를 풀어 주는 경우가 많지만, 당장 법원의 중지명령이 필요하다면 개인회생을 검토해야 합니다. 압류되어도 남겨 두어야 하는 금액은 ${h.a('apryu', '압류금지 금액 계산')}에서 볼 수 있습니다.</p>

<h2>취약계층 특별면책</h2>
<p>기초생활수급자, 중증장애인, 고령자처럼 갚을 능력이 매우 낮은 취약채무자는 채무원금 ${h.man(D.specialDischargeMax)} 이하라면 ${h.num(D.specialDischargeYears)}년 이상 성실하게 갚은 뒤 남은 빚을 면제받을 수 있습니다(${h.src('ccrsSpecial', '취약채무자 특별면책 확대 발표')}). 취약계층 원금 감면 특례도 따로 있으나, 공식 화면에서 현재 감면율을 확인하지 못했으므로 이 계산기에는 넣지 않았습니다(${h.src('fscVulnerable', '금융위원회 취약채무자 특례')}).</p>

<h2>계산기가 하지 않는 것</h2>
<p>계산기는 원금, 감면율, 기간만으로 월 상환액을 나눌 뿐입니다. 신복위가 실제로 정하는 감면율은 가용소득과 재산을 따진 결과라 이보다 낮을 수 있고, 유예 기간의 이자, 담보대출의 장기 상환, 청년 특례는 반영하지 않습니다. 이 사이트는 법률사무소나 상담기관이 아니며 개별 사건에 대한 조언을 하지 않습니다.</p>`,
    faqs: (h) => [
      { q: '개인워크아웃 하면 원금이 얼마나 줄어드나요?', a: `신용회복위원회 안내 기준으로 미상각 채권은 원금의 최대 ${p0(h, W.principalCutUnwritten)}, 상각 채권은 ${p0(h, W.principalCutWrittenMin)}~${p0(h, W.principalCutWrittenMax)}까지 줄어듭니다. 이자와 연체이자는 전액 감면됩니다. 실제 감면율은 소득, 부양가족, 재산을 심사해 신복위가 정하므로 최대치보다 낮을 수 있습니다. 내 채권이 상각되었는지는 상담 때 채권자별로 확인됩니다.` },
      { q: `개인워크아웃 상환 기간은 ${h.num(D.programs.fast.years)}년인가요, ${h.num(W.years)}년인가요?`, a: `일반 무담보 채무는 최장 ${h.num(W.years)}년입니다. ${h.num(D.programs.fast.years)}년이라는 설명은 청년 특례나 신속·사전채무조정에 해당하는 조건입니다. 실직이나 질병으로 형편이 어려우면 상환 시작을 최장 ${h.num(W.deferYears)}년까지 미룰 수 있습니다. 공시 내용은 바뀔 수 있으므로 최신 조건은 신복위 대표번호 1600-5500에서 확인하십시오.` },
      { q: '개인워크아웃 신청하면 바로 추심이 멈추나요?', a: `신청이 접수되면 신복위가 채권자에게 알리고, 협약에 가입한 금융회사는 그때부터 추심을 멈춥니다. 다만 법원에서 이미 진행 중인 압류는 신청만으로 법적으로 정지되지 않습니다. 급여나 통장 압류를 당장 멈춰야 한다면 법원에 개인회생을 신청해 중지명령이나 금지명령을 받는 방법을 검토하십시오.` },
      { q: '개인워크아웃 신청 비용과 준비물은 무엇인가요?', a: `신청 비용은 ${h.won(D.ccrsFee)}이며 미취업 청년과 대학생은 면제됩니다. 신분증과 급여명세서 같은 소득 증빙 서류를 준비하고, 금융회사별 채권 내역은 신복위가 직접 조회하므로 따로 떼지 않아도 됩니다. 온라인 사이버상담부나 전국 상담센터에서 신청할 수 있고, 친구나 가족에게 빌린 돈과 사채는 조정 대상에서 빠집니다.` },
      { q: '개인워크아웃 중에 연체하면 어떻게 되나요?', a: `조정된 금액을 여러 번 갚지 못하면 채무조정이 실효될 수 있습니다. 실효되면 감면받았던 이자와 원금이 되살아나고 채권자가 다시 추심할 수 있습니다. 소득이 줄었다면 밀리기 전에 신복위에 상환 유예나 재조정을 먼저 신청하는 것이 안전합니다. 상담은 대표번호 1600-5500에서 받을 수 있습니다.` },
    ],
  },
  en: {
    slug: 'personal-workout',
    nav: 'Personal workout',
    card: `Work out the monthly payment after interest and principal cuts on debt more than ${W.fromDays} days overdue.`,
    title: `Personal workout Korea 2026: up to ${pe(W.principalCutWrittenMax)} off principal`,
    description: `Personal workout Korea 2026: with debt ${W.fromDays}+ days overdue, interest is waived, principal can drop by up to ${pe(W.principalCutWrittenMax)} and you repay over up to ${W.years} years. See your payment.`,
    h1: `Personal workout Korea 2026: your monthly payment after the cut`,
    intro: (h) => `If you are ${h.num(W.fromDays)} days or more behind on a loan or card, the personal workout run by the Credit Counseling and Recovery Service waives all interest, can cut the principal and spreads the rest over up to ${h.num(W.years)} years. Enter your principal to see the monthly payment.`,
    resume: (h) => `A personal workout (gaein wokeuaut, 개인워크아웃) is the debt adjustment scheme of the Credit Counseling and Recovery Service (Sinyong Hoebok Wiwonhoe, 신용회복위원회, CCRS) for people who are at least ${h.num(W.fromDays)} days behind on debts to financial institutions. It is not a court procedure: it rests on a credit recovery agreement between the CCRS and its member lenders. Under the CCRS terms published in early 2026, all contract and late interest is waived; principal that the lender has not written off can be cut by up to ${p0(h, W.principalCutUnwritten)}, and written-off principal by ${p0(h, W.principalCutWrittenMin)} to ${p0(h, W.principalCutWrittenMax)}. The rest is repaid in equal instalments over up to ${h.num(W.years)} years for unsecured debt, with a deferral of up to ${h.num(W.deferYears)} years in hardship. Total debt must not exceed ${h.won(D.ccrsDebtMax)}, and the application fee is ${h.won(D.ccrsFee)}. These cuts are maximums: the CCRS sets the actual figure after looking at your income and assets. With ${h.won(30_000_000)} of principal not written off, the full cut over ${h.num(W.years)} years means ${h.won(mens(h, 30_000_000, W.principalCutUnwritten))} a month.`,
    body: (h) => `
<h2>What a personal workout changes</h2>
<p>The personal workout is the CCRS scheme for debt that is already well overdue. If you are only a few weeks late, the ${h.a('sinsok-chaemu-jojeong', 'fast-track debt adjustment')} or the pre-workout (sajeon chaemu jojeong, 사전채무조정) lowers your interest rate instead. Once you pass ${h.num(W.fromDays)} days, the workout applies, and an approved plan changes three things:</p>
<ul>
<li><strong>Interest:</strong> contract interest and late-payment interest are waived in full. From then on you repay principal only.</li>
<li><strong>Principal:</strong> up to ${p0(h, W.principalCutUnwritten)} off debt the lender still carries on its books, and ${p0(h, W.principalCutWrittenMin)} to ${p0(h, W.principalCutWrittenMax)} off debt it has written off. The CCRS picks the rate after looking at your income, dependants, assets and how long you have been in arrears.</li>
<li><strong>Term:</strong> unsecured debt is repaid in equal monthly instalments over up to ${h.num(W.years)} years. After a job loss or illness you can ask for a deferral of up to ${h.num(W.deferYears)} years.</li>
</ul>
<p>These figures come from the ${h.src('ccrsWorkout', 'CCRS personal workout page')}. The CCRS website could not be reached directly, so they are taken from official pages archived in early 2026; check the current terms at ccrs.or.kr or on 1600-5500 before you apply. Many blogs say a workout lasts ${h.num(D.programs.fast.years)} years. For ordinary unsecured debt the official maximum is ${h.num(W.years)} years; longer terms belong to the youth track and to other schemes.</p>

<h2>Monthly payments for typical amounts</h2>
<p>The table below uses the calculator's own engine. It applies the published maximum cut and the longest term, ${h.num(W.years * 12)} months. If your cut is smaller, your payment moves towards the "no cut" column.</p>
${h.table(['Overdue principal', 'No cut', `Not written off, ${p0(h, W.principalCutUnwritten)} cut`, `Written off, ${p0(h, W.principalCutWrittenMax)} cut`], DETTES.map((d) => [h.won(d), h.won(mens(h, d, 0)), h.won(mens(h, d, W.principalCutUnwritten)), h.won(mens(h, d, W.principalCutWrittenMax))]), `Monthly payment over ${h.num(W.years * 12)} months, interest waived`, ['l', 'r', 'r', 'r'])}

<h2>Written-off and not written-off debt</h2>
<p>A lender writes off (sanggak, 상각) a loan when it no longer expects to collect it and books it as a loss. The debt does not disappear: the lender, or whoever buys the claim, can still ask you to pay. Because the loss is already on the books, the CCRS agreement allows a much bigger cut on written-off debt. Older arrears are more likely to be written off, but each lender has its own timing, and you cannot choose. The CCRS checks the status of each claim when it reviews your file. One person's debts are often a mix of both kinds, so for a closer estimate run the calculator once for each group.</p>

<h2>Who can apply</h2>
<ul>
<li>You are ${h.num(W.fromDays)} days or more behind on a debt owed to a member lender: banks, card companies, capital firms, savings banks and many registered moneylenders.</li>
<li>Your total debt is no more than ${h.won(D.ccrsDebtMax)}, of which up to ${h.won(D.ccrsUnsecuredMax)} unsecured and ${h.won(D.ccrsSecuredMax)} secured.</li>
<li>New borrowing just before the application is below ${p0(h, D.ccrsNewDebtShare)} of your total principal; above that, the CCRS treats it as debt taken on to be cut.</li>
<li>You have enough income to pay the adjusted amount. With almost no income, ${h.a('pasan', 'personal bankruptcy')} may fit better.</li>
</ul>
<p>The fee is ${h.won(D.ccrsFee)}, waived for unemployed young people and university students (${h.src('ccrsFee', 'CCRS fee page')}). Money borrowed from friends or family, private lenders and moneylenders outside the agreement are not covered and must be settled separately.</p>

<h2>How it compares with the other CCRS schemes</h2>
${h.table(['Scheme', 'Arrears', 'Interest', 'Principal', 'Longest term'], [
  ['Fast-track adjustment', `Up to ${h.num(D.programs.fast.maxDays)} days, or at risk`, `${p0(h, D.programs.fast.rateCutMin)} to ${p0(h, D.programs.fast.rateCutMax)} lower`, 'No cut', `${h.num(D.programs.fast.years)} years`],
  ['Pre-workout', `${h.num(D.programs.fast.maxDays + 1)} to ${h.num(D.programs.pre.maxDays)} days`, `Up to ${p0(h, D.programs.pre.rateCutMax)} lower`, 'No cut as a rule', `${h.num(D.programs.pre.years)} years`],
  ['Personal workout', `${h.num(W.fromDays)} days or more`, 'Waived', `Up to ${p0(h, W.principalCutUnwritten)} (${p0(h, W.principalCutWrittenMax)} if written off)`, `${h.num(W.years)} years`],
], 'CCRS terms; every cut is a maximum.', ['l', 'l', 'l', 'l', 'r'])}
<p>If you earn a steady income but the debt is simply too large, also look at ${h.a('chaemu-jojeong', 'individual rehabilitation')} (gaein hoesaeng, 개인회생), a court procedure where you pay what is left after living costs, normally for ${h.num(D.rehab.months / 12)} years, and the rest is discharged. It covers private lenders and family loans too and can stop a seizure already under way (${h.src('hoesaeng579', 'Debtor Rehabilitation Act, art. 579')}). The ${h.a('sinyong-hoebok', 'CCRS scheme finder')} picks the right scheme from your days in arrears.</p>

<h2>How to apply, and what to watch</h2>
<ol>
<li>Apply online through the CCRS cyber counselling service or at one of its counselling centres. Bring ID and proof of income; the CCRS looks up your debts itself.</li>
<li>Once the file is accepted, the CCRS notifies your lenders, and member lenders stop collection from that point.</li>
<li>The CCRS assesses what you can pay, drafts a plan with the cut and the term, and the plan is confirmed once your lenders agree.</li>
<li>You then pay the fixed amount each month. If you miss several payments, the plan can lapse and the waived interest and principal come back.</li>
</ol>
<p>A wage or bank-account seizure that a court has already ordered is not legally stopped by a workout application. Lenders often release it after the plan is confirmed, but if you need a court order to halt it now, individual rehabilitation is the route. What a creditor must leave you even under seizure is shown on the ${h.a('apryu', 'protected amount page')}.</p>

<h2>Special discharge for vulnerable debtors</h2>
<p>Recipients of basic livelihood benefits, people with severe disabilities and elderly debtors with very low means can have the rest of their debt forgiven after at least ${h.num(D.specialDischargeYears)} years of regular payments, if their principal is ${h.won(D.specialDischargeMax)} or less (${h.src('ccrsSpecial', 'announcement of the wider special discharge')}). A separate, larger principal cut exists for vulnerable debtors, but we could not confirm its current rate on an official page, so the calculator leaves it out (${h.src('fscVulnerable', 'FSC special terms')}).</p>

<h2>What the calculator does not do</h2>
<p>The calculator divides what is left after the cut by the number of months. The rate the CCRS actually grants depends on your disposable income and assets and may be lower than the maximum. It ignores interest during a deferral, long secured-loan terms and the youth track. This site is not a law firm or a counselling agency and gives no advice on individual cases.</p>`,
    faqs: (h) => [
      { q: 'How much principal does a personal workout cut in Korea?', a: `Under the CCRS terms, principal that the lender has not written off can be cut by up to ${p0(h, W.principalCutUnwritten)}, and written-off principal by ${p0(h, W.principalCutWrittenMin)} to ${p0(h, W.principalCutWrittenMax)}. All interest and late interest is waived. The CCRS sets the actual cut after reviewing your income and assets, so it can be lower than these maximums.` },
      { q: `Is a personal workout repaid over ${h.num(W.years)} years or ${h.num(D.programs.fast.years)} years?`, a: `For ordinary unsecured debt the longest term is ${h.num(W.years)} years. The ${h.num(D.programs.fast.years)}-year figure often quoted online belongs to the youth track and to the fast-track and pre-workout schemes. In hardship you can defer the start of repayment for up to ${h.num(W.deferYears)} years. Confirm the current terms on 1600-5500.` },
      { q: 'Does applying for a personal workout stop debt collectors?', a: `Once your application is accepted, the CCRS notifies your lenders and member institutions stop collection. A seizure already ordered by a court, however, is not legally suspended by the application alone. If a wage or account seizure must stop right away, a court procedure such as individual rehabilitation is needed.` },
      { q: 'What does a personal workout application cost and what do I bring?', a: `The fee is ${h.won(D.ccrsFee)}; unemployed young people and university students pay nothing. Bring an ID card or alien registration card and proof of income. The CCRS retrieves the list of your debts itself, so you do not need statements from each lender. You can apply online or at a counselling centre.` },
      { q: 'What happens if I miss payments during a personal workout?', a: `Missing several instalments can make the adjusted plan lapse. The interest and principal that had been waived then revive, and lenders may resume collection. If your income falls, ask the CCRS for a deferral or a revised plan before you fall behind rather than after.` },
    ],
  },
});
