/**
 * 고소장 : délai de plainte des 친고죄 (형사소송법 제230조), 공소시효 (제249조), retrait (제232조).
 * Tableaux calculés par M.prescriptionDe et M.echeances ; durées lues dans P.penal.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import type { OffenceId } from '../../lib/engine/penal';
import { P } from '../../lib/engine/params';

const MOIS = P.penal.complaintMonths;
const LIM = P.penal.limitation;
const O = P.penal.offences;
const NOM: Record<OffenceId, [string, string]> = {
  defamFact: ['명예훼손 (사실)', 'Defamation, true facts'],
  defamFalse: ['명예훼손 (허위)', 'Defamation, false facts'],
  pubFact: ['출판물 명예훼손 (사실)', 'Print defamation, true facts'],
  pubFalse: ['출판물 명예훼손 (허위)', 'Print defamation, false facts'],
  onlineFact: ['사이버 명예훼손 (사실)', 'Online defamation, true facts'],
  onlineFalse: ['사이버 명예훼손 (허위)', 'Online defamation, false facts'],
  insult: ['모욕', 'Insult'],
  fraud: ['사기', 'Fraud'],
  fraud5: ['특경법 사기 (2호)', 'Aggravated fraud (item 2)'],
  fraud50: ['특경법 사기 (1호)', 'Aggravated fraud (item 1)'],
};
/** Exemples : infraction, date des faits, jours avant de connaître l'auteur. */
const CAS: Array<[OffenceId, string, number]> = [['fraud', '2026-06-15', 0], ['defamFalse', '2026-02-10', 0], ['onlineFact', '2026-07-20', 0], ['insult', '2026-09-01', 30], ['fraud5', '2026-04-01', 0]];

// Article en anglais (o.law est écrit en coréen dans params).
const loi = (s: string, ko: boolean) => (ko ? s : s.replace('정보통신망법', 'Network Act').replace('특경법', 'Economic Crimes Act').replace('형법', 'Criminal Act').replace(/제(\d+)조/, 'art. $1').replace(/ ?([①②③])/, (_, c: string) => `(${'①②③'.indexOf(c) + 1})`).replace(/ (\d+)호/, ', item $1'));
const genre = (h: Helpers, id: OffenceId, ko: boolean) => {
  const o = h.M.offence(id);
  if ('complaintOnly' in o && o.complaintOnly) return ko ? '친고죄' : 'Complaint-only';
  if ('victimVeto' in o && o.victimVeto) return ko ? '반의사불벌죄' : 'Victim-veto';
  return ko ? '일반 범죄' : 'Ordinary';
};

const tableauInf = (h: Helpers, ko: boolean) => h.table(
  ko ? ['범죄', '조문', '처벌 조건', '고소기간', '공소시효'] : ['Offence', 'Article', 'Type', 'Complaint period', 'Limitation'],
  h.M.OFFENCES.map((id) => {
    const e = h.M.echeances(id, '2026-01-01', '2026-01-01');
    return [NOM[id][ko ? 0 : 1], loi(h.M.offence(id).law, ko), genre(h, id, ko), e.complaintOnly ? (ko ? `${h.num(MOIS)}개월` : `${h.num(MOIS)} months`) : (ko ? '없음' : 'None'), ko ? `${h.num(e.ans)}년` : `${h.num(e.ans)} years`];
  }),
  ko ? '이 사이트가 다루는 범죄의 고소기간과 공소시효 (계산 엔진 결과)' : 'Complaint period and limitation for the offences covered on this site (engine output)',
);

const tableauCas = (h: Helpers, ko: boolean) => h.table(
  ko ? ['범죄', '범행일', '고소 마지막 날', '공소시효 끝'] : ['Offence', 'Date of offence', 'Last day to file', 'Limitation ends'],
  CAS.map(([id, d, j]) => {
    const e = h.M.echeances(id, d, h.M.ajouterJours(d, j));
    return [NOM[id][ko ? 0 : 1], h.date(d), e.finPlainte ? h.date(e.finPlainte) : (ko ? '공소시효까지' : 'Until limitation'), h.date(e.finPrescription)];
  }),
  ko ? '날짜별 계산 예시 (모욕은 범행 30일 뒤 가해자를 안 경우)' : 'Worked dates (for insult, the offender was identified 30 days later)',
);

