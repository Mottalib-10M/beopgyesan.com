/**
 * 새출발기금 (한국자산관리공사) : 자영업자·소상공인 채무조정. 순부채(무담보 빚 − 재산)의 원금 감면 범위,
 * 상환 기간, 신청기한. Chiffres dans P.debt.newstart ; tous des maximums, fixés dossier par dossier.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatPercent, formatMan } from '../../lib/format';

const N = P.debt.newstart;
const J = P.debt.programs.workout.fromDays; // seuil du 부실차주 (90 jours), le même que l'개인워크아웃
const DETTES = [30_000_000, 50_000_000, 100_000_000, 200_000_000, 300_000_000, 500_000_000];
const ym = (s: string, l: 'ko' | 'en') => { const [y, m] = s.split('-'); return l === 'ko' ? `${y}년 ${Number(m)}월` : `${['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(m)]} ${y}`; };
const p0 = (h: Helpers, x: number) => h.pct(x, 0);
/** Mensualité (sans intérêts) d'une dette non garantie, sans biens, au taux de réduction `cut` sur `ans` années. */
const mens = (h: Helpers, dette: number, cut: number, ans: number) => h.M.mensualite(dette, cut, ans * 12).mensualite;

export default defineGuide({
  id: 'saechulbal-gigeum',
  group: 'dette',
  order: 5,
  mini: 'saechulbal',
  related: ['wokeuaut', 'sinyong-hoebok', 'chaemu-jojeong', 'sinsok-chaemu-jojeong', 'pasan'],
  sources: ['newstart', 'newstartFsc', 'newstartCut', 'hoesaeng579'],
  ko: {
    slug: 'saechulbal-gigeum',
    nav: '새출발기금',
    card: '자영업자 빚의 원금 감면 범위와 감면 뒤 월 상환액을 계산합니다.',
    title: `새출발기금 2026: 원금 ${formatPercent(N.cutMin, 0, 'ko')}~${formatPercent(N.cutMax, 0, 'ko')} 감면, 상환액 계산`,
    description: `새출발기금 2026: ${ym(N.businessFrom, 'ko')}~${ym(N.businessTo, 'ko')}에 사업한 자영업자는 빚 ${formatMan(N.debtMax, 'ko')}까지, ${J}일 이상 연체 시 순부채 원금을 최대 ${formatPercent(N.cutMax, 0, 'ko')} 감면받습니다. 월 상환액을 계산합니다.`,
    h1: '새출발기금 2026: 원금 감면과 월 상환액 계산',
    intro: (h) => `코로나 이후 빚이 쌓인 자영업자와 소상공인은 새출발기금으로 빚을 나눠 갚고, ${h.num(J)}일 이상 연체했다면 재산을 넘는 무담보 빚의 원금을 ${p0(h, N.cutMin)}~${p0(h, N.cutMax)}까지 감면받을 수 있습니다. 신청기한은 ${h.date(N.deadline)}로 발표되어 있습니다.`,
    resume: (h) => `새출발기금은 정부가 한국자산관리공사(캠코)를 통해 운영하는 자영업자·소상공인 전용 채무조정 프로그램입니다. ${ym(N.businessFrom, 'ko')}부터 ${ym(N.businessTo, 'ko')} 사이에 사업을 한 개인사업자와 소상공인 법인(휴업·폐업한 개인사업자 포함)이 대상이며, 빚은 ${h.man(N.debtMax)}(담보 ${h.man(N.securedMax)}, 무담보 ${h.man(N.unsecuredMax)})까지 조정됩니다. 금융회사 빚을 ${h.num(J)}일 이상 연체한 부실차주는 재산 가액을 넘는 무담보 빚, 즉 순부채의 원금을 ${p0(h, N.cutMin)}~${p0(h, N.cutMax)} 감면받을 수 있고, 기초생활수급자 같은 취약계층과 저소득 부실차주는 최대 ${p0(h, N.cutVulnerableMax)}까지 감면됩니다. 아직 연체가 짧은 부실우려차주는 원금 대신 금리와 상환 기간을 조정받습니다. 상환 기간은 최장 ${h.num(N.yearsMax)}년(신용대출은 원칙적으로 ${h.num(N.yearsUnsecured)}년)이고, 최대 ${h.num(N.deferMaxYears)}년 거치가 가능합니다. 법률이 아니라 금융위원회가 발표한 정책 프로그램이므로 감면율은 캠코 심사로 정해지는 최대 범위일 뿐 권리로 보장되지 않습니다. 신청기한은 2024년 발표 기준 ${h.date(N.deadline)}이므로 연장 여부를 새출발기금.kr이나 1660-1378에서 확인해야 합니다.`,
    body: (h) => `
<h2>새출발기금은 누구를 위한 제도인가</h2>
<p>새출발기금은 코로나19 이후 영업이 어려워진 자영업자와 소상공인의 빚을 정리하기 위해 만든 채무조정 프로그램입니다. 운영은 한국자산관리공사(캠코)가 맡고, 조건은 금융위원회 발표와 ${h.src('newstart', '새출발기금 지원 대상 안내')}에 따릅니다. 신용회복위원회의 ${h.a('wokeuaut', '개인워크아웃')}이 모든 개인 채무자를 위한 제도라면, 새출발기금은 사업자 빚에 맞춰 한도와 상환 기간을 더 넉넉하게 정한 것이 특징입니다.</p>
<ul>
<li><strong>사업 기간:</strong> ${ym(N.businessFrom, 'ko')}부터 ${ym(N.businessTo, 'ko')} 사이에 사업을 영위한 개인사업자 또는 소상공인 법인. 지금은 휴업·폐업한 개인사업자도 포함되지만 폐업한 법인은 제외됩니다. 이 기간은 ${h.src('newstartFsc', '2025년 9월 대상 확대')}로 늘어난 것입니다.</li>
<li><strong>빚 한도:</strong> 총 ${h.man(N.debtMax)}까지, 담보 빚 ${h.man(N.securedMax)}과 무담보 빚 ${h.man(N.unsecuredMax)} 한도가 따로 적용됩니다. 사업자 대출뿐 아니라 가계 대출도 함께 조정할 수 있습니다.</li>
<li><strong>연체 상태:</strong> ${h.num(J)}일 이상 연체한 부실차주와, 아직 그 정도는 아니지만 휴·폐업이나 장기 연체로 부실이 우려되는 부실우려차주로 나뉩니다.</li>
</ul>

<h2>원금 감면은 순부채에만 적용됩니다</h2>
<p>새출발기금의 원금 감면은 빚 전체가 아니라 <strong>순부채</strong>에 적용됩니다. 순부채는 무담보 빚에서 내가 가진 재산(부동산, 예금, 차량 등)의 가액을 뺀 금액입니다. 재산으로 갚을 수 있는 만큼은 감면 없이 갚고, 그 위의 빚만 줄여 준다는 뜻입니다. 담보대출은 원금을 줄이지 않고 금리와 상환 기간만 조정합니다.</p>
<ul>
<li><strong>부실차주:</strong> 순부채의 ${p0(h, N.cutMin)}~${p0(h, N.cutMax)} 감면 (${h.src('newstartCut', '금융위원회 원금감면 개선 발표')})</li>
<li><strong>취약·저소득 부실차주:</strong> 기초생활수급자, 중증장애인, 저소득 기준을 충족하는 사람 등은 순부채의 최대 ${p0(h, N.cutVulnerableMax)} 감면</li>
<li><strong>부실우려차주:</strong> 원금 감면 없이 금리 인하와 장기 분할상환</li>
</ul>
<p>주의할 점이 있습니다. 공식 홈페이지는 재산을 따진 결과에 따라 감면이 거의 없을 수도 있다고 적고 있고, 2026년 6월 금융위원회 발표는 갚을 능력이 충분하다고 평가된 사람의 최소 감면율을 더 낮추었습니다. 두 공식 자료의 표현이 서로 다르므로, 위 범위는 「받을 수 있는 최대 폭」으로만 읽어야 합니다.</p>

<h2>빚 규모별 월 상환액 예시</h2>
<p>아래 표는 계산기와 같은 엔진으로, 재산이 없는 부실차주의 무담보 빚을 계산한 것입니다. 일반 부실차주는 신용대출 기본 기간 ${h.num(N.yearsUnsecured)}년, 취약계층은 최장 ${h.num(N.yearsMax)}년으로 나눴습니다. 조정 뒤 남은 빚에 붙는 이자는 넣지 않았습니다.</p>
${h.table(['무담보 빚', `감면 ${p0(h, N.cutMin)}, ${h.num(N.yearsUnsecured)}년`, `감면 ${p0(h, N.cutMax)}, ${h.num(N.yearsUnsecured)}년`, `취약계층 ${p0(h, N.cutVulnerableMax)}, ${h.num(N.yearsMax)}년`], DETTES.map((d) => [h.man(d), h.won(mens(h, d, N.cutMin, N.yearsUnsecured)), h.won(mens(h, d, N.cutMax, N.yearsUnsecured)), h.won(mens(h, d, N.cutVulnerableMax, N.yearsMax))]), '월 상환액, 재산 0원, 이자 제외', ['l', 'r', 'r', 'r'])}
<p>재산이 있으면 그 가액만큼은 감면 없이 갚기 때문에 월 상환액이 올라갑니다. 계산기의 「처분 가능한 재산 가액」 칸에 넣어 보십시오.</p>

<h2>상환 기간과 거치 기간</h2>
<p>조정된 빚은 최장 ${h.num(N.yearsMax)}년에 걸쳐 나눠 갚습니다. 다만 신용대출은 원칙적으로 ${h.num(N.yearsUnsecured)}년까지이고, 저소득층과 취약계층은 신용대출도 ${h.num(N.yearsMax)}년까지 늘릴 수 있습니다. 처음 일정 기간은 이자만 내는 거치 기간을 최대 ${h.num(N.deferMaxYears)}년까지 둘 수 있지만, 신용대출의 거치 기간은 이보다 짧습니다. 성실하게 갚으면 금리를 단계적으로 낮춰 주는 장치도 2026년 3월부터 운영되고 있습니다.</p>

<h2>신청기한: ${h.date(N.deadline)}</h2>
<p>정부는 2024년 9월 새출발기금 신청기한을 ${h.date(N.deadline)}까지 연장한다고 발표했습니다. 2026년 12월 24일까지 금융위원회 보도자료와 새출발기금 공식 홈페이지에서 추가 연장 발표는 확인되지 않았습니다. ${h.today > N.deadline ? '발표된 신청기한은 지났습니다. 지금도 접수하는지는 새출발기금.kr이나 콜센터 1660-1378에서 먼저 확인하고, 접수가 끝났다면 신용회복위원회 제도나 법원 절차를 이용해야 합니다.' : '기한이 얼마 남지 않았으므로, 대상이라고 생각되면 서둘러 새출발기금.kr이나 콜센터 1660-1378에서 현재 기한을 확인하십시오. 기한을 넘기면 신용회복위원회 제도나 법원 절차를 이용해야 합니다.'}</p>

<h2>신청 절차</h2>
<ol>
<li>새출발기금 홈페이지(새출발기금.kr)에서 본인 인증을 하고 채무 내역을 조회합니다. 온라인이 어렵다면 캠코 지역본부나 현장 접수 창구를 방문합니다.</li>
<li>사업자 확인 자료, 소득과 재산 자료를 제출합니다.</li>
<li>캠코가 상환 능력을 심사해 감면율, 금리, 기간을 담은 채무조정안을 제시합니다.</li>
<li>조정안에 동의해 약정을 맺으면 그때부터 조정된 금액을 갚습니다. 약정한 대로 갚지 못하면 조정이 무효가 될 수 있습니다.</li>
</ol>
<p>부실차주의 빚은 캠코가 금융회사로부터 사들인 뒤 감면하므로, 약정 뒤에는 원래 금융회사의 추심이 끝나고 캠코에 갚게 됩니다. 채무조정을 받았다는 정보는 일정 기간 신용정보에 남습니다.</p>

<h2>다른 제도와 어떻게 고를까</h2>
<p>사업 기간이 대상 기간에 들지 않거나 빚이 사업과 무관하다면 신용회복위원회 제도를 봐야 합니다. 연체 일수에 따라 ${h.a('sinsok-chaemu-jojeong', '신속채무조정')}, 사전채무조정, ${h.a('wokeuaut', '개인워크아웃')}으로 나뉘며 ${h.a('sinyong-hoebok', '어떤 제도가 맞는지 고르는 페이지')}에서 비교할 수 있습니다. 사채나 개인 간 빚까지 한꺼번에 정리하거나 진행 중인 압류를 멈춰야 한다면 법원의 ${h.a('chaemu-jojeong', '개인회생')}이 맞습니다(${h.src('hoesaeng579', '채무자회생법 제579조')}). 갚을 소득이 거의 없다면 ${h.a('pasan', '개인파산')}도 검토하십시오.</p>

<h2>계산기가 하지 않는 것</h2>
<p>계산기는 빚, 재산, 연체 상태, 기간으로 감면 범위와 원금 상환액을 나눌 뿐입니다. 조정 뒤 붙는 이자, 성실상환 금리 인하, 담보와 무담보가 섞인 빚, 재산 가액을 어떻게 평가하는지는 반영하지 않습니다. 대상 여부와 감면율은 캠코 심사로만 정해집니다. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 조언을 하지 않습니다.</p>`,
    faqs: (h) => [
      { q: '새출발기금은 원금을 얼마나 깎아 주나요?', a: `${h.num(J)}일 이상 연체한 부실차주는 재산 가액을 넘는 무담보 빚, 즉 순부채의 ${p0(h, N.cutMin)}~${p0(h, N.cutMax)}를 감면받을 수 있습니다. 기초생활수급자 같은 취약계층과 저소득 부실차주는 최대 ${p0(h, N.cutVulnerableMax)}입니다. 갚을 능력이 충분하다고 평가되면 감면율이 더 낮아질 수 있고, 담보대출은 원금이 줄지 않습니다.` },
      { q: '새출발기금 신청기한은 언제까지인가요?', a: `2024년 9월 정부 발표로 ${h.date(N.deadline)}까지 연장되었습니다. 2026년 12월 24일까지 금융위원회와 새출발기금 공식 홈페이지에서 추가 연장 발표는 확인되지 않았습니다. ${h.today > N.deadline ? '발표된 기한은 지났으므로 지금도 접수하는지 새출발기금.kr이나 콜센터 1660-1378에서 먼저 확인하십시오. 접수가 끝났다면' : '기한이 가까우므로 새출발기금.kr이나 콜센터 1660-1378에서 현재 기한을 먼저 확인하십시오. 기한이 지나면'} 신용회복위원회 채무조정이나 법원의 개인회생을 이용해야 합니다.` },
      { q: '새출발기금은 폐업한 자영업자도 신청할 수 있나요?', a: `가능합니다. ${ym(N.businessFrom, 'ko')}부터 ${ym(N.businessTo, 'ko')} 사이에 사업을 한 개인사업자라면 지금 휴업하거나 폐업했어도 대상입니다. 다만 폐업한 법인은 제외되고, 사업과 관계없는 가계 대출만 있는 사람은 신용회복위원회 제도를 이용합니다. 빚은 총 ${h.man(N.debtMax)}(담보 ${h.man(N.securedMax)}, 무담보 ${h.man(N.unsecuredMax)})까지 조정됩니다.` },
      { q: '새출발기금 상환 기간은 최대 몇 년인가요?', a: `최장 ${h.num(N.yearsMax)}년입니다. 신용대출은 원칙적으로 ${h.num(N.yearsUnsecured)}년까지이며, 저소득층과 취약계층은 신용대출도 ${h.num(N.yearsMax)}년까지 나눠 갚을 수 있습니다. 처음에 이자만 내는 거치 기간은 최대 ${h.num(N.deferMaxYears)}년이고 신용대출은 더 짧습니다. 실제 기간은 캠코가 소득과 상환 능력을 보고 채무조정안에 정하며, 신청자가 원하는 기간을 그대로 받는 것은 아닙니다.` },
      { q: '새출발기금과 신용회복위원회 개인워크아웃은 무엇이 다른가요?', a: `새출발기금은 대상 기간에 사업을 한 자영업자 전용이고 캠코가 운영하며, 빚 한도가 ${h.man(N.debtMax)}이고 상환 기간도 최장 ${h.num(N.yearsMax)}년으로 깁니다. 개인워크아웃은 사업 여부와 상관없이 신용회복위원회가 운영하고, 이자 전액 감면과 원금 감면을 함께 해 주지만 상환 기간이 더 짧습니다. 사업자라면 두 제도를 모두 상담받아 비교하는 것이 좋습니다.` },
    ],
  },
  en: {
    slug: 'fresh-start-fund',
    nav: 'Fresh Start Fund',
    card: 'Estimate the principal cut and the monthly payment for self-employed debt.',
    title: `Fresh Start Fund Korea 2026: ${formatPercent(N.cutMin, 0, 'en')} to ${formatPercent(N.cutMax, 0, 'en')} principal cut`,
    description: `Fresh Start Fund Korea 2026: business owners active ${N.businessFrom.slice(0, 4)}-${N.businessTo.slice(0, 4)} with debt ${J}+ days overdue may get ${formatPercent(N.cutMin, 0, 'en')} to ${formatPercent(N.cutMax, 0, 'en')} off net unsecured debt. See your monthly payment.`,
    h1: 'Fresh Start Fund Korea 2026: principal cut and monthly payment',
    intro: (h) => `Self-employed people and small businesses that ran into debt after COVID-19 can spread repayments through the Fresh Start Fund and, at ${h.num(J)}+ days overdue, may have ${p0(h, N.cutMin)} to ${p0(h, N.cutMax)} of their net unsecured principal written off. The announced deadline is ${h.date(N.deadline)}.`,
    resume: (h) => `The Fresh Start Fund (Saechulbal Gigeum, 새출발기금) is a government debt adjustment programme for the self-employed and small businesses, run by the Korea Asset Management Corporation (KAMCO, 한국자산관리공사). Sole proprietors and small-business corporations that operated between ${ym(N.businessFrom, 'en')} and ${ym(N.businessTo, 'en')} can apply, including sole proprietors who have since suspended or closed their business. Debt of up to ${h.won(N.debtMax)} is covered (${h.won(N.securedMax)} secured, ${h.won(N.unsecuredMax)} unsecured). Borrowers ${h.num(J)} or more days overdue can have ${p0(h, N.cutMin)} to ${p0(h, N.cutMax)} of their net debt cut, meaning unsecured debt above the value of their assets; recipients of basic livelihood benefits and other vulnerable or low-income borrowers can get up to ${p0(h, N.cutVulnerableMax)}. Borrowers not yet that far behind get a lower rate and a longer term instead. Repayment runs up to ${h.num(N.yearsMax)} years (${h.num(N.yearsUnsecured)} for credit loans as a rule). The Fund is a policy programme, not a statute: the cuts are maximums set by KAMCO case by case, not rights. The 2024 announcement set the application deadline at ${h.date(N.deadline)}; check newstartfund.or.kr or 1660-1378 for any extension.`,
    body: (h) => `
<h2>Who the Fresh Start Fund is for</h2>
<p>The Fresh Start Fund was set up to clear the debts that self-employed people and small businesses built up during and after the COVID-19 slowdown. KAMCO runs it, under terms set by the Financial Services Commission and published on the ${h.src('newstart', 'official eligibility page')}. The CCRS ${h.a('wokeuaut', 'personal workout')} is open to any individual debtor; the Fresh Start Fund is built around business debt, with a higher debt ceiling and longer terms.</p>
<ul>
<li><strong>Business period:</strong> a sole proprietorship (gaein saeopja, 개인사업자) or small-business corporation operating at some point between ${ym(N.businessFrom, 'en')} and ${ym(N.businessTo, 'en')}. Sole proprietors whose business is now suspended or closed qualify; closed corporations do not. The window was widened in ${h.src('newstartFsc', 'September 2025')}.</li>
<li><strong>Debt ceiling:</strong> ${h.won(N.debtMax)} in total, with separate limits of ${h.won(N.securedMax)} secured and ${h.won(N.unsecuredMax)} unsecured. Household loans can be adjusted together with business loans.</li>
<li><strong>Arrears:</strong> insolvent borrowers (busil chaju, 부실차주) are ${h.num(J)} or more days overdue; at-risk borrowers (busil uryeo chaju, 부실우려차주) are not yet there but show signs of distress, such as a closed business.</li>
</ul>

<h2>The cut applies to net debt only</h2>
<p>The principal cut does not apply to everything you owe. It applies to <strong>net debt</strong> (sunbuchae, 순부채): your unsecured debt minus the value of your assets, such as property, savings and vehicles. What your assets could pay, you repay in full; only the debt above that is reduced. Secured loans keep their principal and get a new rate and term.</p>
<ul>
<li><strong>Insolvent borrowers:</strong> ${p0(h, N.cutMin)} to ${p0(h, N.cutMax)} of net debt (${h.src('newstartCut', 'FSC announcement on principal cuts')}).</li>
<li><strong>Vulnerable or low-income insolvent borrowers:</strong> basic livelihood recipients, people with severe disabilities and those under the low-income threshold can get up to ${p0(h, N.cutVulnerableMax)}.</li>
<li><strong>At-risk borrowers:</strong> no principal cut; a lower rate and long instalments instead.</li>
</ul>
<p>Read these ranges as ceilings. The official site says the cut, after assets are counted, can be close to nothing, and a June 2026 FSC announcement lowered the minimum cut for borrowers judged well able to repay. The two official sources word it differently, so no specific rate is promised.</p>

<h2>Monthly payments by amount</h2>
<p>The table uses the calculator's own engine for an insolvent borrower with no assets and only unsecured debt. Ordinary cases are spread over the standard ${h.num(N.yearsUnsecured)}-year credit-loan term; the vulnerable column uses the longest term, ${h.num(N.yearsMax)} years. Interest charged after the adjustment is left out.</p>
${h.table(['Unsecured debt', `${p0(h, N.cutMin)} cut, ${h.num(N.yearsUnsecured)} yrs`, `${p0(h, N.cutMax)} cut, ${h.num(N.yearsUnsecured)} yrs`, `Vulnerable ${p0(h, N.cutVulnerableMax)}, ${h.num(N.yearsMax)} yrs`], DETTES.map((d) => [h.won(d), h.won(mens(h, d, N.cutMin, N.yearsUnsecured)), h.won(mens(h, d, N.cutMax, N.yearsUnsecured)), h.won(mens(h, d, N.cutVulnerableMax, N.yearsMax))]), 'Monthly payment, no assets, before interest', ['l', 'r', 'r', 'r'])}
<p>If you own assets, their value is repaid without a cut, so the monthly payment rises. Enter them in the calculator's asset field to see the difference.</p>

<h2>Repayment term and grace period</h2>
<p>Adjusted debt is repaid over up to ${h.num(N.yearsMax)} years. Credit loans are limited to ${h.num(N.yearsUnsecured)} years as a rule, but low-income and vulnerable borrowers can stretch them to ${h.num(N.yearsMax)}. A grace period in which you pay interest only can last up to ${h.num(N.deferMaxYears)} years, less for credit loans. Since March 2026 a borrower who keeps paying on time also sees the rate step down over the years.</p>

<h2>Deadline: ${h.date(N.deadline)}</h2>
<p>In September 2024 the government extended the application window to ${h.date(N.deadline)}. As of 24 December 2026 we found no later extension in the Financial Services Commission’s press releases or on the fund’s official site. ${h.today > N.deadline ? 'The announced deadline has passed: check newstartfund.or.kr or the call centre (1660-1378) to see whether applications are still taken. If they are not, the CCRS schemes and the courts remain open.' : 'With the date this close, check newstartfund.or.kr or the call centre (1660-1378) now if you think you qualify. After the deadline, the CCRS schemes and the courts remain open.'}</p>

<h2>How to apply</h2>
<ol>
<li>Log in to newstartfund.or.kr, verify your identity and pull up your debts. If you cannot apply online, visit a KAMCO regional office or a walk-in desk.</li>
<li>Submit proof of your business and of your income and assets.</li>
<li>KAMCO reviews your capacity to pay and offers a plan with the cut, the rate and the term.</li>
<li>If you accept and sign, you start paying the adjusted amount. If you stop paying as agreed, the adjustment can be cancelled.</li>
</ol>
<p>For insolvent borrowers KAMCO buys the debt from the lender before cutting it, so after signing you pay KAMCO and the original lender's collection ends. The fact that you went through a debt adjustment stays on your credit record for a period.</p>

<h2>Choosing between the Fund and other routes</h2>
<p>If your business falls outside the eligible window, or the debt has nothing to do with a business, look at the CCRS schemes: the ${h.a('sinsok-chaemu-jojeong', 'fast-track adjustment')}, the pre-workout or the ${h.a('wokeuaut', 'personal workout')}, depending on how late you are; the ${h.a('sinyong-hoebok', 'scheme finder')} compares them. To include private loans or stop a seizure already under way, individual rehabilitation at court is the tool (${h.a('chaemu-jojeong', 'rehabilitation calculator')}; ${h.src('hoesaeng579', 'Debtor Rehabilitation Act, art. 579')}). With almost no income, consider ${h.a('pasan', 'personal bankruptcy')}.</p>

<h2>What the calculator does not do</h2>
<p>The calculator turns your debt, assets, arrears and term into a cut range and a principal payment. It ignores interest after the adjustment, on-time payment rate cuts, debts that mix secured and unsecured parts and how KAMCO values your assets. Only KAMCO decides eligibility and the cut. This site is not a law firm and gives no advice on individual cases.</p>`,
    faqs: (h) => [
      { q: 'How much principal does the Fresh Start Fund cut?', a: `Borrowers ${h.num(J)} or more days overdue can have ${p0(h, N.cutMin)} to ${p0(h, N.cutMax)} of their net debt cut, that is unsecured debt above the value of their assets. Vulnerable and low-income borrowers can get up to ${p0(h, N.cutVulnerableMax)}. Secured loans keep their principal, and borrowers judged well able to repay may get less.` },
      { q: 'When is the Fresh Start Fund application deadline?', a: `A September 2024 government announcement extended it to ${h.date(N.deadline)}. As of 24 December 2026 we found no later extension in the regulator’s press releases or on the official website. ${h.today > N.deadline ? 'The announced date has passed, so check on newstartfund.or.kr or by calling 1660-1378 whether applications are still taken.' : 'Because the date is close, confirm it on newstartfund.or.kr or by calling 1660-1378 before relying on it.'}` },
      { q: 'Can I use the Fresh Start Fund if my business has closed?', a: `Yes, if you ran a sole proprietorship at some point between ${ym(N.businessFrom, 'en')} and ${ym(N.businessTo, 'en')}, a suspended or closed business still qualifies. Closed corporations are excluded. Total debt up to ${h.won(N.debtMax)} is covered, within ${h.won(N.securedMax)} secured and ${h.won(N.unsecuredMax)} unsecured.` },
      { q: 'How long can Fresh Start Fund repayments last?', a: `Up to ${h.num(N.yearsMax)} years. Credit loans are limited to ${h.num(N.yearsUnsecured)} years as a rule, though low-income and vulnerable borrowers can spread them over ${h.num(N.yearsMax)}. An interest-only grace period of up to ${h.num(N.deferMaxYears)} years is possible, shorter for credit loans. KAMCO fixes the actual term in your plan after reviewing your income.` },
      { q: 'Fresh Start Fund or personal workout: what is the difference?', a: `The Fresh Start Fund is run by KAMCO for people who operated a business in the eligible window, with a ${h.won(N.debtMax)} ceiling and terms of up to ${h.num(N.yearsMax)} years. The personal workout is run by the Credit Counseling and Recovery Service for any individual, waives all interest and can cut principal, but over a shorter term.` },
    ],
  },
});
