/**
 * 모욕죄 : peine (형법 제311조), 친고죄 (제312조 ①), délai de plainte (형사소송법 제230조), prescription (제249조).
 * Échéances calculées par M.echeances('insult', …).
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan, formatWon } from '../../lib/format';

const I = P.penal.offences.insult;
const MOIS = P.penal.complaintMonths;
/** Cas d'exemple : date de l'insulte et jours écoulés avant de connaître l'auteur. */
const CAS: Array<[string, number, string, string]> = [
  ['2026-01-15', 0, '길에서 여러 사람 앞에서 욕설', 'Abuse in the street in front of others'],
  ['2026-03-31', 0, '단체 대화방 욕설', 'Abuse in a group chat'],
  ['2026-05-20', 45, '게임 채팅, 닉네임만 알다가 신원 확인', 'Game chat, identity learned later'],
  ['2026-08-31', 0, '유튜브 댓글', 'YouTube comment'],
  ['2026-10-10', 120, '익명 커뮤니티 글, 수사로 작성자 확인', 'Anonymous forum post, author identified later'],
];

const tableau = (h: Helpers, ko: boolean) => h.table(
  ko ? ['상황', '모욕당한 날', '가해자를 안 날', '고소 마지막 날', '공소시효 끝'] : ['Situation', 'Insult', 'Offender known', 'Last day to file', 'Limitation ends'],
  CAS.map(([d, j, k, e]) => {
    const connu = h.M.ajouterJours(d, j);
    const r = h.M.echeances('insult', d, connu);
    return [ko ? k : e, h.date(d), h.date(connu), h.date(r.finPlainte ?? connu), h.date(r.finPrescription)];
  }),
  ko ? `모욕죄 고소기간 ${h.num(MOIS)}개월(형사소송법 제230조)과 공소시효 계산 예시` : `Insult: ${h.num(MOIS)}-month complaint period (CPA art. 230) and limitation, worked examples`,
);