export default defineGuide({
  id: 'gosojang',
  group: 'penal',
  order: 3,
  mini: 'goso',
  related: ['myeongye-hweson', 'moyokjoe', 'sagijoe', 'jiphaeng-yuye'],
  sources: ['hyeongso230', 'hyeongso232', 'hyeongso249', 'hyeong312', 'hyeong347'],
  ko: {
    slug: 'gosojang',
    nav: '고소 기한 계산',
    card: '범죄와 날짜를 넣으면 고소기간과 공소시효가 끝나는 날을 알려 줍니다.',
    title: `고소장 2026: 고소기간 ${MOIS}개월과 공소시효 마감일 계산`,
    description: `고소장 2026: 모욕 같은 친고죄는 범인을 안 날부터 ${MOIS}개월, 사기는 공소시효 ${LIM.atLeast10}년 안에 고소해야 합니다. 범죄와 날짜로 고소 마지막 날을 계산합니다.`,
    h1: '고소장 2026: 고소기간과 공소시효 마감일',
    intro: (h) => `고소에 기한이 있는 범죄는 친고죄뿐이며, 범인을 안 날부터 ${h.num(MOIS)}개월입니다. 그 밖의 범죄는 공소시효가 끝나기 전이면 언제든 고소할 수 있고, 사기의 공소시효는 ${h.num(h.M.prescriptionDe('fraud'))}년입니다.`,
    resume: (h) => `고소장은 범죄 피해자가 수사기관에 범죄 사실을 알리고 처벌을 요구하는 서류입니다. 고소는 검사나 사법경찰관에게 서면이나 말로 할 수 있고(형사소송법 제237조), 접수 비용은 없습니다. 고소할 수 있는 기간은 범죄 종류에 따라 다릅니다. 모욕죄 같은 친고죄는 범인을 알게 된 날부터 ${h.num(MOIS)}개월이 지나면 고소할 수 없습니다(제230조). 명예훼손 같은 반의사불벌죄와 사기 같은 일반 범죄에는 따로 고소기간이 없지만, 공소시효가 지나면 처벌할 수 없습니다. 공소시효는 법정형 장기에 따라 정해지며(제249조), 장기 10년 이상이면 ${h.num(LIM.atLeast10)}년, 10년 미만이면 ${h.num(LIM.under10)}년, 5년 미만이거나 벌금형이면 ${h.num(LIM.under5OrFine)}년입니다. 시효는 범죄가 끝난 날부터 흐르고, 고소장을 낸 것만으로는 멈추지 않습니다. 고소는 1심(첫 재판) 판결 선고 전까지 취소할 수 있으며, 취소한 뒤에는 같은 사건으로 다시 고소하지 못합니다(제232조).`,
    body: (h) => `
<h2>고소, 고발, 신고의 차이</h2>
<p><strong>고소</strong>는 피해자나 법정대리인 같은 고소권자가 범죄 사실을 알리고 처벌을 원한다는 뜻을 밝히는 것입니다(형사소송법 제223조, 제225조). <strong>고발</strong>은 피해자가 아닌 제3자가 하는 것이고(제234조), <strong>신고</strong>는 처벌 의사 없이 사실만 알리는 것입니다. 친고죄는 고소가 있어야만 기소할 수 있으므로 피해자 본인의 고소가 꼭 필요합니다.</p>

<h2>고소장에 적는 내용</h2>
<p>정해진 양식은 없지만 경찰서 민원실과 경찰청 누리집에서 받을 수 있는 표준 서식을 쓰면 빠뜨리는 항목이 없습니다. 고소장은 한국어로 씁니다.</p>
<ul>
<li>고소인과 피고소인의 인적 사항: 피고소인의 이름을 모르면 아이디, 전화번호, 계좌번호처럼 아는 정보를 적습니다.</li>
<li>고소 취지: 어떤 죄로 처벌을 원하는지 한 문장으로 적습니다.</li>
<li>범죄 사실: 언제, 어디서, 누가, 무엇을, 어떻게 했는지 날짜 순서대로 씁니다.</li>
<li>고소 이유와 증거: 캡처, 녹음, 계좌 이체 내역, 계약서, 진단서 등을 목록으로 붙입니다.</li>
<li>같은 사건으로 다른 수사나 민사 소송이 진행 중인지 여부.</li>
</ul>
<p>제출은 관할 경찰서 민원실에 직접 내거나 우편으로 보낼 수 있고, 사이버 사기·명예훼손·모욕은 경찰청 사이버범죄 신고시스템으로 접수할 수 있습니다. 수수료와 인지는 없습니다. 거짓 사실로 고소하면 무고죄(형법 제156조)로 처벌받을 수 있으니 확인한 사실만 적어야 합니다.</p>

<h2>고소기간: 친고죄만 ${h.num(MOIS)}개월</h2>
<p>${h.src('hyeongso230', '형사소송법 제230조 제1항')}에 따라 친고죄는 범인을 알게 된 날부터 ${h.num(MOIS)}개월이 지나면 고소하지 못합니다. 이 사이트가 다루는 범죄 가운데 친고죄는 ${h.a('moyokjoe', '모욕죄')}입니다. 기간은 첫날을 빼고 세며, 마지막 날이 토요일이나 공휴일이면 다음 평일까지 늘어납니다(제66조). ${h.a('myeongye-hweson', '명예훼손')}은 반의사불벌죄라 고소기간이 없고, 사기는 일반 범죄라 공소시효 안이면 언제든 고소할 수 있습니다.</p>
${tableauInf(h, true)}

<h2>공소시효: 법정형에 따라 정해집니다</h2>
<p>${h.src('hyeongso249', '형사소송법 제249조 제1항')}은 범죄의 법정형 가운데 가장 무거운 형을 기준으로 공소시효를 정합니다. 사형에 해당하면 ${h.num(LIM.death)}년, 무기징역은 ${h.num(LIM.life)}년, 장기 10년 이상의 징역은 ${h.num(LIM.atLeast10)}년, 장기 10년 미만은 ${h.num(LIM.under10)}년, 장기 5년 미만이거나 벌금형이면 ${h.num(LIM.under5OrFine)}년입니다. 자격정지·구류·과료만 정해진 범죄는 더 짧습니다.</p>
<p>${h.src('hyeong347', '형법 제347조')}의 사기는 ${h.date(O.fraud.from)} 개정으로 법정형 상한이 징역 ${h.num(O.fraud.prisonMax)}년이 되었지만, 개정 전 상한도 ${h.num(O.fraud.prisonMaxBefore)}년이어서 공소시효는 같은 ${h.num(h.M.prescriptionDe('fraud'))}년입니다. 공소시효는 범죄행위가 끝난 날부터 흐릅니다(제252조). 공소가 제기되면 멈추고, 범인이 처벌을 피하려고 외국에 있는 동안에도 멈춥니다(제253조). 고소장을 내는 것만으로는 멈추지 않으므로, 시효가 얼마 남지 않았다면 그 사정을 고소장에 적어 두는 것이 좋습니다.</p>
${tableauCas(h, true)}

<h2>고소 취소: 1심 판결 선고 전까지</h2>
<p>${h.src('hyeongso232', '형사소송법 제232조')}에 따라 고소는 1심 판결이 선고되기 전까지 취소할 수 있고, 취소한 사람은 다시 고소하지 못합니다. 반의사불벌죄에서 처벌을 원하지 않는다는 의사를 밝히거나 처벌 희망 의사를 철회하는 것도 같은 규칙을 따릅니다(${h.src('hyeong312', '형법 제312조')}, 형사소송법 제232조 제3항). 결과는 범죄 종류에 따라 다릅니다.</p>
<ul>
<li>친고죄와 반의사불벌죄: 법원은 공소를 기각하고, 수사 단계라면 사건이 종결됩니다.</li>
<li>사기 같은 일반 범죄: 고소를 취소해도 수사와 재판은 계속됩니다. 다만 피해 회복과 합의는 형을 정할 때 유리한 사정으로 고려됩니다.</li>
</ul>

<h2>고소 뒤의 절차</h2>
<p>경찰은 고소인과 피고소인을 조사한 뒤 혐의가 인정되면 사건을 검사에게 넘기고, 그렇지 않으면 사건을 넘기지 않는 결정을 합니다. 2026년 10월 2일부터는 검찰청이 폐지되고 기소를 공소청이 맡도록 형사소송법과 수사 기관이 바뀌었습니다. 경찰의 불송치나 검사의 불기소에 불복하는 절차도 이 개편에 맞춰 바뀌었으므로, 결정 통지서에 적힌 불복 방법과 기한을 먼저 확인하고 사건을 맡은 경찰서나 공소청에 물어보십시오. 돈을 돌려받는 일은 형사 고소와 별개이므로 ${h.a('sagijoe', '사기 피해')}라면 민사 소송이나 배상명령 신청도 함께 검토해야 합니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<ul>
<li>사건이 어느 범죄에 해당하는지 판단하지 않습니다. 범죄를 직접 골라야 합니다.</li>
<li>공소시효 정지와 공휴일로 늘어나는 고소기간은 반영하지 않습니다.</li>
<li>살인처럼 공소시효가 없는 범죄(제253조의2)나 성범죄 특례는 다루지 않습니다.</li>
</ul>`,
    faqs: (h) => [
      { q: '고소장 접수에 비용이 드나요?', a: `들지 않습니다. 형사 고소는 민사 소송과 달리 인지대나 송달료가 없고, 경찰서 민원실에 직접 내거나 우편, 경찰청 사이버범죄 신고시스템으로 접수할 수 있습니다. 변호사에게 고소장 작성을 맡기면 수임료가 들지만 이는 법정 금액이 아니라 당사자 간 약정입니다. 서면 대신 경찰관에게 말로 고소해도 됩니다(형사소송법 제237조).` },
      { q: '고소장, 고소기간이 지나면 아예 고소할 수 없나요?', a: `고소기간은 친고죄에만 있습니다. 모욕죄는 범인을 안 날부터 ${h.num(MOIS)}개월이 지나면 고소해도 효력이 없습니다(형사소송법 제230조). 사기나 명예훼손은 고소기간이 없어 공소시효가 끝나기 전이면 고소할 수 있습니다. 사기의 공소시효는 ${h.num(h.M.prescriptionDe('fraud'))}년, 허위 사실 명예훼손은 ${h.num(h.M.prescriptionDe('defamFalse'))}년이며, 두 기간 모두 범행일부터 셉니다.` },
      { q: '고소장을 낸 뒤에도 공소시효가 계속 흐르나요?', a: `흐릅니다. 형사소송법 제253조는 공소가 제기되거나 범인이 처벌을 피하려고 외국에 있는 동안에만 시효를 멈춥니다. 고소장 접수만으로는 멈추지 않으므로, 시효가 몇 달밖에 남지 않았다면 고소장에 그 날짜를 적고 수사기관에 신속한 처리를 요청하는 것이 좋습니다. 시효는 범죄가 끝난 날부터 셉니다.` },
      { q: '고소장 취소는 언제까지 할 수 있나요?', a: `1심 판결이 선고되기 전까지입니다(형사소송법 제232조 제1항). 취소한 사람은 같은 사건으로 다시 고소할 수 없습니다. 모욕 같은 친고죄나 명예훼손 같은 반의사불벌죄는 취소되면 공소가 기각되지만, 사기 같은 일반 범죄는 취소해도 재판이 계속되고 합의 사실이 형을 정할 때 참작될 뿐입니다.` },
      { q: '고소장을 냈는데 불송치 결정이 나오면 어떻게 하나요?', a: `경찰의 불송치 결정 통지를 받은 고소인은 해당 경찰관서의 장에게 이의신청을 할 수 있고, 그러면 경찰은 사건을 지체 없이 검사에게 보내야 합니다. 2026년 10월 형사소송법 개정 뒤의 구체적 방법과 기한은 결정 통지서에 적힌 대로 따르십시오. 새 증거가 있으면 이의신청서에 함께 붙입니다. 공소시효는 이 기간에도 흐르므로 남은 기간을 확인해야 합니다.` },
    ],
  },
  en: {
    slug: 'criminal-complaint',
    nav: 'Criminal complaint',
    card: 'Enter the offence and the date: see the last day to file and when the limitation period ends.',
    title: `Criminal complaint Korea 2026: ${MOIS}-month and limitation dates`,
    description: `Criminal complaint in Korea 2026: insult must be reported within ${MOIS} months of knowing the offender, fraud within its ${LIM.atLeast10}-year limitation period. Get your dates.`,
    h1: 'Criminal complaint in Korea 2026: filing and limitation deadlines',
    intro: (h) => `Only complaint-only offences have a filing deadline: ${h.num(MOIS)} months from learning who the offender is. Other crimes can be reported any time before the limitation period ends, which is ${h.num(h.M.prescriptionDe('fraud'))} years for fraud.`,
    resume: (h) => `A criminal complaint (gosojang, 고소장) is how a victim reports an offence to the police or a prosecutor and asks for the offender to be punished. It can be made in writing or orally (Criminal Procedure Act article 237) and costs nothing to file. How long you have depends on the offence. Complaint-only offences (chingojoe, 친고죄) such as insult must be reported within ${h.num(MOIS)} months of the day you learned who the offender is (article 230). Victim-veto offences such as defamation and ordinary crimes such as fraud have no filing deadline, but nobody can be charged once the limitation period has expired. Article 249 sets that period from the maximum sentence: ${h.num(LIM.atLeast10)} years for crimes punishable by 10 years or more, ${h.num(LIM.under10)} years below 10, and ${h.num(LIM.under5OrFine)} years below 5 years or for fine-only crimes. The clock starts when the offence ends and is not stopped by filing a complaint. A complaint can be withdrawn until the first-instance judgment, but never refiled (article 232).`,
    body: (h) => `
<h2>Complaint, accusation, report</h2>
<p>A <strong>complaint</strong> (goso, 고소) is filed by the victim or another person entitled to complain, such as a legal representative (Criminal Procedure Act articles 223 and 225). An <strong>accusation</strong> (gobal, 고발) comes from a third party (article 234), and a simple report (singo, 신고) gives information without asking for punishment. For complaint-only offences, nothing happens without the victim's own complaint.</p>

<h2>What goes into a criminal complaint in Korea</h2>
<p>There is no compulsory form, but the standard template available at police stations and on the National Police Agency website covers every item. Complaints are written in Korean; foreign residents may ask for an interpreter during questioning.</p>
<ul>
<li>Details of the complainant and the accused. If you do not know the accused's name, give a user ID, phone number or bank account.</li>
<li>The purpose: the offence you want punished, in one sentence.</li>
<li>The facts: when, where, who, what and how, in date order.</li>
<li>Reasons and evidence: screenshots, recordings, transfer records, contracts, medical certificates, listed as attachments.</li>
<li>Whether another investigation or a civil lawsuit about the same facts is under way.</li>
</ul>
<p>File it at the civil affairs desk of the competent police station, by post, or for online fraud, defamation and insult through the police cybercrime reporting site. There is no fee or stamp. A complaint based on facts you know to be false is itself a crime (false accusation, mugojoe, 무고죄, Criminal Act article 156), so state only what you can support.</p>

<h2>Filing deadline: only for complaint-only offences</h2>
<p>Under ${h.src('hyeongso230', 'Criminal Procedure Act article 230(1)')}, a complaint-only offence cannot be reported more than ${h.num(MOIS)} months after the victim learned who the offender is. Among the offences on this site, that means the ${h.a('moyokjoe', 'insult offence')}. The first day is not counted, and a deadline falling on a Saturday or public holiday moves to the next working day (article 66). ${h.a('myeongye-hweson', 'Defamation')} is a victim-veto offence with no filing deadline, and fraud can be reported at any time within the limitation period.</p>
${tableauInf(h, false)}

<h2>Limitation period: set by the maximum sentence</h2>
<p>${h.src('hyeongso249', 'Criminal Procedure Act article 249(1)')} ties the limitation period to the heaviest penalty the law allows: ${h.num(LIM.death)} years where death is possible, ${h.num(LIM.life)} years for life imprisonment, ${h.num(LIM.atLeast10)} years where the maximum prison term is 10 years or more, ${h.num(LIM.under10)} years below 10 years, and ${h.num(LIM.under5OrFine)} years below 5 years or for fine-only offences. Offences punishable only by disqualification, short detention or a petty fine have shorter periods.</p>
<p>Fraud under ${h.src('hyeong347', 'Criminal Act article 347')} has carried up to ${h.num(O.fraud.prisonMax)} years since ${h.date(O.fraud.from)}; the earlier maximum was ${h.num(O.fraud.prisonMaxBefore)} years, so the limitation period is ${h.num(h.M.prescriptionDe('fraud'))} years either way. The period runs from the day the criminal conduct ended (article 252). It stops while the case is under indictment and while the offender stays abroad to avoid punishment (article 253). Filing a complaint does not stop it, so if little time is left, say so in the complaint.</p>
${tableauCas(h, false)}

<h2>Withdrawing a complaint</h2>
<p>Under ${h.src('hyeongso232', 'Criminal Procedure Act article 232')}, you can withdraw a complaint until the first-instance judgment is pronounced, and once withdrawn it cannot be filed again. The same rule applies when a victim of a victim-veto offence says they no longer want punishment (${h.src('hyeong312', 'Criminal Act article 312')}, article 232(3)). The effect depends on the offence.</p>
<ul>
<li>Complaint-only and victim-veto offences: the court dismisses the prosecution, and an investigation stops.</li>
<li>Ordinary crimes such as fraud: the case goes on. Repayment and a settlement only count in the offender's favour at sentencing.</li>
</ul>

<h2>After you file</h2>
<p>The police question both sides. If they find enough evidence they send the case to a prosecutor; otherwise they decide not to refer it. A complainant notified of a non-referral decision can lodge an objection with the head of that police office, which sends the case on to a prosecutor. Since 2 October 2026 the Supreme Prosecutors' Office system has been replaced: a new Prosecution Service (gongsocheong, 공소청) brings charges, and the Criminal Procedure Act was amended with it. The ways to challenge a decision not to refer or not to charge changed in that reform, so follow the remedy and deadline printed on the decision notice and ask the police station or the Prosecution Service handling the case. Getting your money back is a separate matter: for ${h.a('sagijoe', 'fraud losses')}, consider a civil claim or a compensation order request alongside the complaint.</p>

<h2>What this tool does not do</h2>
<ul>
<li>It does not decide which offence your facts amount to; you choose it.</li>
<li>It ignores suspension of the limitation period and holiday extensions of the filing deadline.</li>
<li>It does not cover offences with no limitation period, such as murder (article 253-2), or special rules for sexual offences.</li>
</ul>`,
    faqs: (h) => [
      { q: 'Criminal complaint in Korea: does filing cost anything?', a: `No. Unlike a civil lawsuit, a criminal complaint needs no stamp duty or service fee. You can hand it in at a police station, post it, or use the police cybercrime reporting site, and you may also make it orally to an officer (Criminal Procedure Act article 237). A lawyer's drafting fee is a private agreement, not a legal charge.` },
      { q: 'Criminal complaint: can I still file after the complaint period?', a: `Only complaint-only offences have a filing period. For insult, a complaint made more than ${h.num(MOIS)} months after you learned who the offender is has no effect (Criminal Procedure Act article 230). Fraud and defamation have no filing period: you can file until the limitation period ends, ${h.num(h.M.prescriptionDe('fraud'))} years for fraud and ${h.num(h.M.prescriptionDe('defamFalse'))} years for false-fact defamation.` },
      { q: 'Criminal complaint: does the limitation clock stop once I file?', a: `No. Article 253 of the Criminal Procedure Act stops the limitation period only while the case is under indictment or the offender is abroad to evade punishment. Filing a complaint does not stop it. If only a few months remain, state the expiry date in your complaint and ask the police to act quickly. The period runs from the day the offence ended.` },
      { q: 'Criminal complaint: what if the police decide not to refer my case?', a: `You can object. A complainant notified of a non-referral decision may lodge an objection with the head of that police office, and the police must then send the case to a prosecutor without delay; after the October 2026 amendments, follow the method and deadline printed on the notice. Attach any new evidence. The limitation period keeps running while this happens, so check how much time is left.` },
    ],
  },
});
