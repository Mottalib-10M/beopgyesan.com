/**
 * 신용회복위원회 : quel programme selon les jours de retard (M.programme), conditions communes (15억, nouvelle dette
 * < 30 % en 6 mois), frais, 특별면책. Chiffres = pages ccrs.or.kr archivées (février-mars 2026) : MAXIMUMS, jamais garantis.
 */
import { defineGuide } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatWon, formatMan } from '../../lib/format';

const D = P.debt, G = D.programs;
const JOURS = [0, 20, 45, 75, 120, 400];
const DETTES = [10_000_000, 30_000_000, 50_000_000, 100_000_000];
const NOM = {
  ko: { fast: '신속채무조정', pre: '사전채무조정', workout: '개인워크아웃' },
  en: { fast: 'Fast-track adjustment', pre: 'Pre-workout adjustment', workout: 'Personal workout' },
};

export default defineGuide({
  id: 'sinyong-hoebok',
  group: 'dette',
  order: 3,
  mini: 'sinbok',
  related: ['wokeuaut', 'sinsok-chaemu-jojeong', 'saechulbal-gigeum', 'chaemu-jojeong', 'pasan'],
  sources: ['ccrsFast', 'ccrsPre', 'ccrsWorkout', 'ccrsFee', 'ccrsSpecial', 'fscVulnerable'],
  ko: {
    slug: 'sinyong-hoebok',
    nav: '신용회복위원회',
    card: '연체일수만 넣으면 신속채무조정, 사전채무조정, 개인워크아웃 중 맞는 제도를 알려줍니다.',
    title: '신용회복위원회 채무조정 2026: 연체일수별 제도 찾기',
    description: `신용회복위원회 채무조정 2026: 연체 ${G.fast.maxDays}일 이하는 신속, ${G.pre.maxDays}일까지 사전채무조정, ${G.workout.fromDays}일부터 개인워크아웃. 총채무 ${formatMan(D.ccrsDebtMax, 'ko')} 한도, 신청비 ${formatWon(D.ccrsFee, 'ko')}.`,
    h1: '신용회복위원회 채무조정 2026: 연체일수로 고르는 제도',
    intro: (h) => `신용회복위원회 채무조정은 연체일수로 제도가 갈립니다. ${G.fast.maxDays}일 이하는 신속채무조정, ${G.pre.maxDays}일까지는 사전채무조정, ${G.workout.fromDays}일 이상은 개인워크아웃이며 신청비는 ${h.won(D.ccrsFee)}입니다.`,
    resume: (h) => `신용회복위원회(신복위)는 은행, 카드사, 저축은행, 대부업체 등 협약에 가입한 금융회사의 빚을 법원 밖에서 조정해 주는 기관입니다. 어떤 제도를 이용할지는 연체일수로 정해집니다. 연체 ${G.fast.maxDays}일 이하이거나 연체가 우려되면 신속채무조정으로 이자율을 낮추고, 연체 ${G.fast.maxDays + 1}일부터 ${G.pre.maxDays}일까지는 사전채무조정으로 이자율을 최대 ${h.pct(G.pre.rateCutMax, 0)} 낮추며, ${G.workout.fromDays}일 이상이면 개인워크아웃으로 이자를 감면받고 원금도 일부 줄일 수 있습니다. 공통 조건은 총채무 ${h.man(D.ccrsDebtMax)} 이하(무담보 ${h.man(D.ccrsUnsecuredMax)}, 담보 ${h.man(D.ccrsSecuredMax)})이고, 최근 6개월 안에 새로 진 빚이 전체 원금의 ${h.pct(D.ccrsNewDebtShare, 0)} 미만이어야 합니다. 신청비는 ${h.won(D.ccrsFee)}입니다. 이 페이지의 감면율과 기간은 신용회복위원회 안내 기준(2026년 초 공개본)의 최대치이며, 실제 조건은 심사로 정해지므로 ccrs.or.kr이나 1600-5500에서 확인해야 합니다.`,
    body: (h) => `
<h2>신용회복위원회 채무조정: 연체일수로 고르는 세 가지 제도</h2>
<p>신복위 채무조정은 연체가 시작되기 전부터 장기 연체까지 단계별로 나뉩니다. 연체가 짧을수록 이자를 낮추는 데 그치고, 길어질수록 원금 감면까지 가능해집니다. 아래 표의 값은 모두 신용회복위원회 안내 기준의 최대치입니다(${h.src('ccrsFast', '신속채무조정 안내')}, ${h.src('ccrsPre', '사전채무조정 발표')}, ${h.src('ccrsWorkout', '개인워크아웃 안내')}).</p>
${h.table(['제도', '연체일수', '이자', '원금 감면', '최장 상환기간'], [
  [NOM.ko.fast, `${G.fast.maxDays}일 이하 또는 연체 우려`, `약정이자 ${h.pct(G.fast.rateCutMin, 0)}~${h.pct(G.fast.rateCutMax, 0)} 인하`, '없음', `${G.fast.years}년`],
  [NOM.ko.pre, `${G.fast.maxDays + 1}~${G.pre.maxDays}일`, `최대 ${h.pct(G.pre.rateCutMax, 0)} 인하`, `일반 없음 (특례 최대 ${h.pct(G.pre.specialPrincipalCut, 0)})`, `${G.pre.years}년`],
  [NOM.ko.workout, `${G.workout.fromDays}일 이상`, '이자·연체이자 감면', `미상각 최대 ${h.pct(G.workout.principalCutUnwritten, 0)}, 상각 ${h.pct(G.workout.principalCutWrittenMin, 0)}~${h.pct(G.workout.principalCutWrittenMax, 0)}`, `무담보 ${G.workout.years}년`],
], '신용회복위원회 안내 기준(2026년 2~3월 공개본). 모두 최대치이며 보장되지 않습니다.')}
<p>연체일수별로 어떤 제도가 맞는지는 아래와 같습니다. 여러 금융회사에 연체가 있으면 보통 가장 오래 밀린 채무를 기준으로 봅니다.</p>
${h.table(['연체일수', '해당 제도'], JOURS.map((j) => [j === 0 ? '연체 전 (연체 우려)' : `${j}일`, NOM.ko[h.M.programme(j)]]), '계산기와 같은 엔진으로 분류했습니다.', ['l', 'l'])}

<h2>공통 신청 조건</h2>
<ul>
<li>총채무가 ${h.man(D.ccrsDebtMax)} 이하여야 하고, 그중 무담보 채무는 ${h.man(D.ccrsUnsecuredMax)}, 담보 채무는 ${h.man(D.ccrsSecuredMax)} 이하여야 합니다.</li>
<li>최근 6개월 안에 새로 받은 대출이 전체 채무 원금의 ${h.pct(D.ccrsNewDebtShare, 0)} 미만이어야 합니다. 조정을 앞두고 빚을 늘리는 것을 막기 위한 기준입니다.</li>
<li>조정 대상은 신복위 협약에 가입한 금융회사의 채무입니다. 지인에게 빌린 돈이나 협약에 가입하지 않은 사채는 들어가지 않습니다.</li>
<li>채무를 갚을 수 있는 소득이 있어야 합니다. 소득이 거의 없다면 법원의 ${h.a('pasan', '개인파산·면책')}이 맞을 수 있습니다.</li>
</ul>

<h2>신속채무조정: 연체 전후 ${G.fast.maxDays}일까지</h2>
<p>아직 연체가 없거나 ${G.fast.maxDays}일 이하로 밀린 사람이 대상입니다. 실직이나 폐업, 신용평점 하락처럼 곧 연체할 위험이 있다는 사정이 필요합니다. 약정이자를 ${h.pct(G.fast.rateCutMin, 0)}~${h.pct(G.fast.rateCutMax, 0)} 낮추되 조정 후 금리는 최고 ${h.pct(G.fast.rateMax, 0)}, 최저 ${h.pct(G.fast.rateFloor, 2)}이고, 연체이자는 감면됩니다. 원금은 줄지 않으며 최장 ${G.fast.years}년 동안 나눠 갚습니다. 자세한 상환액은 ${h.a('sinsok-chaemu-jojeong', '신속채무조정 계산')}에서 볼 수 있습니다.</p>

<h2>사전채무조정: 연체 ${G.fast.maxDays + 1}~${G.pre.maxDays}일</h2>
<p>프리워크아웃이라고도 부릅니다. 이자율을 최대 ${h.pct(G.pre.rateCutMax, 0)}까지 낮추고 최장 ${G.pre.years}년 동안 나눠 갚게 해 줍니다. 원금 감면은 원칙적으로 없습니다. 다만 기초생활수급자, 중증장애인, 고령자처럼 소득과 재산이 적은 취약계층에게는 특례로 미상각 채권의 원금을 최대 ${h.pct(G.pre.specialPrincipalCut, 0)}까지 줄여 주는 제도가 안내되어 있습니다(${h.src('fscVulnerable', '금융위원회 특례 발표')}). 특례의 종료 시점은 공식 안내에서 확인되지 않았으니 신청 전에 문의하십시오.</p>

<h2>개인워크아웃: 연체 ${G.workout.fromDays}일 이상</h2>
<p>장기 연체자를 위한 제도로, 이자와 연체이자를 감면하고 원금도 줄일 수 있습니다. 금융회사가 아직 손실로 처리하지 않은 미상각 채권은 원금을 최대 ${h.pct(G.workout.principalCutUnwritten, 0)}, 이미 손실 처리한 상각 채권은 ${h.pct(G.workout.principalCutWrittenMin, 0)}~${h.pct(G.workout.principalCutWrittenMax, 0)}까지 줄일 수 있습니다. 감면율은 소득, 재산, 연체 기간을 보고 정합니다. 무담보 채무는 최장 ${G.workout.years}년 동안 나눠 갚고, 상환 유예는 최장 ${G.workout.deferYears}년입니다. 블로그에 흔한 '10년 분할'은 일반 개인워크아웃이 아니라 청년 특례 등에 해당하는 이야기입니다.</p>
${h.table(['무담보 원금', '감면 없을 때 월 원금', `미상각 최대 감면(${h.pct(G.workout.principalCutUnwritten, 0)}) 시 월 원금`, '감면액'], DETTES.map((d) => {
  const n = h.M.mensualite(d, 0, G.workout.years * 12);
  const m = h.M.mensualite(d, G.workout.principalCutUnwritten, G.workout.years * 12);
  return [h.man(d), h.won(n.mensualite), h.won(m.mensualite), h.won(m.efface)];
}), `${G.workout.years}년 원금균등 분할, 이자 전액 감면 가정. 최대 감면을 가정한 예시이며 실제 감면율은 심사로 정해집니다.`, ['r', 'r', 'r', 'r'])}
<p>감면율을 바꿔 가며 계산하려면 ${h.a('wokeuaut', '개인워크아웃 월 상환액 계산')}을 이용하십시오.</p>

<h2>취약채무자 특별면책</h2>
<p>기초생활수급자, 중증장애인 같은 취약채무자가 조정된 채무를 ${D.specialDischargeYears}년 이상 성실하게 갚으면 남은 채무를 면제받는 특별면책 제도가 있습니다. 2026년 1월 발표로 대상 채무원금 한도가 ${h.man(D.specialDischargeMax)}으로 넓어졌습니다(${h.src('ccrsSpecial', '정책브리핑')}). 대상 여부와 신청 시점은 상담 때 확인해야 합니다.</p>

<h2>신청 방법과 비용</h2>
<ol>
<li>신용회복위원회 누리집(ccrs.or.kr)이나 앱으로 온라인 신청하거나, 가까운 서민금융통합지원센터를 방문합니다. 상담은 1600-5500입니다.</li>
<li>신청비 ${h.won(D.ccrsFee)}을 냅니다(${h.src('ccrsFee', '신청 비용 안내')}). 미취업 청년과 대학생은 면제됩니다.</li>
<li>신복위가 금융회사에 접수 사실을 알리면, 신복위 안내에 따르면 그때부터 채권자의 추심이 멈춥니다.</li>
<li>금융회사들의 동의를 받아 조정안이 확정되면 약정한 대로 매달 갚습니다. 일정 기간 이상 밀리면 조정의 효력이 없어질 수 있습니다.</li>
</ol>
<p>자영업자나 소상공인이라면 ${h.a('saechulbal-gigeum', '새출발기금')}이 더 큰 감면을 줄 수 있습니다. 사채나 개인 빚까지 함께 정리해야 하거나 총채무가 신복위 한도를 넘으면 법원의 ${h.a('chaemu-jojeong', '개인회생')}을 검토하십시오.</p>

<h2>이 계산기가 하지 않는 것</h2>
<p>이 계산기는 연체일수에 맞는 제도와 그 제도의 공표된 최대 조건만 보여줍니다. 실제 감면율, 상환기간, 특례 해당 여부는 신복위가 소득과 재산을 심사하고 금융회사가 동의해야 정해지며, 아무것도 보장되지 않습니다. 이 사이트의 신복위 수치는 2026년 2~3월에 공개된 안내 화면을 기준으로 하므로 이후 바뀌었을 수 있습니다. 신청 전에 반드시 ccrs.or.kr이나 1600-5500에서 최신 조건을 확인하십시오.</p>
`,
    faqs: (h) => [
      { q: '신용회복위원회 신청 비용은 얼마인가요?', a: `신청비는 ${h.won(D.ccrsFee)}이며, 미취업 청년과 대학생은 면제됩니다(신용회복위원회 안내 기준). 상담 자체는 무료이고, 변호사나 법무사를 거치지 않고 본인이 온라인이나 서민금융통합지원센터에서 바로 신청할 수 있습니다. 최신 금액은 ccrs.or.kr이나 1600-5500에서 확인하십시오.` },
      { q: '신용회복위원회 채무조정은 연체 며칠부터 신청할 수 있나요?', a: `연체 전에도 신청할 수 있습니다. 연체 ${G.fast.maxDays}일 이하이거나 연체 우려가 있으면 신속채무조정, ${G.fast.maxDays + 1}~${G.pre.maxDays}일이면 사전채무조정, ${G.workout.fromDays}일 이상이면 개인워크아웃입니다. 공통으로 총채무 ${h.man(D.ccrsDebtMax)} 이하, 최근 6개월 안에 새로 진 빚이 전체 원금의 ${h.pct(D.ccrsNewDebtShare, 0)} 미만이어야 합니다. 이 수치는 신용회복위원회 안내 기준입니다.` },
      { q: '신용회복위원회 개인워크아웃으로 원금을 얼마나 줄일 수 있나요?', a: `신용회복위원회 안내 기준으로 미상각 채권은 원금 최대 ${h.pct(G.workout.principalCutUnwritten, 0)}, 상각 채권은 ${h.pct(G.workout.principalCutWrittenMin, 0)}~${h.pct(G.workout.principalCutWrittenMax, 0)}입니다. 이자와 연체이자는 감면되고 남은 원금은 최장 ${G.workout.years}년 동안 나눠 갚습니다. 모두 최대치이고 실제 감면율은 소득과 재산, 연체 기간을 본 심사로 정해지며 보장되지 않습니다. 최신 기준은 ccrs.or.kr에서 확인하십시오.` },
      { q: '신용회복위원회에 신청하면 추심 전화가 멈추나요?', a: '신용회복위원회 안내에 따르면 신청이 접수되어 금융회사에 통지되면 협약 금융회사의 추심이 중단됩니다. 다만 협약에 가입하지 않은 사채업자나 개인 채권자에게는 효력이 없습니다. 이미 진행 중인 법원 압류까지 막으려면 개인회생의 금지명령이나 중지명령처럼 법원 절차가 필요할 수 있습니다.' },
      { q: '신용회복위원회 특별면책은 누가 받을 수 있나요?', a: `기초생활수급자, 중증장애인 같은 취약채무자가 조정된 채무를 ${D.specialDischargeYears}년 이상 성실히 갚으면 남은 채무를 면제받을 수 있습니다. 2026년 1월부터 대상 채무원금 한도가 ${h.man(D.specialDischargeMax)}으로 넓어졌습니다. 대상 여부와 면책 시점은 신용회복위원회 심사로 정해지므로 상담 때 확인하십시오.` },
    ],
  },
  en: {
    slug: 'credit-recovery',
    nav: 'Credit recovery',
    card: 'Enter how many days you are overdue to find the right Credit Counseling and Recovery Service programme.',
    title: 'Credit recovery Korea 2026: which CCRS debt programme fits',
    description: `Credit recovery in Korea 2026: up to ${G.fast.maxDays} days late means fast-track, up to ${G.pre.maxDays} pre-workout, ${G.workout.fromDays}+ days personal workout. Debt cap ${formatWon(D.ccrsDebtMax, 'en')}, fee ${formatWon(D.ccrsFee, 'en')}.`,
    h1: 'Credit recovery in Korea 2026: choosing a CCRS programme by days overdue',
    intro: (h) => `The Credit Counseling and Recovery Service sorts you by days overdue: fast-track up to ${G.fast.maxDays} days, pre-workout up to ${G.pre.maxDays}, personal workout from ${G.workout.fromDays}. The application fee is ${h.won(D.ccrsFee)}.`,
    resume: (h) => `The Credit Counseling and Recovery Service (Sinyong Hoebok Wiwonhoe, 신용회복위원회, CCRS) renegotiates debts owed to banks, card issuers, savings banks, licensed lenders and other member institutions, without going to court. Which programme you use depends on how long you have been overdue. Up to ${G.fast.maxDays} days late, or at risk of default, fast-track adjustment cuts your interest rate. From ${G.fast.maxDays + 1} to ${G.pre.maxDays} days, pre-workout adjustment can cut the rate by up to ${h.pct(G.pre.rateCutMax, 0)}. From ${G.workout.fromDays} days, a personal workout waives interest and can reduce principal. All programmes require total debt of no more than ${h.won(D.ccrsDebtMax)} (${h.won(D.ccrsUnsecuredMax)} unsecured, ${h.won(D.ccrsSecuredMax)} secured) and new borrowing in the last six months below ${h.pct(D.ccrsNewDebtShare, 0)} of principal. The fee is ${h.won(D.ccrsFee)}. Every reduction quoted here is a maximum from the CCRS guidance published in early 2026, never a guarantee: check ccrs.or.kr or call 1600-5500.`,
    body: (h) => `
<h2>Credit recovery in Korea: three programmes, chosen by days overdue</h2>
<p>CCRS programmes run from before you miss a payment to long-term default. The shorter the delay, the more the relief is limited to interest; the longer it is, the more principal can be cut. Every figure in the table below is a maximum from the CCRS guidance (${h.src('ccrsFast', 'fast-track page')}, ${h.src('ccrsPre', 'pre-workout announcement')}, ${h.src('ccrsWorkout', 'personal workout page')}).</p>
${h.table(['Programme', 'Days overdue', 'Interest', 'Principal cut', 'Longest term'], [
  [NOM.en.fast, `Up to ${G.fast.maxDays}, or at risk`, `Rate cut ${h.pct(G.fast.rateCutMin, 0)} to ${h.pct(G.fast.rateCutMax, 0)}`, 'None', `${G.fast.years} years`],
  [NOM.en.pre, `${G.fast.maxDays + 1} to ${G.pre.maxDays}`, `Cut by up to ${h.pct(G.pre.rateCutMax, 0)}`, `None (up to ${h.pct(G.pre.specialPrincipalCut, 0)} under special terms)`, `${G.pre.years} years`],
  [NOM.en.workout, `${G.workout.fromDays} or more`, 'Interest and late interest waived', `Up to ${h.pct(G.workout.principalCutUnwritten, 0)} if not written off; ${h.pct(G.workout.principalCutWrittenMin, 0)} to ${h.pct(G.workout.principalCutWrittenMax, 0)} if written off`, `${G.workout.years} years (unsecured)`],
], 'CCRS guidance, copies from February and March 2026. All maximums, none guaranteed.')}
<p>Here is how different delays are sorted. With several lenders, the oldest missed payment usually decides.</p>
${h.table(['Days overdue', 'Programme'], JOURS.map((j) => [j === 0 ? 'Not yet late (at risk)' : `${j} days`, NOM.en[h.M.programme(j)]]), 'Sorted with the same engine as the calculator.', ['l', 'l'])}

<h2>Conditions common to all programmes</h2>
<ul>
<li>Total debt of no more than ${h.won(D.ccrsDebtMax)}, of which no more than ${h.won(D.ccrsUnsecuredMax)} unsecured and ${h.won(D.ccrsSecuredMax)} secured.</li>
<li>New loans taken in the last six months must be under ${h.pct(D.ccrsNewDebtShare, 0)} of your total principal, to stop people borrowing more just before adjustment.</li>
<li>Only debts owed to CCRS member institutions are covered. Money borrowed from friends and loans from unregistered lenders are not.</li>
<li>You need income to make the reduced payments. With almost no income, ${h.a('pasan', 'personal bankruptcy and discharge')} at court may suit you better.</li>
</ul>

<h2>Fast-track adjustment: up to ${G.fast.maxDays} days</h2>
<p>Fast-track adjustment (sinsok chaemu jojeong, 신속채무조정) is for people not yet late, or no more than ${G.fast.maxDays} days late, who face a real risk of default such as job loss, business closure or a falling credit score. The agreed interest rate is cut by ${h.pct(G.fast.rateCutMin, 0)} to ${h.pct(G.fast.rateCutMax, 0)}, with the new rate capped at ${h.pct(G.fast.rateMax, 0)} and floored at ${h.pct(G.fast.rateFloor, 2)}, and late interest is waived. Principal is not reduced, and you repay over up to ${G.fast.years} years. See the ${h.a('sinsok-chaemu-jojeong', 'fast-track adjustment calculator')} for payment amounts.</p>

<h2>Pre-workout adjustment: ${G.fast.maxDays + 1} to ${G.pre.maxDays} days</h2>
<p>Pre-workout adjustment (sajeon chaemu jojeong, 사전채무조정) cuts the interest rate by up to ${h.pct(G.pre.rateCutMax, 0)} and spreads repayment over up to ${G.pre.years} years. As a rule there is no principal cut. Vulnerable debtors with low income and assets, such as basic livelihood recipients, people with severe disabilities and older people, have been offered special terms with up to ${h.pct(G.pre.specialPrincipalCut, 0)} off principal that has not been written off (${h.src('fscVulnerable', 'Financial Services Commission announcement')}). No official end date for these special terms was found, so ask before applying.</p>

<h2>Personal workout: ${G.workout.fromDays} days or more</h2>
<p>The personal workout (gaein wokeuaut, 개인워크아웃) is for long-term default. Interest and late interest are waived, and principal can be cut: by up to ${h.pct(G.workout.principalCutUnwritten, 0)} where the lender has not yet written the debt off, and by ${h.pct(G.workout.principalCutWrittenMin, 0)} to ${h.pct(G.workout.principalCutWrittenMax, 0)} where it has. The rate depends on your income, assets and how long you have been in default. Unsecured debt is repaid over up to ${G.workout.years} years, with a deferral of up to ${G.workout.deferYears} years. The "10 years" quoted on many blogs applies to the youth track, not the general workout.</p>
${h.table(['Unsecured principal', 'Monthly principal, no cut', `Monthly principal at the ${h.pct(G.workout.principalCutUnwritten, 0)} maximum`, 'Amount cut'], DETTES.map((d) => {
  const n = h.M.mensualite(d, 0, G.workout.years * 12);
  const m = h.M.mensualite(d, G.workout.principalCutUnwritten, G.workout.years * 12);
  return [h.won(d), h.won(n.mensualite), h.won(m.mensualite), h.won(m.efface)];
}), `Equal principal over ${G.workout.years} years, interest waived. Assumes the maximum cut for debt not written off; the real rate is set on review.`, ['r', 'r', 'r', 'r'])}
<p>To try other reduction rates, use the ${h.a('wokeuaut', 'personal workout payment calculator')}.</p>

<h2>Special discharge for vulnerable debtors</h2>
<p>Vulnerable debtors, such as basic livelihood recipients and people with severe disabilities, who repay their adjusted debt faithfully for at least ${D.specialDischargeYears} years can have the rest forgiven. An announcement in January 2026 raised the principal ceiling for this special discharge to ${h.won(D.specialDischargeMax)} (${h.src('ccrsSpecial', 'government briefing')}). Whether you qualify, and when, is checked at counselling.</p>

<h2>How to apply and what it costs</h2>
<ol>
<li>Apply online at ccrs.or.kr or through the app, or visit an Integrated Support Centre for Low-income Finance (Seomin Geumyung Tonghap Jiwon Senteo, 서민금융통합지원센터). The helpline is 1600-5500.</li>
<li>Pay the ${h.won(D.ccrsFee)} fee (${h.src('ccrsFee', 'fee page')}). Unemployed young people and university students are exempt.</li>
<li>According to CCRS, collection by member institutions stops once CCRS notifies them of your application.</li>
<li>When the lenders agree, the plan is fixed and you pay monthly as agreed. Falling behind for a set period can cancel the adjustment.</li>
</ol>
<p>Self-employed people and small business owners may get larger cuts from the ${h.a('saechulbal-gigeum', 'Fresh Start Fund')}. If you also owe private lenders or individuals, or your debt exceeds the CCRS limits, look at ${h.a('chaemu-jojeong', 'individual rehabilitation')} at court.</p>

<h2>What this calculator does not do</h2>
<p>It shows the programme that matches your days overdue and that programme's published maximum terms. The real reduction, term and eligibility for special terms are set after CCRS reviews your income and assets and your lenders agree, and nothing is guaranteed. The CCRS figures on this site come from guidance pages published in February and March 2026 and may have changed since. Always check the current terms at ccrs.or.kr or on 1600-5500 before applying.</p>
`,
    faqs: (h) => [
      { q: 'How much does it cost to apply to the Credit Counseling and Recovery Service?', a: `The fee is ${h.won(D.ccrsFee)}, waived for unemployed young people and university students, according to CCRS guidance. Counselling is free, and you can apply yourself online or at a low-income finance support centre without a lawyer. Check the current amount at ccrs.or.kr or on 1600-5500.` },
      { q: 'How many days overdue before I can apply to CCRS?', a: `You can apply before you are late. Up to ${G.fast.maxDays} days overdue or at risk of default means fast-track adjustment, ${G.fast.maxDays + 1} to ${G.pre.maxDays} days pre-workout, and ${G.workout.fromDays} days or more a personal workout. All require total debt of no more than ${h.won(D.ccrsDebtMax)} and recent new debt under ${h.pct(D.ccrsNewDebtShare, 0)}.` },
      { q: 'How much principal can a CCRS personal workout cut?', a: `CCRS guidance gives up to ${h.pct(G.workout.principalCutUnwritten, 0)} for debt not yet written off and ${h.pct(G.workout.principalCutWrittenMin, 0)} to ${h.pct(G.workout.principalCutWrittenMax, 0)} for written-off debt, with interest and late interest waived. These are maximums: the actual cut depends on a review of your income and assets and is not guaranteed.` },
      { q: 'Do collection calls stop after a CCRS application?', a: 'According to CCRS, member institutions stop collecting once CCRS notifies them that your application has been received. This does not bind unregistered lenders or private individuals, who are outside the scheme. Stopping a court seizure may need a court procedure, such as a stay order in individual rehabilitation.' },
      { q: 'Who can get the CCRS special discharge?', a: `Vulnerable debtors, such as basic livelihood recipients and people with severe disabilities, who repay their adjusted debt faithfully for at least ${D.specialDischargeYears} years can have the remainder forgiven. Since January 2026 the principal ceiling is ${h.won(D.specialDischargeMax)}. CCRS decides eligibility on review.` },
    ],
  },
});
