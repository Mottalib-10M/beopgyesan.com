/**
 * 음주운전 : peine légale (도로교통법 제148조의2 : tranches, récidive dans les 10 ans, refus du test),
 * sort du permis (시행규칙 별표28) et 결격기간 (제82조②). Peine légale seulement, jamais le 양형.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan, formatDecimal } from '../../lib/format';
import { peine, article } from '../../lib/minis/eumju';

const D = P.traffic.dui;
const B = D.bands;
const ba = (x: number, l: 'ko' | 'en') => formatDecimal(x, 3, l);

/** Cas du tableau : [alcoolémie, récidive, refus]. */
const CASES: Array<[number, boolean, boolean]> = [[0.05, false, false], [0.1, false, false], [0.25, false, false], [0, false, true], [0.05, true, false], [0.25, true, false], [0, true, true]];
const situation = (h: Helpers, [bac, rec, ref]: [number, boolean, boolean]) => {
  const s = ref ? (h.lang === 'en' ? 'Refused or obstructed the test' : '측정 거부·방해') : `${ba(bac, h.lang)}%`;
  return rec ? `${s} (${h.lang === 'en' ? 'repeat' : '재범'})` : s;
};
const ligne = (h: Helpers, c: [number, boolean, boolean]) => {
  const r = h.M.alcool(c[0], c[1], c[2]);
  const permis = r.permis === 'revocation' ? (h.lang === 'en' ? 'Revoked' : '취소') : (h.lang === 'en' ? `Suspended, ${h.num(D.suspensionPoints)} points` : `정지 (벌점 ${h.num(D.suspensionPoints)}점)`);
  return [situation(h, c), peine(r, h.lang), article(r, c[1], h.lang), permis];
};

