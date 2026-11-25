/**
 * 교통사고 합의금 : barème de l'assureur (자동차보험 표준약관 별표 1, 2026. 8. 28. 개정) : 부상 위자료 par 상해급수,
 * 휴업손해 85 %, 과실상계 ; 형사 : 교통사고처리 특례법 제3조 (12대 중과실), 제4조 (종합보험). Chiffres : P.accident, P.traffic.
 */
import { defineGuide } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan, formatWon, formatPercent } from '../../lib/format';

const A = P.accident;
const G = A.injuryConsolation;
const MINOR = G[A.minorGradesFrom - 1];
const SPEED = P.traffic.speedBands[0].upTo;
/** Cas du tableau : grade, perte mensuelle, jours d'arrêt, faute de la victime (%). */
const CAS: Array<[number, number, number, number]> = [[1, 3_000_000, 180, 0], [5, 3_000_000, 60, 10], [9, 2_500_000, 30, 20], [12, 3_000_000, 14, 0], [12, 3_000_000, 14, 30], [14, 2_500_000, 7, 20]];

export default defineGuide({
  id: 'gyotong-sago-hapuigeum',
  group: 'route',
  order: 4,
  mini: 'sago',
  related: ['eumju-unjeon-beolgeum', 'beomchikgeum', 'minsa-sosong', 'byeonhosa-biyong'],
  sources: ['fssYakgwan', 'gyoteuk3', 'gyoteuk4', 'doro148'],
  ko: {
    slug: 'gyotong-sago-hapuigeum',
    nav: '교통사고 합의금',
    card: '보험사가 약관으로 주는 위자료와 휴업손해를 상해급수와 과실 비율로 계산합니다.',
    title: `교통사고 합의금 2026: 12급 위자료 ${formatMan(MINOR, 'ko')}, 약관 기준 계산`,
    description: `교통사고 합의금 2026: 자동차보험 표준약관 기준 부상 위자료는 1급 ${formatMan(G[0], 'ko')}부터 ${G.length}급 ${formatMan(G[G.length - 1], 'ko')}까지, 휴업손해는 소득 감소의 ${formatPercent(A.lostIncomeShare, 0, 'ko')}입니다. 과실 비율까지 계산합니다.`,
    h1: '교통사고 합의금 2026: 보험 약관 기준 위자료와 휴업손해',
    intro: (h) => `보험사가 제시하는 교통사고 합의금은 자동차보험 표준약관의 별표로 정해집니다. 가장 흔한 12급 염좌라면 부상 위자료는 ${h.man(MINOR)}이고, 일을 못 한 날의 소득 감소분은 ${h.pct(A.lostIncomeShare, 0)}만 인정됩니다.`,
    resume: (h) => {
      const r = h.M.indemnite(12, 3_000_000, 14, 20);
      return `교통사고 합의금은 보통 가해자의 자동차보험사가 피해자에게 주는 대인배상금을 말합니다. 보험사는 금융감독원의 자동차보험 표준약관(${h.date(h.P.sources.fssYakgwan.published)} 공고된 개정본, 지급기준은 별표 1)에 따라 계산합니다. 부상 위자료는 상해급수에 따라 1급 ${h.man(G[0])}부터 14급 ${h.man(G[G.length - 1])}까지 정해져 있고, 휴업손해는 증명된 실제 소득 감소액의 ${h.pct(A.lostIncomeShare, 0)}입니다. 피해자에게도 과실이 있으면 그 비율만큼 깎입니다(과실상계). 예를 들어 월 소득 ${h.man(3_000_000)}인 직장인이 12급 부상으로 14일을 쉬고 과실이 20%라면 위자료와 휴업손해 합계는 ${h.won(r.net)}입니다. 여기에 치료비, 후유장애 손해, 향후치료비가 따로 더해집니다. 이 금액은 보험사의 지급기준일 뿐 법원이 소송에서 인정할 금액과 다르며, 형사처벌을 줄이려고 가해자가 개인적으로 주는 형사합의금과도 다른 돈입니다. 형사합의금에는 정해진 기준이 없습니다(교통사고처리 특례법 제3조, 제4조).`;
    },
    body: (h) => {
      const r0 = h.M.indemnite(12, 0, 0, 0);
      return `
<h2>보험 합의금과 형사합의금은 다른 돈입니다</h2>
<p>교통사고 뒤 듣게 되는 "합의금"은 두 가지입니다.</p>
<ul>
<li><strong>민사 합의금(보험 합의금):</strong> 가해 차량의 보험사가 피해자의 손해를 배상하는 돈입니다. 보험사는 ${h.src('fssYakgwan', '자동차보험 표준약관')}의 지급기준으로 금액을 정합니다. 이 페이지의 계산기가 다루는 것이 이 돈입니다.</li>
<li><strong>형사합의금:</strong> 가해 운전자가 형사처벌을 줄이기 위해 피해자에게 개인적으로 주는 돈입니다. 법이 정한 기준표가 없고, 피해 정도와 양측 사정에 따라 당사자가 정합니다. 운전자보험의 교통사고처리지원금이 이 돈을 대신 내 주는 경우가 많습니다.</li>
</ul>
<p>형사합의가 필요한지는 사고 유형에 달려 있습니다. 아래 "형사합의가 필요한 사고" 부분을 먼저 확인하십시오.</p>

<h2>교통사고 합의금은 어떻게 정해지나: 위자료, 휴업손해, 과실상계</h2>
<p>대인배상 금액은 크게 적극손해(치료비 등), 위자료, 휴업손해, 후유장애 손해로 나뉩니다. 이 가운데 위자료와 휴업손해는 약관 별표 1의 공식으로 정해집니다.</p>
<h3>부상 위자료: 상해급수별 정액</h3>
<p>보험사는 진단명을 자동차손해배상 보장법 시행령의 상해급수(1~${h.num(G.length)}급)에 맞춘 뒤 급수별 정액을 줍니다. 목·허리 염좌나 단순 타박상은 대부분 ${h.num(A.minorGradesFrom)}~${h.num(G.length)}급입니다.</p>
${h.table(['상해급수', '부상 위자료', '상해급수', '부상 위자료'], Array.from({ length: Math.ceil(G.length / 2) }, (_, i) => [`${i + 1}급`, h.man(G[i]), `${i + 1 + Math.ceil(G.length / 2)}급`, h.man(G[i + Math.ceil(G.length / 2)])]), '자동차보험 표준약관 별표 1, 부상 위자료', ['l', 'r', 'l', 'r'])}
<h3>휴업손해: 소득 감소액의 ${h.pct(A.lostIncomeShare, 0)}</h3>
<p>사고로 일을 못 한 기간의 소득 감소는 실제 감소액의 ${h.pct(A.lostIncomeShare, 0)}만 인정합니다. 월 소득은 원천징수영수증, 소득금액증명원 같은 공적 자료로 증명해야 하며, 계산기는 월 소득을 ${h.num(A.daysPerMonth)}일로 나눠 하루치를 구합니다. 소득을 증명하기 어려운 주부나 무직자에게는 약관이 따로 정한 기준이 적용되므로 결과가 다릅니다.</p>
<h3>과실상계: 피해자 과실만큼 감액</h3>
<p>피해자에게도 과실이 있으면 손해액 전체에서 그 비율만큼 뺍니다. 과실 비율은 보험사들이 손해보험협회의 과실비율 인정기준으로 정하고, 다툼이 있으면 과실비율분쟁심의위원회나 소송으로 다툽니다. 과실상계 뒤 남은 금액이 치료비보다 적으면 책임보험(대인배상Ⅰ) 범위에서는 치료비를 보장하는 규정이 있습니다.</p>

<h2>사례별 계산</h2>
${h.table(['상해급수', '월 소득', '쉰 날', '내 과실', '위자료', '휴업손해', '과실상계 후'], CAS.map(([g, p, j, f]) => {
  const r = h.M.indemnite(g, p, j, f);
  return [`${g}급`, h.man(p), `${h.num(j)}일`, `${h.num(f)}%`, h.won(r.solatium), h.won(r.travail), h.won(r.net)];
}), '치료비, 후유장애, 향후치료비 제외. 계산기와 같은 엔진으로 계산했습니다.', ['l', 'r', 'r', 'r', 'r', 'r', 'r'])}
<p>소득이 없고 바로 일상생활로 돌아간 12급 부상자라면 보험사 기준으로 받는 위자료는 ${h.won(r0.net)}입니다. 실제 합의 제시액이 이보다 큰 것은 대개 치료비와 향후치료비가 함께 들어가기 때문입니다.</p>

<h2>경상환자 치료 기간: ${h.num(A.minorWeeks)}주와 ${h.num(A.reviewWeeks)}주</h2>
<p>${h.num(A.minorGradesFrom)}~${h.num(G.length)}급 경상환자의 치료비는 원칙적으로 ${h.num(A.minorWeeks)}주까지 보장되고, 그 뒤에는 진단서에 적힌 치료 기간 안에서 보장됩니다. 현행 약관과 자동차손해배상 보장법 시행령 제11조의2, 제11조의3에 따라 ${h.num(A.reviewWeeks)}주를 넘겨 치료하려면 자동차손해배상진흥원의 심사 등을 거쳐야 합니다. 또 경상환자 본인에게 과실이 있으면 책임보험 한도를 넘는 치료비 중 본인 과실 몫은 본인 보험으로 처리될 수 있습니다.</p>

<h2>사망 사고: 위자료와 장례비</h2>
${h.table(['구분', '약관 기준 금액'], [
  ['사망 위자료 (65세 미만)', h.man(A.deathUnder65)],
  ['사망 위자료 (65세 이상)', h.man(A.death65)],
  ['장례비', h.man(A.funeral)],
], '자동차보험 표준약관 별표 1. 상실수익액은 나이와 소득으로 따로 계산합니다.', ['l', 'r'])}
<p>후유장애가 남으면 노동능력상실률에 따라 장애 위자료와 상실수익액이 더해집니다. 이 부분은 사람마다 계산이 크게 달라 계산기에 넣지 않았습니다.</p>

<h2>약관 기준과 법원 판결은 다릅니다</h2>
<p>표준약관은 보험사가 소송 없이 지급할 때 쓰는 기준입니다. 법원은 약관에 매이지 않고 사고 경위, 피해 정도, 나이를 보고 위자료를 정하기 때문에, 특히 중상이나 후유장애가 있는 사건에서는 판결 금액이 약관보다 큰 경우가 많습니다. 휴업손해도 법원은 원칙적으로 소득 감소 전액을 인정합니다. 반면 소송에는 시간과 ${h.a('byeonhosa-biyong', '변호사 비용')}, ${h.a('minsa-sosong', '소송비용')}이 들고, 손해배상청구권에는 소멸시효가 있습니다(민법 제766조). 경상이라면 약관 기준 합의가 현실적인 경우가 많고, 중상이라면 합의서에 서명하기 전에 소송 기준 금액과 비교해 보는 것이 좋습니다.</p>

<h2>형사합의가 필요한 사고: 12대 중과실</h2>
<p>교통사고로 사람을 다치게 하면 업무상과실치상죄가 됩니다(${h.src('gyoteuk3', '교통사고처리 특례법 제3조 제1항')}). 하지만 가해 차량이 종합보험에 가입돼 있으면 원칙적으로 공소를 제기할 수 없고(${h.src('gyoteuk4', '같은 법 제4조')}), 종합보험이 없어도 피해자가 처벌을 원하지 않으면 처벌할 수 없습니다(반의사불벌, 제3조 제2항). 이 경우에는 형사합의가 필요 없습니다. 다음 경우에는 보험이나 피해자의 의사와 관계없이 형사처벌 대상이 되므로 형사합의가 양형에 영향을 줍니다.</p>
<ol>
<li>신호·지시 위반</li>
<li>중앙선 침범, 고속도로 횡단·유턴·후진</li>
<li>제한속도를 시속 ${h.num(SPEED)}km 넘은 과속</li>
<li>앞지르기 방법·금지 위반, 끼어들기 금지 위반</li>
<li>철길 건널목 통과방법 위반</li>
<li>횡단보도 보행자 보호의무 위반</li>
<li>무면허 운전</li>
<li>음주·약물 운전 (${h.a('eumju-unjeon-beolgeum', '음주운전 처벌 기준')})</li>
<li>보도 침범</li>
<li>승객 추락 방지의무 위반</li>
<li>어린이보호구역에서 어린이를 다치게 한 경우</li>
<li>화물 떨어짐 방지 조치 위반</li>
</ol>
<p>이 밖에 사고 후 도주하거나 피해자를 유기한 경우, 음주측정을 거부·방해한 경우, 피해자가 생명이 위험하거나 불구·불치의 중상해를 입은 경우, 피해자가 사망한 경우에도 보험 특례가 적용되지 않습니다. 형사합의가 되지 않으면 가해자는 법원에 공탁할 수 있고, 2022년 12월부터는 피해자의 인적사항을 몰라도 형사공탁이 가능합니다(공탁법 제5조의2). 형사합의서에는 받은 돈이 민사 손해배상금에서 빠지는지 여부를 분명히 적어 두는 것이 안전합니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<p>계산기는 약관 별표 1의 부상 위자료와 휴업손해를 상해급수, 소득, 쉰 날수, 과실 비율로 계산합니다. 치료비, 후유장애 손해, 향후치료비, 차량 수리비, 형사합의금은 계산하지 않고, 법원이 인정할 금액을 예측하지도 않습니다. 형사합의금은 기준이 없는 금액이므로 어떤 숫자도 제시하지 않습니다. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 자문을 하지 않습니다.</p>`;
    },
    faqs: (h) => {
      const r = h.M.indemnite(12, 0, 0, 0);
      const r2 = h.M.indemnite(12, 3_000_000, 14, 0);
      return [
        { q: '교통사고 12급 합의금은 보통 얼마인가요?', a: `자동차보험 표준약관 기준 12급 부상 위자료는 ${h.won(r.net)}입니다. 월 소득 ${h.man(3_000_000)}인 사람이 14일을 쉬었다면 휴업손해(소득 감소의 ${h.pct(A.lostIncomeShare, 0)})를 더해 ${h.won(r2.net)}이 되고, 여기에 치료비와 향후치료비가 붙습니다. 과실이 있으면 그 비율만큼 줄어듭니다. 상해급수는 보험사가 진단명을 보고 정합니다.` },
        { q: '교통사고 형사합의금도 정해진 기준이 있나요?', a: `없습니다. 형사합의금은 가해자가 처벌을 줄이려고 피해자에게 주는 돈으로, 금액은 당사자가 정합니다. 종합보험에 가입한 차량의 단순 부상 사고는 원칙적으로 처벌되지 않아 형사합의가 필요 없고, 12대 중과실·중상해·사망·도주 사고일 때 문제가 됩니다(교통사고처리 특례법 제3조, 제4조).` },
        { q: '교통사고 휴업손해는 월급 전부를 받을 수 있나요?', a: `보험사 약관 기준으로는 증명된 실제 소득 감소액의 ${h.pct(A.lostIncomeShare, 0)}만 받습니다. 소득은 원천징수영수증이나 소득금액증명으로 증명합니다. 소송으로 가면 법원은 원칙적으로 감소액 전부를 인정하지만, 시간과 비용이 듭니다. 주부나 무직자처럼 소득 증명이 어려운 사람은 약관의 별도 기준이 적용되고, 과실이 있으면 휴업손해도 그 비율만큼 줄어듭니다.` },
        { q: '교통사고 경상환자는 몇 주까지 치료받을 수 있나요?', a: `${h.num(A.minorGradesFrom)}~${h.num(G.length)}급 경상환자는 ${h.num(A.minorWeeks)}주까지는 그대로 보장되고, 그 뒤에는 진단서의 치료 기간 안에서 보장됩니다. ${h.num(A.reviewWeeks)}주를 넘기려면 자동차손해배상진흥원 심사 등을 거쳐야 합니다(자동차손해배상 보장법 시행령 제11조의2·제11조의3). 그 전에 치료를 끝내야 한다는 뜻은 아니며, 기간을 넘는 치료비는 심사 결과에 따라 보장 여부가 정해집니다.` },
        { q: '교통사고 합의금 제시액이 적으면 어떻게 하나요?', a: `보험사 제시액은 약관 기준이므로, 과실 비율이 맞는지, 휴업손해와 향후치료비가 빠지지 않았는지 먼저 확인합니다. 과실 비율은 과실비율분쟁심의위원회에 심의를 청구할 수 있고, 금액이 크면 소송으로 법원 기준 배상을 구할 수 있습니다. 합의서에 서명하면 다시 다투기 어렵습니다.` },
      ];
    },
  },
  en: {
    slug: 'car-accident-settlement',
    nav: 'Car accident settlement',
    card: 'Estimate what a Korean motor insurer pays for an injury: solatium by grade, lost income, minus your share of fault.',
    title: 'Car accident settlement Korea 2026: insurer scale by grade',
    description: `Car accident settlement in Korea 2026: standard insurer terms pay injury solatium of ${formatWon(G[G.length - 1], 'en')} to ${formatWon(G[0], 'en')} by grade, plus ${formatPercent(A.lostIncomeShare, 0, 'en')} of lost income, less your fault.`,
    h1: 'Car accident settlement in Korea 2026: the insurer’s scale',
    intro: (h) => `What a Korean motor insurer offers as a car accident settlement is set by the standard insurance terms. For the most common grade 12 sprain, the injury solatium is ${h.won(MINOR)}, and lost earnings are paid at ${h.pct(A.lostIncomeShare, 0)} of the proven loss.`,
    resume: (h) => {
      const r = h.M.indemnite(12, 3_000_000, 14, 20);
      return `A car accident settlement (gyotong sago hapuigeum, 교통사고 합의금) usually means the compensation the at-fault driver's motor insurer pays the injured person. Insurers calculate it from the standard motor insurance terms (pyojun yakgwan, 표준약관) published by the Financial Supervisory Service, in the version published on ${h.date(h.P.sources.fssYakgwan.published)}, whose payout scale is table 1. Injury solatium, a fixed sum for pain and suffering, runs from ${h.won(G[0])} for grade 1 down to ${h.won(G[G.length - 1])} for grade ${h.num(G.length)}; lost earnings are paid at ${h.pct(A.lostIncomeShare, 0)} of the proven loss; and the total is cut by the victim's own share of fault. A worker earning ${h.won(3_000_000)} a month with a grade 12 injury, 14 days off and 20% fault gets ${h.won(r.net)} for those two items, before medical costs, permanent disability and future treatment. This is the insurer's scale, not what a Korean court would award. It is also separate from a criminal settlement (hyeongsa hapui, 형사합의), the private payment a driver makes to reduce a sentence, which has no official scale at all (Act on Special Cases Concerning Traffic Accidents, articles 3 and 4).`;
    },
    body: (h) => {
      const r0 = h.M.indemnite(12, 0, 0, 0);
      return `
<h2>Two different settlements</h2>
<ul>
<li><strong>Civil (insurance) settlement:</strong> the at-fault vehicle's insurer compensates your loss, using the payout scale in the ${h.src('fssYakgwan', 'standard motor insurance terms')}. This is what the calculator covers.</li>
<li><strong>Criminal settlement:</strong> money the driver personally pays you so the court treats them more leniently. No law sets an amount; it is negotiated. Driver's insurance policies often include a "traffic accident handling" benefit that pays it on the driver's behalf.</li>
</ul>
<p>Whether a criminal settlement matters at all depends on the type of accident, explained further down.</p>

<h2>How a car accident settlement in Korea is calculated: solatium, lost income, fault</h2>
<p>Bodily injury compensation is made up of medical and other direct costs, solatium (wijaryo, 위자료), lost income (hyueop sonhae, 휴업손해) and, where relevant, permanent disability loss. Solatium and lost income follow fixed formulas in table 1 of the terms.</p>
<h3>Injury solatium by grade</h3>
<p>The insurer matches your diagnosis to one of ${h.num(G.length)} injury grades (sanghae geupsu, 상해급수) defined in the Enforcement Decree of the Compulsory Motor Vehicle Liability Security Act, then pays the fixed sum for that grade. Neck or back sprains and simple bruises are nearly always grades ${h.num(A.minorGradesFrom)} to ${h.num(G.length)}.</p>
${h.table(['Grade', 'Solatium', 'Grade', 'Solatium'], Array.from({ length: Math.ceil(G.length / 2) }, (_, i) => [h.num(i + 1), h.won(G[i]), h.num(i + 1 + Math.ceil(G.length / 2)), h.won(G[i + Math.ceil(G.length / 2)])]), 'Standard motor insurance terms, table 1, injury solatium', ['l', 'r', 'l', 'r'])}
<h3>Lost income at ${h.pct(A.lostIncomeShare, 0)}</h3>
<p>Income lost while you could not work is paid at ${h.pct(A.lostIncomeShare, 0)} of the actual loss. You prove income with official records such as a tax withholding statement or an income certificate from the tax office; the calculator divides monthly income by ${h.num(A.daysPerMonth)} to get a daily figure. Homemakers and people without provable income are assessed under separate rules in the terms, so results differ for them.</p>
<h3>Reduction for your own fault</h3>
<p>If you were partly to blame, your total loss is cut by that percentage (gwasil sanggye, 과실상계). Insurers set fault ratios using the General Insurance Association's fault guidelines; a disputed ratio can go to the fault ratio dispute committee or to court. Where the reduced figure falls below your medical costs, the compulsory cover (daein baesang I, 대인배상Ⅰ) still pays medical costs within its limit.</p>

<h2>Worked examples</h2>
${h.table(['Grade', 'Monthly income', 'Days off', 'Your fault', 'Solatium', 'Lost income', 'After fault'], CAS.map(([g, p, j, f]) => {
  const r = h.M.indemnite(g, p, j, f);
  return [h.num(g), h.won(p), h.num(j), `${h.num(f)}%`, h.won(r.solatium), h.won(r.travail), h.won(r.net)];
}), 'Excludes medical costs, permanent disability and future treatment. Same engine as the calculator.', ['l', 'r', 'r', 'r', 'r', 'r', 'r'])}
<p>A grade 12 victim with no income who was back to normal straight away gets ${h.won(r0.net)} in solatium on the insurer's scale. When an offer is much larger, the difference is usually medical and future treatment costs.</p>

<h2>Minor injuries: the ${h.num(A.minorWeeks)}-week and ${h.num(A.reviewWeeks)}-week limits</h2>
<p>For grades ${h.num(A.minorGradesFrom)} to ${h.num(G.length)}, treatment is covered for ${h.num(A.minorWeeks)} weeks, then within the period written on a medical certificate. Under the current terms and articles 11-2 and 11-3 of the Enforcement Decree, treatment beyond ${h.num(A.reviewWeeks)} weeks requires a review by the Korea Automobile Insurance Compensation Service (자동차손해배상진흥원) or a similar body. If a minor-injury victim was partly at fault, the share of medical costs above the compulsory limit that matches their own fault can be charged to their own insurance.</p>

<h2>Fatal accidents</h2>
${h.table(['Item', 'Standard terms'], [
  ['Death solatium, victim under 65', h.won(A.deathUnder65)],
  ['Death solatium, victim 65 or over', h.won(A.death65)],
  ['Funeral costs', h.won(A.funeral)],
], 'Standard motor insurance terms, table 1. Lost future earnings are calculated separately from age and income.', ['l', 'r'])}
<p>Permanent disability adds a disability solatium and lost earning capacity based on the percentage of working capacity lost. That calculation varies too much from person to person to put in the calculator.</p>

<h2>The insurer's scale is not what a court awards</h2>
<p>The standard terms are what insurers pay without a lawsuit. Courts are not bound by them: judges set solatium from the circumstances, the severity of the injury and the victim's age, and in serious injury or disability cases a judgment is often well above the insurer's scale. Courts also normally award the full lost income, not ${h.pct(A.lostIncomeShare, 0)}. A lawsuit costs time, ${h.a('byeonhosa-biyong', 'lawyer fees')} and ${h.a('minsa-sosong', 'court costs')}, and damages claims are subject to a limitation period (Civil Act, article 766). For a minor injury, settling on the insurer's scale is usually realistic; for a serious one, compare with what a court would award before signing.</p>

<h2>When a criminal settlement matters: the 12 serious violations</h2>
<p>Injuring someone while driving is a negligence offence (${h.src('gyoteuk3', 'Act on Special Cases Concerning Traffic Accidents, art. 3(1)')}). But if the driver has comprehensive insurance, the case generally cannot be prosecuted (${h.src('gyoteuk4', 'art. 4')}), and even without it, the driver cannot be punished against the victim's wishes (art. 3(2)). In those cases no criminal settlement is needed. Prosecution goes ahead regardless of insurance or the victim's wishes, so a criminal settlement can affect the sentence, when the accident involved one of these 12 violations:</p>
<ol>
<li>Running a signal or ignoring an instruction</li>
<li>Crossing the centre line, or crossing, U-turning or reversing on a motorway</li>
<li>Speeding more than ${h.num(SPEED)} km/h over the limit</li>
<li>Illegal overtaking or cutting in</li>
<li>Breaking the rules at a level crossing</li>
<li>Failing to protect pedestrians on a crossing</li>
<li>Driving without a licence</li>
<li>Drink or drug driving (see ${h.a('eumju-unjeon-beolgeum', 'drink-driving penalties')})</li>
<li>Driving onto the pavement</li>
<li>Failing to prevent passengers from falling out</li>
<li>Injuring a child in a school zone</li>
<li>Failing to secure a load</li>
</ol>
<p>The insurance protection also does not apply after a hit-and-run or abandoning the victim, refusing or obstructing a breath test, an injury that endangers life or leaves a permanent disability, or a death. If no criminal settlement is reached, the driver can deposit money with the court; since December 2022 this criminal deposit (hyeongsa gongtak, 형사공탁) is possible even without the victim's personal details (Deposit Act, article 5-2). A criminal settlement agreement should state clearly whether the money is deducted from the civil compensation.</p>

<h2>What this calculator does not do</h2>
<p>It applies table 1 of the standard terms to your injury grade, income, days off work and share of fault. It does not cover medical costs, permanent disability, future treatment, vehicle repairs or any criminal settlement, and it does not predict what a court would award. Because a criminal settlement has no legal scale, the site gives no figure for it. This site is not a law firm and does not advise on individual cases.</p>`;
    },
    faqs: (h) => {
      const r = h.M.indemnite(12, 0, 0, 0);
      const r2 = h.M.indemnite(12, 3_000_000, 14, 0);
      return [
        { q: 'How much is a grade 12 car accident settlement in Korea?', a: `On the standard insurance terms, grade 12 injury solatium is ${h.won(r.net)}. Someone earning ${h.won(3_000_000)} a month who took 14 days off gets ${h.won(r2.net)} once lost income at ${h.pct(A.lostIncomeShare, 0)} is added, plus medical and future treatment costs. Any fault on your side reduces it.` },
        { q: 'Is there an official scale for a criminal settlement after a car accident?', a: `No. A criminal settlement is what the driver pays you to reduce their sentence, and the amount is negotiated. A simple injury caused by a comprehensively insured car generally cannot be prosecuted, so none is needed; it matters for the 12 serious violations, grave injuries, deaths and hit-and-runs (articles 3 and 4 of the special Act).` },
        { q: 'Does car insurance pay my full salary while I am off work?', a: `On the insurer's scale, no: lost income is paid at ${h.pct(A.lostIncomeShare, 0)} of the proven loss, shown by a tax withholding statement or income certificate. A Korean court usually awards the full loss, but a lawsuit takes time and money. Any fault on your side reduces lost income by the same percentage.` },
        { q: 'How long can a minor car accident injury be treated on insurance?', a: `For grades ${h.num(A.minorGradesFrom)} to ${h.num(G.length)}, treatment is covered for ${h.num(A.minorWeeks)} weeks, then within the period on a medical certificate. Going beyond ${h.num(A.reviewWeeks)} weeks needs a review by the Korea Automobile Insurance Compensation Service (Enforcement Decree, articles 11-2 and 11-3). Treatment need not stop at that point; coverage beyond it depends on the review.` },
      ];
    },
  },
});
