/**
 * 명예훼손 : peines maximales (형법 제307·309조, 정보통신망법 제70조), 위법성 조각 (제310조), 반의사불벌 (제312조),
 * prescription (형사소송법 제249조). Chiffres lus dans P.penal.offences, prescription par le moteur.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import type { OffenceId } from '../../lib/engine/penal';
import { P } from '../../lib/engine/params';
import { formatMan, formatWon } from '../../lib/format';

const O = P.penal.offences;
const IDS: OffenceId[] = ['defamFact', 'defamFalse', 'pubFact', 'pubFalse', 'onlineFact', 'onlineFalse'];
const NOM: Record<string, [string, string]> = {
  defamFact: ['말로 사실 적시', 'Spoken, true facts'],
  defamFalse: ['말로 허위 사실 적시', 'Spoken, false facts'],
  pubFact: ['출판물, 사실', 'Print, true facts'],
  pubFalse: ['출판물, 허위 사실', 'Print, false facts'],
  onlineFact: ['인터넷·SNS, 사실', 'Online, true facts'],
  onlineFalse: ['인터넷·SNS, 허위 사실', 'Online, false facts'],
};
const ART: Record<string, string> = {
  defamFact: 'art. 307(1)', defamFalse: 'art. 307(2)', pubFact: 'art. 309(1)', pubFalse: 'art. 309(2)', onlineFact: 'Network Act art. 70(1)', onlineFalse: 'Network Act art. 70(2)',
};

/** Tableau des six cas, calculé par le moteur (peine lue dans P, prescription par prescriptionDe). */
const tableau = (h: Helpers, ko: boolean) => h.table(
  ko ? ['행위', '조문', '징역 상한', '벌금 상한', '공소시효'] : ['Act', 'Article', 'Max prison', 'Max fine', 'Limitation'],
  IDS.map((id) => {
    const o = h.M.offence(id);
    const n = h.M.prescriptionDe(id);
    return [NOM[id][ko ? 0 : 1], ko ? o.law : ART[id], ko ? `${h.num(o.prisonMax)}년` : `${h.num(o.prisonMax)} years`, h.man(o.fineMax), ko ? `${h.num(n)}년` : `${h.num(n)} years`];
  }),
  ko ? '명예훼손 법정형과 공소시효 (형사소송법 제249조 적용)' : 'Defamation: statutory maximum and limitation period (CPA art. 249)',
  ['l', 'l', 'r', 'r', 'r'],
);