export default defineGuide({
  id: 'eumju-unjeon-beolgeum',
  group: 'route',
  order: 3,
  mini: 'eumju',
  related: ['beomchikgeum', 'gyotong-sago-hapuigeum', 'jiphaeng-yuye', 'gwataeryo'],
  sources: ['doro148', 'doro82', 'doro93'],
  ko: {
    slug: 'eumju-unjeon-beolgeum',
    nav: '음주운전 처벌',
    card: '혈중알코올농도와 재범 여부로 음주운전 법정형과 면허 처분을 확인합니다.',
    title: `음주운전 벌금 2026: 혈중알코올농도별 처벌 계산`,
    description: `음주운전 벌금 2026: 혈중알코올농도 ${ba(B.b03.upTo, 'ko')}%·${ba(B.b08.upTo, 'ko')}% 구간별 징역·벌금 법정형, ${D.repeatYears}년 안 재범과 측정거부 처벌, 면허취소와 결격기간을 도로교통법대로 보여 줍니다.`,
    h1: '음주운전 벌금 2026: 구간별 법정형과 면허 처분',
    intro: (h) => `혈중알코올농도 ${ba(D.threshold, 'ko')}% 이상이면 음주운전으로 형사처벌을 받습니다. 처음 적발된 ${ba(D.threshold, 'ko')}~${ba(B.b03.upTo, 'ko')}% 구간은 징역 ${h.num(B.b03.prisonMax)}년 이하 또는 벌금 ${h.man(B.b03.fineMax)} 이하이고, 농도가 높거나 재범이면 형이 무거워집니다.`,
    resume: (h) => `음주운전은 혈중알코올농도 ${ba(D.threshold, 'ko')}% 이상인 상태로 자동차 등을 운전하는 범죄로, ${h.src('doro148', '도로교통법 제148조의2')}가 처벌을 정합니다. 처음 적발된 경우 ${ba(D.threshold, 'ko')}% 이상 ${ba(B.b03.upTo, 'ko')}% 미만은 ${peine(h.M.alcool(0.05, false), 'ko')}, ${ba(B.b03.upTo, 'ko')}% 이상 ${ba(B.b08.upTo, 'ko')}% 미만은 ${peine(h.M.alcool(0.1, false), 'ko')}, ${ba(B.b08.upTo, 'ko')}% 이상은 ${peine(h.M.alcool(0.25, false), 'ko')}입니다. 음주측정을 거부하거나 방해하면 ${peine(h.M.alcool(0, false, true), 'ko')}입니다. 음주운전 등으로 벌금 이상의 형이 확정된 날부터 ${h.num(D.repeatYears)}년 안에 다시 위반하면 같은 조 제1항이 적용되어 하한과 상한이 모두 올라갑니다. 이 금액과 기간은 법이 정한 범위(법정형)이며, 실제 형량은 판사가 사건마다 이 범위 안에서 정합니다. 형사처벌과 별도로 면허 처분도 나옵니다. ${ba(B.b03.upTo, 'ko')}% 미만이면 면허정지와 벌점 ${h.num(D.suspensionPoints)}점, ${ba(D.revokeAt, 'ko')}% 이상이거나 재범·측정거부·사고가 있으면 면허취소이며, 취소되면 ${h.src('doro82', '제82조')}에 따라 최소 ${h.num(D.disqualify.revoke)}년 동안 다시 면허를 딸 수 없습니다.`,
    body: (h) => `
<h2>혈중알코올농도별 음주운전 벌금과 징역</h2>
<p>도로교통법 제44조는 혈중알코올농도 ${ba(D.threshold, 'ko')}% 이상을 술에 취한 상태로 보고 운전을 금지합니다. 처벌은 ${h.src('doro148', '제148조의2')}가 농도 구간, 재범 여부, 측정 거부 여부에 따라 나누어 정합니다. 아래 표는 계산기와 같은 엔진으로 만든 것입니다.</p>
${h.table(['상황', '법정형', '적용 조항', '면허'], CASES.map((c) => ligne(h, c)), `재범은 음주운전 등으로 벌금 이상의 형이 확정된 날부터 ${h.num(D.repeatYears)}년 안에 다시 위반한 경우입니다.`, ['l', 'l', 'l', 'l'])}
<p>법정형은 법이 허용하는 형의 범위일 뿐 실제 선고형이 아닙니다. 판사는 농도, 운전 거리, 사고 여부, 전력, 반성 정도 등을 보고 이 범위 안에서 징역이나 벌금을 고르고, 징역형에는 집행유예를 붙일 수도 있습니다. 대법원 양형위원회의 양형기준도 참고되지만, 이 페이지는 구체적인 선고 사례나 양형 범위를 제시하지 않습니다. 집행유예의 요건과 효과는 ${h.a('jiphaeng-yuye', '집행유예 기간 계산')}에서 볼 수 있습니다.</p>

<h2>재범: ${h.num(D.repeatYears)}년 안에 다시 걸리면</h2>
<p>제148조의2 제1항은 음주운전이나 측정 거부로 벌금 이상의 형을 선고받아 확정된 날부터 ${h.num(D.repeatYears)}년 안에 다시 음주운전을 하거나 측정을 거부한 사람을 무겁게 처벌합니다. 이 조항은 헌법재판소의 위헌 결정 뒤 기간 제한을 넣어 다시 만들어져 2023년 1월 3일부터 시행되고 있습니다. 재범이면 농도가 낮아도 하한이 생깁니다. 예를 들어 ${ba(D.threshold, 'ko')}% 구간 재범은 ${peine(h.M.alcool(0.05, true), 'ko')}로, 초범의 ${peine(h.M.alcool(0.05, false), 'ko')}보다 훨씬 무겁습니다. 개인형 이동장치(전동킥보드 등)를 운전한 경우는 이 재범 조항에서 빠집니다.</p>

<h2>측정 거부와 측정 방해</h2>
<p>경찰관의 음주측정에 응하지 않으면 실제 농도와 관계없이 ${peine(h.M.alcool(0, false, true), 'ko')}에 처합니다(제148조의2 제2항). 2025년 6월 4일부터는 측정을 피하려고 운전 뒤에 술을 더 마시는 이른바 술타기 같은 음주측정 방해 행위도 같은 형으로 처벌합니다. 측정 거부는 면허취소 사유이기도 하므로, 낮은 농도를 예상해 거부하는 것은 결과적으로 더 불리합니다.</p>

<h2>면허 처분: 정지, 취소, 결격기간</h2>
<p>형사처벌과 별도로 시·도경찰청장이 면허 처분을 합니다(${h.src('doro93', '시행규칙 제91조와 별표28')}). ${ba(D.threshold, 'ko')}% 이상 ${ba(D.revokeAt, 'ko')}% 미만이면 벌점 ${h.num(D.suspensionPoints)}점으로 면허가 정지됩니다. ${ba(D.revokeAt, 'ko')}% 이상, 음주 상태에서 사람을 다치게 하거나 숨지게 한 경우, 음주운전 전력이 있는 사람이 다시 걸린 경우, 측정을 거부한 경우는 면허가 취소됩니다.</p>
<p>면허가 취소되면 ${h.src('doro82', '제82조 제2항')}이 정한 결격기간 동안 다시 면허시험을 볼 수 없습니다.</p>
<ul>
<li>음주운전으로 인한 일반적인 취소: ${h.num(D.disqualify.revoke)}년</li>
<li>음주운전 2회 이상 또는 음주운전으로 교통사고를 낸 경우: ${h.num(D.disqualify.twiceOrAccident)}년 (사고 횟수에 따라 더 길어질 수 있습니다)</li>
<li>음주운전으로 사람을 숨지게 하거나, 사람을 다치게 하고 구호 조치 없이 달아난 경우: ${h.num(D.disqualify.death)}년</li>
</ul>
<p>2024년 10월 25일부터는 음주운전 방지장치 조건부 면허 제도(제80조의2)가 시행되었습니다. 5년 안에 다시 음주운전을 해 면허가 취소된 사람은 결격기간이 끝난 뒤에도 차량에 음주운전 방지장치를 달아야만 운전할 수 있고, 장치를 다는 기간은 결격기간과 같습니다. 적용 범위는 2026년 10월 13일 개정으로 넓어졌습니다.</p>

<h2>사고가 나면 적용되는 법이 달라진다</h2>
<p>음주 상태로 사고를 내 사람을 다치게 하면 교통사고처리특례법의 12대 중과실에 해당하여 종합보험에 들어 있어도 형사처벌을 받습니다. 정상적인 운전이 곤란한 상태에서 사람을 다치게 하거나 숨지게 하면 특정범죄가중처벌법 제5조의11(위험운전치사상)이 적용되어 도로교통법보다 훨씬 무거운 형이 정해져 있습니다. 피해자와의 합의금과 보험 처리는 ${h.a('gyotong-sago-hapuigeum', '교통사고 합의금 계산')}에서 다룹니다.</p>

<h2>약물운전과 기준 미만</h2>
<p>마약이나 일부 의약품의 영향으로 정상 운전이 어려운 상태의 운전도 제148조의2 제5항으로 처벌되며, 2026년 4월 2일부터 형이 높아지고 약물 측정 거부도 처벌 대상이 되었습니다. 혈중알코올농도가 ${ba(D.threshold, 'ko')}% 미만이면 음주운전으로 처벌되지 않지만, 사고를 내면 일반 교통사고 책임은 그대로 집니다.</p>

<h2>절차: 단속부터 판결까지</h2>
<ol>
<li>단속 현장에서 호흡측정을 하고, 결과에 동의하지 않으면 채혈 측정을 요구할 수 있습니다.</li>
<li>경찰 조사 뒤 사건이 검사에게 넘어가고, 벌금형이 적당하다고 보면 검사가 약식명령을 청구합니다.</li>
<li>약식명령에 불복하면 정식재판을 청구할 수 있고, 재범이나 높은 농도는 처음부터 정식 기소되는 경우가 많습니다.</li>
<li>면허 처분은 형사 절차와 별도로 진행되며, 처분에 불복하면 행정심판이나 행정소송을 낼 수 있습니다.</li>
</ol>

<h2>계산기가 하지 않는 것</h2>
<p>이 계산기는 도로교통법 제148조의2의 법정형과 면허 처분 기준만 보여 줍니다. 판사가 실제로 선고할 형, 약식명령 금액, 사고가 난 경우의 특정범죄가중처벌법 적용, 보험 할증, 직장 징계는 계산하지 않습니다. 범칙금과 벌점이 붙는 일반 교통위반은 ${h.a('beomchikgeum', '범칙금과 벌점 계산')}을 보십시오. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 법률 자문을 하지 않습니다.</p>`,
    faqs: (h) => [
      { q: `음주운전 ${ba(D.threshold, 'ko')}%면 처벌이 어떻게 되나요?`, a: `처음 적발이고 ${ba(B.b03.upTo, 'ko')}% 미만이면 도로교통법 제148조의2 제3항 제3호에 따라 ${peine(h.M.alcool(0.05, false), 'ko')}입니다. 면허는 벌점 ${h.num(D.suspensionPoints)}점으로 정지됩니다. 실제 형은 판사가 이 범위 안에서 정하며, 사고를 냈다면 면허가 취소되고 처벌도 무거워집니다. 벌금형도 형사처벌이므로 전과로 남습니다.` },
      { q: '음주측정을 거부하면 더 무겁게 처벌되나요?', a: `측정을 거부하거나 방해하면 실제 농도와 관계없이 ${peine(h.M.alcool(0, false, true), 'ko')}입니다(제148조의2 제2항). 처음 적발된 ${ba(D.threshold, 'ko')}% 구간보다 무겁고, 면허도 취소됩니다. ${h.num(D.repeatYears)}년 안 재범이면 ${peine(h.M.alcool(0, true, true), 'ko')}로 올라갑니다.` },
      { q: '음주운전 두 번째 적발이면 처벌이 어떻게 달라지나요?', a: `앞선 음주운전으로 벌금 이상의 형이 확정된 날부터 ${h.num(D.repeatYears)}년 안이라면 제148조의2 제1항이 적용됩니다. ${ba(B.b08.upTo, 'ko')}% 미만이면 ${peine(h.M.alcool(0.05, true), 'ko')}, ${ba(B.b08.upTo, 'ko')}% 이상이면 ${peine(h.M.alcool(0.25, true), 'ko')}입니다. 농도가 낮아도 면허는 취소됩니다.` },
      { q: '음주운전 면허취소 뒤 언제 다시 면허를 딸 수 있나요?', a: `도로교통법 제82조 제2항의 결격기간이 지나야 합니다. 일반적인 취소는 ${h.num(D.disqualify.revoke)}년, 음주운전 2회 이상이거나 음주 사고를 낸 경우 ${h.num(D.disqualify.twiceOrAccident)}년, 사망 사고나 사상 후 도주는 ${h.num(D.disqualify.death)}년입니다. 재범으로 취소되면 다시 딴 뒤에도 음주운전 방지장치를 달아야 할 수 있습니다. 결격기간 중에는 면허시험 원서를 낼 수 없습니다.` },
      { q: '음주운전 벌금은 실제로 얼마나 나오나요?', a: `법은 범위만 정합니다. 처음 적발된 ${ba(B.b03.upTo, 'ko')}% 이상 ${ba(B.b08.upTo, 'ko')}% 미만이면 벌금 ${h.man(B.b08.fineMin)} 이상 ${h.man(B.b08.fineMax)} 이하이고, 그 안에서 판사나 약식명령이 금액을 정합니다. 농도, 사고 여부, 전력에 따라 달라지므로 특정 금액을 약속할 수 없습니다. 징역형이 선고되면 집행유예가 함께 붙을 수도 있습니다.` },
    ],
  },
  en: {
    slug: 'drink-driving-fine',
    nav: 'Drink-driving',
    card: 'Check the statutory penalty and licence measure for drink-driving in Korea by blood alcohol level.',
    title: 'Drink-driving fine Korea 2026: penalties by blood alcohol',
    description: `Drink-driving fine in Korea 2026: prison and fine ranges by blood alcohol from ${ba(D.threshold, 'en')}%, the ${D.repeatYears}-year repeat rule, test refusal, revocation and waiting periods.`,
    h1: 'Drink-driving fine in Korea 2026: statutory penalties',
    intro: (h) => `From ${ba(D.threshold, 'en')}% blood alcohol, driving in Korea is a crime. A first offence below ${ba(B.b03.upTo, 'en')}% carries up to ${h.num(B.b03.prisonMax)} year in prison or a fine of up to ${h.man(B.b03.fineMax)}; higher levels and repeat offences carry more.`,
    resume: (h) => `Drink-driving (eumju unjeon, 음주운전) in Korea means driving with a blood alcohol concentration of ${ba(D.threshold, 'en')}% or more, and ${h.src('doro148', 'article 148-2 of the Road Traffic Act')} sets the penalty. For a first offence, ${ba(D.threshold, 'en')}% to under ${ba(B.b03.upTo, 'en')}% carries ${peine(h.M.alcool(0.05, false), 'en')}; ${ba(B.b03.upTo, 'en')}% to under ${ba(B.b08.upTo, 'en')}% carries ${peine(h.M.alcool(0.1, false), 'en')}; ${ba(B.b08.upTo, 'en')}% or more carries ${peine(h.M.alcool(0.25, false), 'en')}. Refusing or obstructing the test carries ${peine(h.M.alcool(0, false, true), 'en')}. A new offence within ${h.num(D.repeatYears)} years of a final sentence of a fine or more falls under paragraph 1 of the same article, with higher minimums and maximums. These are statutory ranges: a judge sets the actual sentence within them. Separately, the licence is suspended with ${h.num(D.suspensionPoints)} points below ${ba(D.revokeAt, 'en')}%, and revoked at ${ba(D.revokeAt, 'en')}% or more, on a repeat, a refusal or a crash; after revocation you cannot sit the test again for at least ${h.num(D.disqualify.revoke)} year (${h.src('doro82', 'art. 82')}).`,
    body: (h) => `
<h2>Drink-driving fine and prison in Korea by blood alcohol level</h2>
<p>Article 44 of the Road Traffic Act treats a blood alcohol concentration (BAC) of ${ba(D.threshold, 'en')}% or more as being under the influence and bans driving in that state. ${h.src('doro148', 'Article 148-2')} sets the penalties by BAC band, by whether it is a repeat offence and by whether the driver refused the test. The table is computed by the same engine as the calculator.</p>
${h.table(['Situation', 'Statutory range', 'Provision', 'Licence'], CASES.map((c) => ligne(h, c)), `A repeat offence is one committed within ${h.num(D.repeatYears)} years of a final sentence of a fine or more for drink-driving or refusal.`, ['l', 'l', 'l', 'l'])}
<p>A statutory range (beopjeonghyeong, 법정형) is only the span the law allows, not the sentence you will receive. The judge chooses prison or a fine within it, looking at the BAC, the distance driven, any crash, past convictions and remorse, and may suspend a prison term. The Supreme Court Sentencing Commission's guidelines also play a part, but this page gives no sentencing figures. Suspended sentences are explained on ${h.a('jiphaeng-yuye', 'the suspended sentence page')}.</p>

<h2>Repeat offences within ${h.num(D.repeatYears)} years</h2>
<p>Paragraph 1 of article 148-2 punishes more heavily anyone who drinks and drives, or refuses a test, within ${h.num(D.repeatYears)} years of a final sentence of a fine or more for the same kind of offence. The rule was rewritten with this time limit after a Constitutional Court ruling and took its current form on 3 January 2023. A repeat offence brings a minimum even at a low BAC: at ${ba(D.threshold, 'en')}% a repeat carries ${peine(h.M.alcool(0.05, true), 'en')}, against ${peine(h.M.alcool(0.05, false), 'en')} for a first offence. Riding a personal mobility device such as an e-scooter is excluded from this repeat rule.</p>

<h2>Refusing or obstructing the test</h2>
<p>Refusing a police breath test carries ${peine(h.M.alcool(0, false, true), 'en')}, whatever your actual BAC (art. 148-2(2)). Since 4 June 2025 the same penalty applies to obstructing the test, for example by drinking more after driving so the reading cannot be traced back. Refusal also revokes the licence, so refusing in the hope of a lower reading usually ends worse.</p>

<h2>Licence: suspension, revocation and waiting periods</h2>
<p>The provincial police agency decides on the licence separately from the criminal case (${h.src('doro93', 'Enforcement Rule art. 91 and annex 28')}). From ${ba(D.threshold, 'en')}% to under ${ba(D.revokeAt, 'en')}%, the licence is suspended with ${h.num(D.suspensionPoints)} points. It is revoked at ${ba(D.revokeAt, 'en')}% or more, when someone is injured or killed, when a driver with a past drink-driving offence is caught again, or after a refusal.</p>
<p>After revocation, ${h.src('doro82', 'article 82(2)')} sets a waiting period (gyeolgyeok gigan, 결격기간) before you may sit the test again:</p>
<ul>
<li>ordinary drink-driving revocation: ${h.num(D.disqualify.revoke)} year</li>
<li>two or more drink-driving offences, or drink-driving with a crash: ${h.num(D.disqualify.twiceOrAccident)} years (longer in some multiple-crash cases)</li>
<li>a death, or an injury followed by leaving without helping: ${h.num(D.disqualify.death)} years</li>
</ul>
<p>Since 25 October 2024, a conditional licence with an alcohol interlock applies (art. 80-2). A driver whose licence is revoked for a repeat offence within 5 years can drive again after the waiting period only in a car fitted with the device, for as long as the waiting period lasted. The scope was widened by an amendment in force from 13 October 2026.</p>

<h2>A crash brings other laws into play</h2>
<p>Injuring someone while drunk is one of the 12 serious-fault cases of the Act on Special Cases Concerning the Settlement of Traffic Accidents, so you can be prosecuted even with comprehensive insurance. Injuring or killing someone while unable to drive normally falls under article 5-11 of the Act on the Aggravated Punishment of Specific Crimes (dangerous driving), with penalties far above the Road Traffic Act. Settlement with the victim is covered on ${h.a('gyotong-sago-hapuigeum', 'the car accident settlement page')}.</p>

<h2>Drug driving and readings below the limit</h2>
<p>Driving while impaired by drugs or some medicines is punished under article 148-2(5); since 2 April 2026 the penalties are higher and refusing a drug test is also an offence. Below ${ba(D.threshold, 'en')}% you are not guilty of drink-driving, but you remain liable for any crash under the ordinary rules.</p>

<h2>From the roadside test to the judgment</h2>
<ol>
<li>Police take a breath test at the roadside; if you dispute the result, you can ask for a blood test.</li>
<li>After the police investigation the case goes to the prosecutor, who may ask the court for a summary fine order (yaksik myeongnyeong, 약식명령).</li>
<li>You can contest a summary order by asking for a full trial; repeat offences and high readings are often charged in full from the start.</li>
<li>The licence decision runs separately; you can challenge it through an administrative appeal or lawsuit.</li>
</ol>

<h2>What the calculator does not cover</h2>
<p>The calculator shows the statutory range under article 148-2 and the licence rules only. It does not predict the sentence, the amount of a summary order, the aggravated penalties after a crash, insurance premiums or workplace discipline. Ordinary offences with tickets and points are on ${h.a('beomchikgeum', 'the traffic ticket page')}. This site is not a law firm and gives no individual legal advice.</p>`,
    faqs: (h) => [
      { q: `What is the penalty for drink-driving at ${ba(D.threshold, 'en')}% in Korea?`, a: `For a first offence below ${ba(B.b03.upTo, 'en')}%, article 148-2(3) item 3 of the Road Traffic Act provides ${peine(h.M.alcool(0.05, false), 'en')}. The licence is suspended with ${h.num(D.suspensionPoints)} points. The judge sets the actual sentence within that range; a crash means revocation and a heavier penalty.` },
      { q: 'Is refusing a breath test in Korea worse than failing it?', a: `Often, yes. Refusing or obstructing the test carries ${peine(h.M.alcool(0, false, true), 'en')} whatever your real level (art. 148-2(2)), more than a first offence in the lowest band, and the licence is revoked. Within ${h.num(D.repeatYears)} years of an earlier conviction it rises to ${peine(h.M.alcool(0, true, true), 'en')}.` },
      { q: 'What happens on a second drink-driving offence in Korea?', a: `Within ${h.num(D.repeatYears)} years of a final sentence of a fine or more, article 148-2(1) applies: below ${ba(B.b08.upTo, 'en')}% it is ${peine(h.M.alcool(0.05, true), 'en')}, and at ${ba(B.b08.upTo, 'en')}% or more ${peine(h.M.alcool(0.25, true), 'en')}. The licence is revoked even at a low reading.` },
      { q: 'When can I get a Korean licence back after drink-driving?', a: `After the waiting period in article 82(2) of the Road Traffic Act: ${h.num(D.disqualify.revoke)} year for an ordinary revocation, ${h.num(D.disqualify.twiceOrAccident)} years for two or more offences or a drink-driving crash, and ${h.num(D.disqualify.death)} years for a death or for leaving an injured person. After a repeat revocation, an alcohol interlock may be required.` },
      { q: 'How much is the drink-driving fine actually?', a: `The law sets a range only. A first offence between ${ba(B.b03.upTo, 'en')}% and ${ba(B.b08.upTo, 'en')}% carries a fine of ${formatMan(B.b08.fineMin, 'en')} to ${formatMan(B.b08.fineMax, 'en')} or prison, and the judge or summary order sets the amount within it. It depends on the reading, any crash and past offences, so no exact figure can be promised.` },
    ],
  },
});