export default defineGuide({
  id: 'moyokjoe',
  group: 'penal',
  order: 2,
  mini: 'moyok',
  related: ['myeongye-hweson', 'gosojang', 'naeyong-jeungmyeong'],
  sources: ['hyeong311', 'hyeong312', 'hyeongso230', 'hyeongso232', 'hyeongso249'],
  ko: {
    slug: 'moyokjoe',
    nav: '모욕죄 고소기간',
    card: `모욕죄는 가해자를 안 날부터 ${MOIS}개월 안에 고소해야 합니다. 마지막 날을 계산합니다.`,
    title: `모욕죄 2026: 고소기간 ${MOIS}개월, 벌금 ${formatMan(I.fineMax, 'ko')} 이하`,
    description: `모욕죄 2026: 친고죄라 가해자를 안 날부터 ${MOIS}개월 안에 고소해야 합니다. 형법 제311조 벌금 ${formatMan(I.fineMax, 'ko')} 이하, 고소 마지막 날과 공소시효를 날짜로 계산합니다.`,
    h1: `모욕죄 2026: 고소기간 ${MOIS}개월과 처벌 기준`,
    intro: (h) => `모욕죄는 피해자가 고소해야만 처벌할 수 있고, 고소는 가해자가 누구인지 안 날부터 ${h.num(MOIS)}개월 안에 해야 합니다. 법정형은 징역이나 금고 ${h.num(I.prisonMax)}년 이하 또는 벌금 ${h.man(I.fineMax)} 이하입니다.`,
    resume: (h) => {
      const e = h.M.echeances('insult', '2026-03-31', '2026-03-31');
      return `모욕죄는 사실을 드러내지 않고 여러 사람이 알 수 있는 상태에서 욕설이나 경멸적인 표현으로 다른 사람을 깎아내리는 범죄입니다. 형법 제311조에 따라 징역이나 금고 ${h.num(I.prisonMax)}년 이하 또는 벌금 ${h.man(I.fineMax)} 이하로 처벌합니다. 모욕죄는 친고죄여서(형법 제312조 제1항) 피해자의 고소가 없으면 검사가 기소할 수 없습니다. 고소는 범인을 알게 된 날부터 ${h.num(MOIS)}개월 안에 해야 하고(형사소송법 제230조), 이 기간이 지나면 고소가 무효가 됩니다. 예를 들어 ${h.date('2026-03-31')}에 욕설을 듣고 그날 가해자를 알았다면 ${h.date(e.finPlainte ?? '')}까지 고소해야 합니다. 이와 별도로 공소시효는 범행일부터 ${h.num(e.ans)}년이므로(제249조) ${h.date(e.finPrescription)}가 지나면 고소하더라도 처벌할 수 없습니다. 고소는 1심(첫 재판) 판결 선고 전까지 취소할 수 있지만, 취소하면 다시 고소하지 못합니다(제232조). 인터넷 댓글이나 메신저 욕설도 정보통신망법이 아니라 형법 제311조로 처벌합니다.`;
    },
    body: (h) => `
<h2>모욕죄가 성립하는 조건</h2>
<p>${h.src('hyeong311', '형법 제311조')}는 "공연히 사람을 모욕한 자"를 처벌합니다. <strong>모욕</strong>이란 구체적인 사실을 말하지 않고 사람의 인격을 깎아내리는 추상적인 판단이나 경멸의 감정을 드러내는 것입니다. 욕설, 인격을 비하하는 별명, 외모나 출신에 대한 멸시 표현이 여기에 해당합니다. 반면 구체적인 사실을 드러내면 ${h.a('myeongye-hweson', '명예훼손죄')}가 됩니다.</p>
<p>대법원은 무례하고 불쾌한 표현이라도 상대방의 사회적 평가를 떨어뜨릴 정도가 아니면 모욕이 아니라고 봅니다. 단순한 짜증이나 거친 말투, 사회적으로 허용되는 비판은 처벌 대상이 아닐 수 있습니다.</p>
<p><strong>공연성</strong>도 필요합니다. 여러 사람이 보는 단체 대화방, 게시판 댓글, 방송 채팅은 공연성이 인정되기 쉽습니다. 1대1 대화에서 한 욕설은 원칙적으로 공연성이 없지만, 듣는 사람이 다른 사람에게 퍼뜨릴 가능성이 있으면 달리 볼 수 있습니다. <strong>특정성</strong>도 따져야 합니다. 게임 닉네임이나 아이디만 보고는 실제로 누구인지 주변 사람이 알 수 없으면 피해자가 특정되지 않았다고 판단될 수 있습니다.</p>

<h2>친고죄와 고소기간</h2>
<p>${h.src('hyeong312', '형법 제312조 제1항')}에 따라 모욕죄는 친고죄입니다. 경찰이 사건을 알아도 피해자의 고소가 없으면 검사는 공소를 제기할 수 없습니다. 고소기간은 ${h.src('hyeongso230', '형사소송법 제230조 제1항')}이 정합니다. 범인을 알게 된 날부터 ${h.num(MOIS)}개월이 지나면 고소하지 못합니다. 다만 고소할 수 없는 불가항력의 사유가 있으면 그 사유가 없어진 날부터 셉니다.</p>
<p>"범인을 알게 된 날"은 가해자의 이름이나 주소까지 알아야 하는 것은 아니고, 누구인지 특정할 수 있을 정도로 안 날을 말합니다. 익명 계정이라 누가 썼는지 전혀 모른다면 아직 기간이 시작되지 않은 것으로 볼 수 있습니다. 기간은 첫날을 빼고 계산하므로 ${h.num(MOIS)}개월 뒤 같은 날짜가 마지막 날이고, 그날이 토요일이나 공휴일이면 다음 평일까지 늘어납니다(형사소송법 제66조).</p>
${tableau(h, true)}
<p>표는 계산 엔진이 직접 만든 결과입니다. 셋째와 다섯째 줄처럼 가해자를 늦게 알수록 고소 마지막 날도 늦어집니다. 그러나 공소시효는 모욕한 날부터 흐르므로, 가해자를 아주 늦게 알게 되면 고소기간이 남아 있어도 시효가 먼저 끝날 수 있습니다.</p>

<h2>공소시효: 모욕한 날부터 ${h.num(h.M.prescriptionDe('insult'))}년</h2>
<p>모욕죄의 법정형 장기는 ${h.num(I.prisonMax)}년이므로 ${h.src('hyeongso249', '형사소송법 제249조')}에 따라 공소시효는 ${h.num(h.M.prescriptionDe('insult'))}년입니다. 시효는 범행한 날을 첫날로 넣어 세므로 ${h.num(h.M.prescriptionDe('insult'))}년 뒤 같은 날짜의 전날에 끝납니다. 고소장을 낸 것만으로 시효가 멈추지는 않고, 검사가 공소를 제기해야 멈춥니다. 시효 직전에 고소하면 수사가 끝나기 전에 시효가 지날 수 있으니 여유 있게 고소해야 합니다.</p>

<h2>고소 취소와 공범</h2>
<p>${h.src('hyeongso232', '형사소송법 제232조')}에 따라 고소는 1심 판결 선고 전까지 취소할 수 있습니다. 취소하면 같은 사건으로 다시 고소할 수 없고, 법원은 공소를 기각합니다. 합의를 조건으로 취소할 때는 합의금을 받은 뒤 취소서를 내는 순서를 지키는 것이 안전합니다. 합의금은 법이 정한 금액이 없고 당사자 사이에서 정합니다. 여러 사람이 함께 모욕했을 때 그중 한 명에게 한 고소나 취소는 나머지 공범에게도 효력이 있습니다(형사소송법 제233조).</p>

<h2>고소 방법</h2>
<ul>
<li>증거: 욕설이 담긴 화면을 날짜, 시간, 대화방 이름이나 게시물 주소가 보이게 저장합니다. 녹음은 대화 당사자가 직접 한 것이어야 합니다.</li>
<li>제출: 관할 경찰서 민원실에 ${h.a('gosojang', '고소장')}을 내거나 경찰청 사이버범죄 신고시스템으로 접수합니다. 수수료는 없습니다.</li>
<li>가해자를 모를 때: 아이디와 닉네임만으로도 고소할 수 있고, 경찰이 플랫폼에 자료를 요청해 신원을 확인합니다.</li>
</ul>

<h2>이 계산기가 하지 않는 것</h2>
<ul>
<li>표현이 모욕에 해당하는지, 공연성과 특정성이 인정되는지는 판단하지 않습니다.</li>
<li>예상 벌금액을 계산하지 않습니다. 법정형 상한만 알려 줍니다.</li>
<li>공휴일로 늘어나는 고소기간과 공소시효 정지는 반영하지 않습니다.</li>
</ul>`,
    faqs: (h) => [
      { q: `모욕죄 고소기간 ${MOIS}개월은 언제부터 세나요?`, a: `모욕을 당한 날이 아니라 범인을 알게 된 날부터 셉니다(형사소송법 제230조). 이름이나 주소까지 알 필요는 없고 누구인지 특정할 수 있으면 충분합니다. 첫날은 빼고 세므로 ${h.num(MOIS)}개월 뒤 같은 날짜까지 고소할 수 있고, 그날이 공휴일이면 다음 평일까지입니다. 다만 공소시효 ${h.num(h.M.prescriptionDe('insult'))}년은 모욕한 날부터 흐릅니다.` },
      { q: '모욕죄, 1대1 카톡 욕설도 처벌되나요?', a: `원칙적으로 어렵습니다. 형법 제311조는 공연히 모욕한 경우만 처벌하는데, 둘만의 대화는 다른 사람이 알 수 없는 상태이기 때문입니다. 다만 상대가 내용을 퍼뜨릴 가능성이 있었다고 인정되면 공연성이 인정될 수 있습니다. 반복적인 욕설 메시지는 정보통신망법의 다른 조항이나 스토킹 처벌 대상이 될 수도 있습니다.` },
      { q: '모욕죄, 게임 닉네임에 대한 욕설도 성립하나요?', a: `닉네임만으로 실제 사람이 누구인지 주변 사람이 알 수 없다면 피해자가 특정되지 않아 모욕죄가 성립하지 않을 수 있습니다. 같은 길드원처럼 그 닉네임의 주인이 누구인지 아는 사람들 앞이었다면 특정성이 인정될 수 있습니다. 성립하면 벌금 ${h.man(I.fineMax)} 이하 또는 징역이나 금고 ${h.num(I.prisonMax)}년 이하입니다.` },
      { q: '모욕죄 고소를 취소한 뒤 다시 고소할 수 있나요?', a: `없습니다. 형사소송법 제232조 제2항에 따라 고소를 취소한 사람은 같은 사건으로 다시 고소하지 못합니다. 취소는 1심 판결 선고 전까지만 할 수 있고, 취소되면 법원은 공소를 기각합니다. 합의를 이유로 취소한다면 합의 내용을 서면으로 남기고 합의금을 받은 뒤 취소서를 내는 것이 안전합니다.` },
      { q: '모욕죄로 처벌받으면 전과가 남나요?', a: `벌금형도 형벌이므로 확정되면 수사경력과 범죄경력 기록에 남습니다. 법정형은 징역이나 금고 ${h.num(I.prisonMax)}년 이하 또는 벌금 ${h.man(I.fineMax)} 이하이며(형법 제311조), 실제로는 벌금형이 선고되는 경우가 많습니다. 고소가 취소되어 공소기각되면 형이 선고되지 않으므로 전과도 생기지 않습니다. 공무원이나 일부 자격증 소지자는 벌금형만으로도 징계 사유가 될 수 있습니다.` },
    ],
  },
  en: {
    slug: 'insult-offence',
    nav: 'Insult offence',
    card: `Insult is prosecuted only on a complaint filed within ${MOIS} months of knowing the offender. Find your last day.`,
    title: `Insult offence Korea 2026: ${MOIS}-month complaint deadline`,
    description: `Insult offence in Korea 2026: complaint-only crime, so you must file within ${MOIS} months of knowing who did it. Fine up to ${formatWon(I.fineMax, 'en')}. Get your exact last day.`,
    h1: `Insult offence in Korea 2026: the ${MOIS}-month complaint deadline`,
    intro: (h) => `An insult can only be prosecuted if the victim files a complaint within ${h.num(MOIS)} months of learning who the offender is. The maximum penalty is ${h.num(I.prisonMax)} year in prison or a fine of ${h.man(I.fineMax)}.`,
    resume: (h) => {
      const e = h.M.echeances('insult', '2026-03-31', '2026-03-31');
      return `The insult offence (moyokjoe, 모욕죄) covers abuse or contemptuous remarks that lower someone's standing in front of others without stating any concrete fact. Under Criminal Act article 311 it carries up to ${h.num(I.prisonMax)} year in prison or a fine of up to ${h.man(I.fineMax)}. It is a complaint-only offence (chingojoe, 친고죄) under article 312(1): without a complaint from the victim, the prosecutor cannot charge it. The complaint must be filed within ${h.num(MOIS)} months of the day the victim learned who the offender is (Criminal Procedure Act article 230). If you were insulted on ${h.date('2026-03-31')} and knew the person that day, your last day is ${h.date(e.finPlainte ?? '')}. Separately, the limitation period is ${h.num(e.ans)} years from the insult itself (article 249), ending on ${h.date(e.finPrescription)}. A complaint can be withdrawn until the first-instance judgment, but never refiled afterwards (article 232). Online comments and chat abuse fall under the same article 311.`;
    },
    body: (h) => `
<h2>When an insult is a criminal offence in Korea</h2>
<p>${h.src('hyeong311', 'Criminal Act article 311')} punishes anyone who "publicly insults a person". An insult is an abstract judgment or expression of contempt that attacks someone's dignity without stating a concrete fact: swearing, degrading nicknames, contempt for someone's looks or origin. If a specific fact is alleged, the case becomes ${h.a('myeongye-hweson', 'defamation')} instead.</p>
<p>The Supreme Court does not treat every rude or unpleasant remark as an insult. Words must be capable of lowering the person's social standing. Irritation, a rough tone or legitimate criticism may fall outside the offence.</p>
<p><strong>Publicity</strong> (gongyeonseong, 공연성) is required. Group chats, comment sections and live-stream chats usually meet it. Abuse in a one-to-one conversation normally does not, unless the listener was likely to spread it. The victim must also be <strong>identifiable</strong>: if only a game nickname or user ID was targeted and nobody could tell who the real person is, a court may find no victim was identified.</p>

<h2>Complaint-only offence and the deadline</h2>
<p>Under ${h.src('hyeong312', 'Criminal Act article 312(1)')}, insult is prosecuted only on a complaint. Police may know about the case, but the prosecutor cannot charge it without the victim's complaint (goso, 고소). ${h.src('hyeongso230', 'Criminal Procedure Act article 230(1)')} bars a complaint filed more than ${h.num(MOIS)} months after the victim learned who the offender is. If something beyond your control prevented filing, the period starts when that obstacle ends.</p>
<p>"Knowing the offender" does not require a name or address; it means knowing enough to identify the person. If an anonymous account posted the abuse and you had no idea who ran it, the period arguably has not started. The first day is not counted, so the deadline is the same calendar date ${h.num(MOIS)} months later, moved to the next working day if it falls on a Saturday or public holiday (article 66).</p>
${tableau(h, false)}
<p>The engine computed every row above. As rows three and five show, learning the offender's identity later pushes the complaint deadline back. The limitation period, however, starts on the day of the insult, so a very late discovery can leave a complaint period that outlasts the limitation period itself.</p>

<h2>Limitation period: ${h.num(h.M.prescriptionDe('insult'))} years from the insult</h2>
<p>Because the maximum sentence is ${h.num(I.prisonMax)} year, ${h.src('hyeongso249', 'Criminal Procedure Act article 249')} gives a limitation period of ${h.num(h.M.prescriptionDe('insult'))} years. The day of the insult counts as day one, so the period ends the day before the same date ${h.num(h.M.prescriptionDe('insult'))} years later. Filing a complaint does not stop the clock; only an indictment does. File early enough for the police to finish their work.</p>

<h2>Withdrawing a complaint and co-offenders</h2>
<p>Under ${h.src('hyeongso232', 'article 232')}, a complaint can be withdrawn until the first-instance judgment is pronounced. Once withdrawn it cannot be filed again, and the court dismisses the prosecution. If you withdraw as part of a settlement, get the money first and file the withdrawal second; the settlement amount is whatever both sides agree, with no legal scale. When several people insulted you together, a complaint or withdrawal against one applies to all of them (article 233).</p>

<h2>How to file</h2>
<ul>
<li>Evidence: screenshots showing the date, time, chat room name or post URL. A recording must be one you made as a party to the conversation.</li>
<li>Where: the civil affairs desk of the local police station, or the National Police Agency cybercrime reporting site. Our ${h.a('gosojang', 'criminal complaint page')} covers the form. There is no fee.</li>
<li>Unknown offender: a user ID or nickname is enough to file; the police ask the platform to identify the account holder.</li>
<li>Language: complaints are written in Korean. Foreign residents can ask the police for an interpreter during questioning.</li>
</ul>

<h2>What this tool does not do</h2>
<ul>
<li>It does not judge whether the words amount to an insult or whether publicity and identifiability are met.</li>
<li>It does not estimate the fine a court would impose; it shows the legal maximum only.</li>
<li>It does not move deadlines for public holidays or account for suspension of the limitation period.</li>
</ul>`,
    faqs: (h) => [
      { q: `Insult offence: when does the ${MOIS}-month complaint period start?`, a: `It starts on the day you learned who the offender is, not the day of the insult (Criminal Procedure Act article 230). You need enough to identify the person, not their name or address. The deadline is the same date ${h.num(MOIS)} months later, extended to the next working day if it is a holiday. The ${h.num(h.M.prescriptionDe('insult'))}-year limitation period, however, runs from the insult itself.` },
      { q: 'Insult offence: is abuse in a private KakaoTalk chat punishable?', a: `Usually not. Article 311 requires a public insult, and a one-to-one chat is normally not public. A court may still find publicity if the other person was likely to pass the messages on. Repeated abusive messages can fall under other rules, such as the Network Act provisions on harassing messages or the stalking law.` },
      { q: 'Insult offence: can I file again after withdrawing my complaint?', a: `No. Under Criminal Procedure Act article 232(2), a person who withdraws a complaint cannot file it again for the same facts. Withdrawal is possible only until the first-instance judgment, and it leads the court to dismiss the case. If you withdraw because of a settlement, put the terms in writing and receive the payment before you sign the withdrawal.` },
      { q: 'Insult offence: will a fine leave a criminal record?', a: `Yes. A fine is a criminal penalty, so once final it is entered in the criminal record. The maximum under article 311 is ${h.num(I.prisonMax)} year or ${h.man(I.fineMax)}, and courts often impose a fine. If the complaint is withdrawn and the case dismissed, no sentence is recorded. For foreign residents, a conviction can matter at visa renewal.` },
    ],
  },
});