export default defineGuide({
  id: 'myeongye-hweson',
  group: 'penal',
  order: 1,
  mini: 'myeongye',
  related: ['moyokjoe', 'gosojang', 'jiphaeng-yuye', 'naeyong-jeungmyeong'],
  sources: ['hyeong307', 'hyeong309', 'hyeong310', 'jeongtong70', 'hyeong312', 'hyeongso249'],
  ko: {
    slug: 'myeongye-hweson',
    nav: '명예훼손 처벌',
    card: '말·출판물·온라인, 사실·허위에 따라 법정 최고형과 공소시효가 달라집니다.',
    title: `명예훼손 처벌 2026: 온라인 허위사실 벌금 ${formatMan(O.onlineFalse.fineMax, 'ko')}`,
    description: `명예훼손 처벌 기준 2026: 사이버 허위사실 명예훼손 벌금 상한이 ${formatMan(O.onlineFalse.fineMaxBefore, 'ko')}에서 ${formatMan(O.onlineFalse.fineMax, 'ko')}으로 올랐습니다. 행위별 최고형과 공소시효를 계산합니다.`,
    h1: '명예훼손 처벌 2026: 행위별 최고형과 공소시효',
    intro: (h) => `명예훼손은 어떻게, 무엇을 퍼뜨렸는지에 따라 적용 조문이 달라집니다. 인터넷에 허위 사실을 올리면 징역 ${h.num(O.onlineFalse.prisonMax)}년 또는 벌금 ${h.man(O.onlineFalse.fineMax)}까지 처벌할 수 있고, 이 벌금 상한은 ${h.date(O.onlineFalse.from)}부터 적용됩니다.`,
    resume: (h) => `명예훼손죄는 여러 사람이 알 수 있는 방법으로 사실이나 허위 사실을 드러내 다른 사람의 사회적 평가를 떨어뜨리는 범죄입니다. 말로 진실한 사실을 드러내면 형법 제307조 제1항에 따라 징역이나 금고 ${h.num(O.defamFact.prisonMax)}년 이하 또는 벌금 ${h.man(O.defamFact.fineMax)} 이하, 허위 사실이면 제2항에 따라 징역 ${h.num(O.defamFalse.prisonMax)}년 이하 또는 벌금 ${h.man(O.defamFalse.fineMax)} 이하입니다. 비방할 목적으로 신문·책 같은 출판물을 쓰면 형법 제309조, 인터넷·SNS·단체 대화방을 쓰면 정보통신망법 제70조가 적용되어 형이 무거워집니다. 온라인 허위 사실 명예훼손의 벌금 상한은 ${h.date(O.onlineFalse.from)}부터 ${h.man(O.onlineFalse.fineMax)}입니다. 진실한 사실을 오로지 공공의 이익을 위해 말했다면 형법 제310조에 따라 처벌하지 않지만, 이 조항은 제307조 제1항에만 적용됩니다. 명예훼손은 반의사불벌죄여서 피해자가 처벌을 원하지 않는다는 뜻을 밝히면 처벌할 수 없습니다(제312조 제2항). 공소시효는 법정형에 따라 ${h.num(h.M.prescriptionDe('defamFact'))}년 또는 ${h.num(h.M.prescriptionDe('defamFalse'))}년입니다.`,
    body: (h) => `
<h2>명예훼손이 되려면: 공연성, 사실 적시, 특정성</h2>
<p>처벌하려면 세 가지가 모두 있어야 합니다. 첫째 <strong>공연성</strong>입니다. 불특정 또는 다수의 사람이 알 수 있는 상태여야 합니다. 대법원은 한 사람에게 말했더라도 그 사람을 통해 널리 퍼질 가능성이 있으면 공연성을 인정합니다(전파가능성 이론). 반대로 가족이나 비밀을 지킬 관계에 있는 사람에게만 말했다면 공연성이 부정될 수 있습니다.</p>
<p>둘째 <strong>사실의 적시</strong>입니다. 구체적인 사실을 드러내야 하며, "바보", "쓰레기" 같은 욕설이나 단순한 의견은 사실 적시가 아니라 ${h.a('moyokjoe', '모욕죄')}의 문제입니다. 셋째 <strong>특정성</strong>입니다. 이름을 쓰지 않았어도 이니셜, 직장, 주변 정황으로 주위 사람이 누구인지 알아볼 수 있으면 피해자가 특정된 것으로 봅니다.</p>

<h2>행위별 법정형: 말, 출판물, 온라인</h2>
<p>${h.src('hyeong307', '형법 제307조')}는 기본 조항입니다. 진실한 사실을 드러낸 경우(제1항)와 허위 사실을 드러낸 경우(제2항)를 나누고, 허위 사실은 행위자가 거짓임을 알았어야 합니다. 거짓인 줄 몰랐다면 제2항이 아니라 제1항이 적용됩니다.</p>
<p>${h.src('hyeong309', '형법 제309조')}는 신문, 잡지, 라디오, 그 밖의 출판물로 명예를 훼손한 경우이고, ${h.src('jeongtong70', '정보통신망법 제70조')}는 인터넷 게시판, 블로그, 유튜브, SNS, 단체 대화방 같은 정보통신망을 이용한 경우입니다. 두 조항 모두 「사람을 비방할 목적」이 있어야 합니다. 대법원은 드러낸 사실이 공공의 이익에 관한 것이면 비방할 목적은 부정된다고 봅니다. 비방 목적이 인정되지 않으면 형이 가벼운 제307조로 처벌합니다.</p>
${tableau(h, true)}
<p>표의 숫자는 법이 허용하는 상한입니다. 실제 판결은 초범인지, 피해 회복과 합의가 있었는지, 글이 얼마나 퍼졌는지에 따라 정해지며, 많은 사건이 벌금형으로 끝납니다. 징역형이 선고되어도 요건을 갖추면 ${h.a('jiphaeng-yuye', '집행유예')}가 붙을 수 있습니다. 허위 사실 명예훼손(제307조 제2항, 제309조 제2항, 정보통신망법 제70조 제2항)에는 징역 대신 자격정지를 선택할 수도 있습니다.</p>

<h2>2026년 개정: 사이버 허위사실 명예훼손 벌금 상한</h2>
<p>정보통신망법 제70조 제2항의 벌금 상한은 ${h.man(O.onlineFalse.fineMaxBefore)}이었으나 ${h.date(O.onlineFalse.from)}부터 ${h.man(O.onlineFalse.fineMax)}으로 올랐습니다. 같은 개정으로 제70조 제4항이 생겨, 허위 사실을 퍼뜨려 얻은 수익(조회수 수익 등)은 몰수하고 몰수할 수 없으면 그 가액을 추징합니다. 형벌은 행위한 때의 법을 따르므로(형법 제1조 제1항) 개정 전에 올린 글에는 이전 상한이 적용됩니다.</p>

<h2>처벌하지 않는 경우: 형법 제310조</h2>
<p>${h.src('hyeong310', '형법 제310조')}에 따르면 제307조 제1항의 행위가 진실한 사실로서 오로지 공공의 이익에 관한 때에는 처벌하지 않습니다. 대법원은 주된 목적이 공공의 이익이면 사적인 동기가 조금 섞여 있어도 이 조항을 적용합니다. 소비자가 실제 겪은 피해를 사실대로 적은 후기나, 공직자의 업무에 관한 진실한 비판이 대표적인 예입니다. 다만 허위 사실에는 적용되지 않고, 출판물·온라인 조항은 비방 목적 여부로 따로 판단합니다.</p>

<h2>반의사불벌죄: 피해자의 의사가 결과를 바꿉니다</h2>
<p>${h.src('hyeong312', '형법 제312조 제2항')}과 정보통신망법 제70조 제3항에 따라 명예훼손은 반의사불벌죄입니다. 고소가 없어도 수사할 수 있지만, 피해자가 처벌을 원하지 않는다는 뜻을 밝히면 법원은 공소를 기각합니다. 이 의사 표시는 1심(첫 재판) 판결 선고 전까지 할 수 있고, 한 번 철회하면 다시 처벌을 원할 수 없습니다(형사소송법 제232조). 그래서 실무에서는 합의가 사건의 결론을 좌우하는 경우가 많습니다. 합의금은 법이 정한 금액이 아니라 당사자끼리 정하는 금액입니다. 돌아가신 분의 명예를 허위 사실로 훼손한 경우(형법 제308조)는 반의사불벌죄가 아니라 고소가 있어야 하는 친고죄입니다.</p>

<h2>공소시효와 고소 절차</h2>
<p>${h.src('hyeongso249', '형사소송법 제249조')}는 법정형 장기에 따라 공소시효를 정합니다. 장기 ${h.num(O.defamFact.prisonMax)}년·${h.num(O.pubFact.prisonMax)}년인 사실 적시 명예훼손은 ${h.num(h.M.prescriptionDe('defamFact'))}년, 장기 ${h.num(O.defamFalse.prisonMax)}년 이상인 허위 사실 명예훼손은 ${h.num(h.M.prescriptionDe('defamFalse'))}년입니다. 인터넷 게시글은 글을 올린 때 범죄가 끝난 것으로 보므로(대법원 2007. 10. 25. 선고 2006도346 판결), 글이 지워지지 않고 남아 있어도 시효는 게시한 날부터 흐릅니다.</p>
<p>고소하려면 게시물 화면을 주소(URL)와 날짜가 보이게 저장하고, 작성자 아이디와 함께 관할 경찰서에 고소장을 내거나 경찰청 사이버범죄 신고시스템을 이용합니다. 접수 비용은 없습니다. 기한과 서식은 ${h.a('gosojang', '고소장 작성과 공소시효 계산')}에서 정리했습니다. 상대방에게 게시물 삭제를 먼저 요구하고 기록을 남기려면 ${h.a('naeyong-jeungmyeong', '내용증명')}을 쓸 수 있습니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<ul>
<li>실제 선고될 형량이나 벌금액을 예측하지 않습니다. 법이 허용하는 상한만 보여 줍니다.</li>
<li>공연성, 특정성, 비방 목적이 인정될지는 판단하지 않습니다. 이는 사건마다 법원이 판단합니다.</li>
<li>민사상 손해배상(위자료)은 계산하지 않습니다. 형사 처벌과 별개로 민법 제751조에 따라 청구할 수 있습니다.</li>
<li>공소시효 정지(기소, 국외 도피)는 반영하지 않습니다.</li>
</ul>`,
    faqs: (h) => [
      { q: '명예훼손, 사실을 말해도 처벌받나요?', a: `네, 처벌될 수 있습니다. 형법 제307조 제1항은 진실한 사실이라도 공연히 드러내 명예를 훼손하면 징역이나 금고 ${h.num(O.defamFact.prisonMax)}년 이하 또는 벌금 ${h.man(O.defamFact.fineMax)} 이하로 처벌합니다. 다만 그 사실이 진실하고 오로지 공공의 이익을 위한 것이었다면 제310조에 따라 처벌하지 않습니다. 개인적인 앙갚음이 주된 목적이면 이 예외가 인정되기 어렵습니다.` },
      { q: '명예훼손, 단체 대화방에 올린 글도 해당하나요?', a: `해당할 수 있습니다. 단체 대화방은 정보통신망이므로 비방할 목적이 있으면 정보통신망법 제70조가 적용됩니다. 허위 사실이면 징역 ${h.num(O.onlineFalse.prisonMax)}년 이하 또는 벌금 ${h.man(O.onlineFalse.fineMax)} 이하입니다. 참여자가 몇 명뿐이어도 캡처나 전달로 다른 사람에게 퍼질 가능성이 있으면 공연성이 인정되는 것이 판례입니다. 비방 목적이 없으면 형법 제307조가 적용됩니다.` },
      { q: '명예훼손 사건에서 합의하면 처벌이 끝나나요?', a: `명예훼손은 반의사불벌죄라서 피해자가 처벌을 원하지 않는다는 뜻을 밝히면 법원은 공소를 기각합니다(형법 제312조 제2항). 이 의사 표시는 1심 판결 선고 전까지만 효력이 있고, 한 번 밝히면 다시 처벌을 원할 수 없습니다(형사소송법 제232조). 합의금은 법정 금액이 없는 당사자 간 약정입니다.` },
      { q: '명예훼손 공소시효는 글을 지울 때까지 계속 늘어나나요?', a: `아닙니다. 대법원은 인터넷 게시글에 의한 명예훼손이 글을 올린 때 끝난다고 봅니다. 따라서 공소시효는 게시한 날부터 흐르며, 사실 적시는 ${h.num(h.M.prescriptionDe('onlineFact'))}년, 허위 사실은 ${h.num(h.M.prescriptionDe('onlineFalse'))}년입니다(형사소송법 제249조). 같은 글을 다른 곳에 다시 올리면 그때 새로운 범죄가 되어 시효도 새로 시작됩니다. 고소하려면 게시일이 보이는 캡처를 먼저 남겨 두는 것이 좋습니다.` },
      { q: '명예훼손과 모욕은 무엇이 다른가요?', a: `명예훼손은 구체적인 사실을 드러내는 것이고, 모욕은 사실 없이 욕설이나 경멸적인 표현을 하는 것입니다. 모욕죄(형법 제311조)는 징역이나 금고 ${h.num(O.insult.prisonMax)}년 이하 또는 벌금 ${h.man(O.insult.fineMax)} 이하이고, 피해자가 ${h.num(P.penal.complaintMonths)}개월 안에 고소해야 하는 친고죄입니다. 명예훼손은 고소 없이도 수사할 수 있습니다.` },
    ],
  },
  en: {
    slug: 'defamation-korea',
    nav: 'Defamation',
    card: 'Spoken, printed or online, true or false: the maximum penalty and limitation period change with each.',
    title: `Defamation Korea 2026: online lies fined up to ${formatWon(O.onlineFalse.fineMax, 'en')}`,
    description: `Defamation in Korea 2026: the maximum fine for false online statements rose from ${formatWon(O.onlineFalse.fineMaxBefore, 'en')} to ${formatWon(O.onlineFalse.fineMax, 'en')}. See the penalty and limitation period for each act.`,
    h1: 'Defamation in Korea 2026: maximum penalties and limitation',
    intro: (h) => `Korean law treats defamation as a crime, and the article that applies depends on how the statement was spread and whether it was true. False statements posted online carry up to ${h.num(O.onlineFalse.prisonMax)} years in prison or a fine of up to ${h.man(O.onlineFalse.fineMax)} for acts since ${h.date(O.onlineFalse.from)}.`,
    resume: (h) => `In South Korea, defamation (myeongye hweson, 명예훼손) is a criminal offence even when the statement is true. Saying something that lowers a person's reputation in a way others can hear is punished under Criminal Act article 307(1) by up to ${h.num(O.defamFact.prisonMax)} years or a fine of up to ${h.man(O.defamFact.fineMax)}; if the statement is knowingly false, article 307(2) allows up to ${h.num(O.defamFalse.prisonMax)} years or ${h.man(O.defamFalse.fineMax)}. Printed statements made to disparage someone fall under article 309, and online ones under article 70 of the Network Act, with higher ceilings: since ${h.date(O.onlineFalse.from)} a false online statement can be fined up to ${h.man(O.onlineFalse.fineMax)}. A true statement made solely in the public interest is not punished (article 310), but that defence covers only article 307(1). Defamation is a victim-veto offence: if the victim says they do not want punishment, the case is dismissed (article 312). The limitation period is ${h.num(h.M.prescriptionDe('defamFact'))} or ${h.num(h.M.prescriptionDe('defamFalse'))} years, depending on the maximum sentence.`,
    body: (h) => `
<h2>What counts as defamation in Korea</h2>
<p>Three elements must all be present. The first is <strong>publicity</strong> (gongyeonseong, 공연성): the statement must reach, or be able to reach, an unspecified or large number of people. The Supreme Court accepts publicity even when only one person heard it, if that person was likely to pass it on. Telling a spouse or someone bound to confidentiality may not count.</p>
<p>The second is a <strong>statement of fact</strong>. It has to describe something concrete. Abuse such as "idiot" or a bare opinion is not a statement of fact; it may be an ${h.a('moyokjoe', 'insult offence')} instead. The third is <strong>identifiability</strong>: the victim need not be named if initials, a workplace or the context let people around them recognise who is meant.</p>

<h2>Maximum penalties by type of act</h2>
<p>${h.src('hyeong307', 'Criminal Act article 307')} is the basic rule. Paragraph 1 covers true facts, paragraph 2 false facts. For paragraph 2 the speaker must have known the statement was false; an honest mistake falls back to paragraph 1.</p>
<p>${h.src('hyeong309', 'Article 309')} covers newspapers, magazines, radio and other publications, and ${h.src('jeongtong70', 'Network Act article 70')} covers websites, blogs, YouTube, social media and group chats such as KakaoTalk rooms. Both require an intent to disparage (bibang mokjeok, 비방할 목적). The Supreme Court holds that this intent is normally absent when the statement concerns a matter of public interest. Without it, the lighter article 307 applies.</p>
${tableau(h, false)}
<p>These are statutory ceilings. Real sentences depend on prior record, whether the harm was repaired, any settlement with the victim and how far the statement spread, and many cases end with a fine. A prison term can come with a ${h.a('jiphaeng-yuye', 'suspended sentence')} if the conditions are met. For the false-fact versions the court may also impose a disqualification from public rights (jagyeok jeongji, 자격정지) instead of prison.</p>

<h2>The 2026 change for false statements online</h2>
<p>The maximum fine under Network Act article 70(2) was ${h.man(O.onlineFalse.fineMaxBefore)}. From ${h.date(O.onlineFalse.from)} it is ${h.man(O.onlineFalse.fineMax)}. The same amendment added paragraph 4: money earned by spreading the falsehood, such as video ad revenue, is confiscated, or its value is collected if it cannot be seized. Criminal penalties follow the law in force when the act was done (Criminal Act article 1(1)), so posts made before that date keep the old ceiling.</p>

<h2>The public-interest defence (article 310)</h2>
<p>Under ${h.src('hyeong310', 'article 310')}, an act under article 307(1) is not punished if the statement is true and made solely for the public interest. Courts accept the defence when the public interest is the main purpose, even if a private motive is mixed in. An honest consumer review describing a real problem, or true criticism of an official's work, are typical examples. The defence never covers false statements, and for print or online cases the question is handled through the intent-to-disparage test instead.</p>

<h2>The victim decides: victim-veto offence</h2>
<p>Under ${h.src('hyeong312', 'Criminal Act article 312(2)')} and Network Act article 70(3), defamation is a victim-veto offence (banuisabulbeoljoe, 반의사불벌죄). Police can investigate without a complaint, but once the victim states they do not want the offender punished, the court dismisses the prosecution. That statement can be made until the first-instance judgment and cannot be taken back (Criminal Procedure Act article 232). In practice a settlement often decides the outcome; the amount is whatever the parties agree, not a legal scale. Defaming a dead person with false facts (article 308) is different: it is prosecuted only on a complaint.</p>

<h2>Limitation period and filing a complaint</h2>
<p>${h.src('hyeongso249', 'Criminal Procedure Act article 249')} sets the limitation period from the maximum sentence. True-fact defamation (maximum ${h.num(O.defamFact.prisonMax)} or ${h.num(O.pubFact.prisonMax)} years) expires after ${h.num(h.M.prescriptionDe('defamFact'))} years; false-fact defamation (maximum ${h.num(O.defamFalse.prisonMax)} years or more) after ${h.num(h.M.prescriptionDe('defamFalse'))} years. For online posts the offence is complete when the post goes up (Supreme Court, 25 October 2007, 2006do346), so the clock runs from the posting date even if the post stays online.</p>
<p>To file, save screenshots showing the URL and date, note the author's user ID, and submit a complaint to the local police station or through the National Police Agency's cybercrime reporting site. Filing is free. Deadlines and the form are covered on our ${h.a('gosojang', 'criminal complaint deadline page')}. To demand removal first and keep proof that you did, you can send a ${h.a('naeyong-jeungmyeong', 'certified letter')}.</p>

<h2>What this tool does not do</h2>
<ul>
<li>It does not predict the sentence or fine a court will impose; it shows the legal maximum.</li>
<li>It does not decide whether publicity, identifiability or intent to disparage will be found.</li>
<li>It does not calculate civil damages for emotional distress, which can be claimed separately under Civil Act article 751.</li>
<li>It ignores suspension of the limitation period (indictment, flight abroad).</li>
</ul>`,
    faqs: (h) => [
      { q: 'Defamation in Korea: can telling the truth be a crime?', a: `Yes. Criminal Act article 307(1) punishes true statements that harm someone's reputation in public by up to ${h.num(O.defamFact.prisonMax)} years or a fine of up to ${h.man(O.defamFact.fineMax)}. Article 310 removes the punishment only when the statement is true and made solely in the public interest. Revenge or a private dispute as the main motive usually defeats that defence.` },
      { q: 'Defamation in a KakaoTalk group chat: does it count?', a: `It can. A group chat is an information network, so Network Act article 70 applies when there is an intent to disparage. For false statements the ceiling is ${h.num(O.onlineFalse.prisonMax)} years or ${h.man(O.onlineFalse.fineMax)}. Even a small chat can meet the publicity test if members are likely to pass the message on.` },
      { q: 'Defamation case: does settling with the victim end it?', a: `Usually. Defamation is a victim-veto offence, so once the victim states they do not want punishment the court dismisses the case (Criminal Act article 312(2)). The statement must come before the first-instance judgment and cannot be withdrawn later (Criminal Procedure Act article 232). The settlement amount is negotiated, not fixed by law.` },
      { q: 'Defamation online: does the limitation period restart while the post stays up?', a: `No. The Supreme Court treats online defamation as complete when the post is published, so the limitation period runs from that day: ${h.num(h.M.prescriptionDe('onlineFact'))} years for true facts and ${h.num(h.M.prescriptionDe('onlineFalse'))} years for false facts (Criminal Procedure Act article 249). Reposting the same content is a new offence with its own clock.` },
    ],
  },
});
