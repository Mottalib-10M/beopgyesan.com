/**
 * 사기죄 형량 : 형법 제347조 (2025-12-23 상향), 특경법 제3조 (이득액 5억·50억), 공소시효 (형사소송법 제249조).
 * Aucune fourchette de 양형기준 : non vérifiée, donc non publiée.
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan, displayDate } from '../../lib/format';
import { peine, loi, prescriptionFraude, type FraudId } from '../../lib/minis/sagi';

const F = P.penal.offences;
const GAINS = [5_000_000, 30_000_000, 150_000_000, 499_000_000, 800_000_000, 6_000_000_000];
const q = (h: Helpers, g: number) => h.M.fraudeQualif(g) as FraudId;

export default defineGuide({
  id: 'sagijoe',
  group: 'penal',
  order: 4,
  mini: 'sagi',
  related: ['gosojang', 'jiphaeng-yuye', 'minsa-sosong', 'jeonse-sagi', 'jigeup-myeongnyeong'],
  sources: ['hyeong347', 'teukgyeong3', 'hyeongso249', 'hyeong62'],
  ko: {
    slug: 'sagijoe',
    nav: '사기죄 형량',
    card: '속여서 얻은 금액으로 형법·특경법 중 무엇이 적용되는지, 법정형과 공소시효를 계산합니다.',
    title: `사기죄 형량 2026: 징역 ${F.fraud.prisonMax}년·벌금 ${formatMan(F.fraud.fineMax, 'ko')} 계산`,
    description: `사기죄 형량 2026: ${displayDate(F.fraud.from, 'ko-KR')}부터 형법상 상한이 징역 ${F.fraud.prisonMax}년, 벌금 ${formatMan(F.fraud.fineMax, 'ko')}입니다. 이득액 ${formatMan(F.fraud5.gainFrom, 'ko')} 이상 특경법과 공소시효까지 계산합니다.`,
    h1: '사기죄 형량 2026: 이득액별 법정형과 공소시효',
    intro: (h) => `사기죄의 법정형은 ${h.date(F.fraud.from)}부터 ${peine('fraud', 'ko')}입니다. 속여서 얻은 금액이 ${h.man(F.fraud5.gainFrom)} 이상이면 특경법이 적용되어 하한이 생깁니다.`,
    resume: (h) => `사기죄는 사람을 속여 재물을 넘겨받거나 재산상 이익을 얻을 때 성립하며, 형법 제347조가 처벌합니다. ${h.date(F.fraud.from)}부터 법정형이 ${F.fraud.prisonMax}년 이하의 징역 또는 ${h.man(F.fraud.fineMax)} 이하의 벌금으로 높아졌습니다. 그 전에는 ${F.fraud.prisonMaxBefore}년 이하 징역 또는 ${h.man(F.fraud.fineMaxBefore)} 이하 벌금이었고, 범죄와 형벌은 행위 당시의 법을 따르므로(형법 제1조 제1항) 개정 전에 끝난 범행에는 옛 상한이 적용됩니다. 속여서 얻은 금액(이득액)이 ${h.man(F.fraud5.gainFrom)} 이상이면 「특정경제범죄 가중처벌 등에 관한 법률」(특경법) 제3조에 따라 ${F.fraud5.prisonMin}년 이상의 유기징역, ${h.man(F.fraud50.gainFrom)} 이상이면 무기 또는 ${F.fraud50.prisonMin}년 이상의 징역으로 무거워지고, 이득액 이하의 벌금을 함께 선고할 수도 있습니다. 공소시효는 형법상 사기 ${prescriptionFraude('fraud')}년, 특경법 제3조 제1항 제2호 ${prescriptionFraude('fraud5')}년, 제1호 ${prescriptionFraude('fraud50')}년입니다(형사소송법 제249조). 이 숫자는 법이 허용하는 범위일 뿐이고, 실제 형량은 판사가 피해 회복과 합의, 전과를 보고 정합니다.`,
    body: (h) => `
<h2>사기죄가 성립하려면</h2>
<p>${h.src('hyeong347', '형법 제347조')}의 사기죄는 네 단계가 이어져야 성립합니다. 먼저 상대방을 속이는 행위(기망)가 있고, 상대방이 그 말을 믿어 착오에 빠지며, 그 착오 때문에 돈이나 물건을 건네거나 채무를 면제해 주는 처분행위를 하고, 그 결과 범인이나 제3자가 재산상 이익을 얻어야 합니다. 처음부터 갚을 생각이나 능력이 없으면서 돈을 빌린 경우, 없는 물건을 판다며 중고거래 대금을 받은 경우, 투자 수익을 부풀려 투자금을 모은 경우가 대표적입니다.</p>
<p>반대로 빌릴 때는 갚을 생각이 있었는데 나중에 사정이 나빠져 못 갚은 것은 단순한 채무불이행이어서 사기가 되지 않습니다. 수사기관과 법원은 돈을 받을 당시의 재산 상태, 수입, 거짓말의 내용을 보고 처음부터 속일 의도가 있었는지를 판단합니다. 이 판단이 사건의 승패를 가르는 경우가 많습니다.</p>

<h2>${h.date(F.fraud.from)} 개정: 상한이 올랐습니다</h2>
<p>형법 개정으로 사기죄의 법정형은 ${peine('fraud', 'ko')}이 되었습니다. 개정 전에는 ${peine('fraud', 'ko', true)}이었습니다. 다만 범죄의 성립과 처벌은 행위 당시의 법률을 따르므로(형법 제1조 제1항), 개정일 전에 끝난 범행에는 옛 상한이 그대로 적용됩니다. 여러 번에 걸친 범행이 하나의 범죄(포괄일죄)로 묶이고 그 기간이 개정일 앞뒤에 걸쳐 있으면, 판례는 전체에 새 법을 적용합니다. 범행이 언제 끝났는지가 형의 상한을 바꾸는 셈입니다.</p>

<h2>이득액이 크면 특경법: ${h.man(F.fraud5.gainFrom)}과 ${h.man(F.fraud50.gainFrom)}</h2>
<p>속여서 얻은 재물이나 이익의 가액(이득액)이 일정 금액을 넘으면 ${h.src('teukgyeong3', '특경법 제3조')}가 형법보다 먼저 적용됩니다. 특경법은 상한이 아니라 하한을 정하는 것이 특징입니다. 형법상 사기는 벌금형도 가능하지만, 특경법 사기는 징역형만 정해져 있어 벌금만으로 끝날 수 없습니다.</p>
${h.table(['이득액', '적용 법조', '법이 허용하는 형', '공소시효'], (['fraud', 'fraud5', 'fraud50'] as FraudId[]).map((id) => [
  id === 'fraud' ? `${h.man(F.fraud5.gainFrom)} 미만` : id === 'fraud5' ? `${h.man(F.fraud5.gainFrom)} 이상 ${h.man(F.fraud50.gainFrom)} 미만` : `${h.man(F.fraud50.gainFrom)} 이상`,
  F[id].law, peine(id, 'ko'), `${prescriptionFraude(id)}년`]), `형법 제347조(${h.date(F.fraud.from)} 이후 범행), 특경법 제3조 제1항, 형사소송법 제249조`, ['l', 'l', 'l', 'r'])}
<p>특경법이 적용되면 법원은 이득액 이하에 상당하는 벌금을 징역형과 함께 선고할 수 있습니다(제3조 제2항). 반드시 붙이는 것은 아니고 판사의 재량입니다. 유기징역의 최고는 ${F.fraud5.prisonMax}년입니다(형법 제42조).</p>

<h2>계산 예시: 금액에 따라 달라지는 법정형</h2>
${h.table(['이득액', '적용 법조', '법이 허용하는 형', '공소시효'], GAINS.map((g) => { const id = q(h, g); return [h.man(g), F[id].law, peine(id, 'ko'), `${prescriptionFraude(id)}년`]; }), `계산기와 같은 엔진으로 계산했습니다. 피해자 1명, ${h.date(F.fraud.from)} 이후 범행 기준.`, ['r', 'l', 'l', 'r'])}
<p>${h.man(499_000_000)}과 ${h.man(F.fraud5.gainFrom)}은 금액 차이가 작아도 적용 법률이 달라집니다. 그래서 수사와 재판에서는 이득액을 얼마로 계산하느냐가 자주 다툼이 됩니다. 담보를 잡고 돈을 받았거나 일부를 돌려준 경우에도, 판례는 원칙적으로 속여서 받은 금액 전체를 이득액으로 봅니다.</p>

<h2>피해자가 여러 명이면 금액을 합치나</h2>
<p>여러 피해자를 각각 속였다면 피해자마다 별개의 사기죄가 되고, 특경법의 이득액도 피해자별로 따로 계산하는 것이 원칙입니다. 같은 피해자를 같은 방법으로 여러 번 속인 경우에는 하나의 범죄로 보아 금액을 합칩니다. 계산기도 같은 피해자에게서 받은 금액을 넣도록 되어 있습니다. 피해자별 금액이 모두 기준 아래여도 여러 죄를 함께 재판하면 경합범 가중(형법 제38조)으로 형의 상한이 올라갈 수 있습니다.</p>

<h2>공소시효: 범행이 끝난 날부터</h2>
<p>공소시효는 범행이 끝난 때부터 진행하며, 기간은 법정형의 최고를 기준으로 정합니다(${h.src('hyeongso249', '형사소송법 제249조')}). 형법상 사기는 상한이 올라갔어도 개정 전과 같이 ${prescriptionFraude('fraud')}년 구간에 있습니다. 무기징역이 가능한 ${h.man(F.fraud50.gainFrom)} 이상 사기는 ${prescriptionFraude('fraud50')}년입니다. 사기죄는 친고죄가 아니므로 ${P.penal.complaintMonths}개월 고소기간 같은 제한이 없고, 피해자가 고소하지 않아도 수사할 수 있습니다. 고소장 작성과 기간 계산은 ${h.a('gosojang', '고소 기간과 공소시효 계산')}에서 볼 수 있습니다.</p>

<h2>실제 형량은 어떻게 정해지나</h2>
<p>법정형은 판사가 넘을 수 없는 범위일 뿐입니다. 실제 선고형은 대법원 양형위원회의 사기범죄 양형기준을 참고해 정하는데, 이 사이트는 양형기준의 구간별 수치를 확인하지 못해 싣지 않습니다. 일반적으로 피해 회복 여부, 피해자와의 합의와 처벌불원 의사, 범행 횟수와 수법, 동종 전과가 크게 작용합니다. 사기죄는 반의사불벌죄가 아니어서 합의해도 공소가 기각되지 않지만, 합의는 형을 정할 때 유리한 사정으로 참작됩니다.</p>
<p>선고형이 징역 ${P.suspended.prisonMax}년 이하이면 집행유예를 붙일 수 있습니다. 특경법처럼 하한이 높은 죄도 작량감경(형법 제53조)으로 형이 낮아지면 집행유예가 가능해질 수 있습니다. 유예기간과 그 효과는 ${h.a('jiphaeng-yuye', '집행유예 기간 계산')}에서 다룹니다. 상습으로 저지르면 형이 가중되고(형법 제351조), 미수범도 처벌합니다(제352조).</p>

<h2>피해자라면: 고소와 돈 돌려받기</h2>
<p>형사 절차는 처벌을 위한 것이어서 피해금이 저절로 돌아오지는 않습니다. 형사재판 중에 배상명령을 신청하면(소송촉진 등에 관한 특례법 제25조) 별도 소송 없이 판결에 배상 금액을 넣어 달라고 할 수 있습니다. 액수에 다툼이 있으면 법원이 배상명령을 하지 않을 수 있으므로, 그때는 ${h.a('minsa-sosong', '민사소송 비용 계산')}이나 상대가 돈을 받은 사실을 인정한다면 ${h.a('jigeup-myeongnyeong', '지급명령 신청')}을 함께 검토합니다. 전세 보증금을 노린 사기는 ${h.a('jeonse-sagi', '전세사기 피해 지원')}에 따로 정리했습니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<p>계산기는 이득액과 범행 시점만으로 적용 법조, 법정형, 공소시효를 보여 줍니다. 컴퓨터등사용사기, 보험사기, 전기통신금융사기처럼 다른 조문이나 특별법이 적용되는 사기는 계산하지 않고, 공범 여부나 경합범 가중도 반영하지 않습니다. 유죄인지, 실제로 몇 년이 선고될지는 알려 주지 않습니다. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 자문을 하지 않습니다.</p>`,
    faqs: (h) => [
      { q: '사기죄 형량이 징역 20년으로 바뀐 건 언제부터인가요?', a: `${h.date(F.fraud.from)}부터 형법 제347조의 법정형이 ${peine('fraud', 'ko')}으로 바뀌었습니다. 그 전에는 ${peine('fraud', 'ko', true)}이었습니다. 처벌은 행위 당시의 법을 따르므로(형법 제1조 제1항) 개정일 전에 끝난 범행에는 옛 상한이 적용됩니다.` },
      { q: '사기죄 이득액이 5억 원을 넘으면 처벌이 어떻게 달라지나요?', a: `이득액이 ${h.man(F.fraud5.gainFrom)} 이상이면 특경법 제3조가 적용되어 ${peine('fraud5', 'ko')}, ${h.man(F.fraud50.gainFrom)} 이상이면 ${peine('fraud50', 'ko')}이 됩니다. 벌금형만으로 끝날 수 없고, 이득액 이하의 벌금을 함께 선고받을 수도 있습니다. 기준 금액은 같은 피해자에게서 받은 돈을 기준으로 보며, 일부를 돌려줬더라도 원칙적으로 받은 금액 전체가 이득액이 됩니다.` },
      { q: '사기죄 공소시효는 몇 년인가요?', a: `형사소송법 제249조에 따라 형법상 사기와 이득액 ${h.man(F.fraud50.gainFrom)} 미만 특경법 사기는 ${prescriptionFraude('fraud')}년, ${h.man(F.fraud50.gainFrom)} 이상은 ${prescriptionFraude('fraud50')}년입니다. 시효는 범행이 끝난 날부터 셉니다. 친고죄가 아니어서 고소기간 제한은 없고, 피해자가 고소하지 않아도 수사할 수 있습니다. 개정 전 범행도 상한이 낮았을 뿐 같은 시효 구간에 속합니다.` },
      { q: '사기죄 피해금을 돌려주고 합의하면 처벌받지 않나요?', a: `사기죄는 반의사불벌죄가 아니므로 합의해도 수사와 재판은 계속됩니다. 다만 피해 회복과 처벌불원 의사는 형을 정할 때 크게 참작되어, 선고형이 징역 ${P.suspended.prisonMax}년 이하라면 집행유예를 받을 가능성이 높아집니다. 결과를 보장하지는 않습니다. 피해금은 형사재판 중 배상명령 신청으로 돌려받을 수도 있습니다.` },
      { q: '사기죄 피해자가 여러 명이면 금액을 합쳐서 특경법을 적용하나요?', a: `원칙적으로 아닙니다. 피해자마다 별개의 사기죄가 되어 이득액도 피해자별로 따로 봅니다. 같은 피해자를 같은 방법으로 여러 번 속였다면 하나의 범죄로 보아 합칩니다. 여러 죄를 함께 재판하면 경합범 가중(형법 제38조)으로 상한이 올라갈 수 있습니다. 그래서 피해자별 금액이 작아도 형이 가볍다고 단정할 수 없습니다.` },
    ],
  },
  en: {
    slug: 'fraud-offence',
    nav: 'Fraud penalties',
    card: 'See which law applies to a fraud by the amount taken, the maximum penalty and the limitation period.',
    title: `Fraud offence Korea 2026: up to ${F.fraud.prisonMax} years, penalty calculator`,
    description: `Fraud offence Korea 2026: since ${displayDate(F.fraud.from, 'en-GB')} the Criminal Act allows ${F.fraud.prisonMax} years or a ${formatMan(F.fraud.fineMax, 'en')} fine; frauds over ${formatMan(F.fraud5.gainFrom, 'en')} fall under a harsher law.`,
    h1: 'Fraud offence in Korea 2026: penalty by amount and limitation period',
    intro: (h) => `Since ${h.date(F.fraud.from)}, fraud under the Korean Criminal Act carries ${peine('fraud', 'en')}. From ${h.won(F.fraud5.gainFrom)} gained, a special law adds a minimum prison term.`,
    resume: (h) => `Fraud (sagijoe, 사기죄) is committed when someone deceives another person into handing over money or property, or into granting a financial benefit. Article 347 of the Korean Criminal Act punishes it. Since ${h.date(F.fraud.from)} the maximum has been ${F.fraud.prisonMax} years in prison or a ${h.won(F.fraud.fineMax)} fine; before that it was ${F.fraud.prisonMaxBefore} years or ${h.won(F.fraud.fineMaxBefore)}. Because the law in force when the act was committed applies (Criminal Act art. 1(1)), frauds completed before the amendment keep the old ceiling. When the amount obtained reaches ${h.won(F.fraud5.gainFrom)}, article 3 of the Act on the Aggravated Punishment of Specific Economic Crimes (teukgyeongbeop, 특경법) takes over: at least ${F.fraud5.prisonMin} years, and life or at least ${F.fraud50.prisonMin} years from ${h.won(F.fraud50.gainFrom)}, with an optional fine up to the amount gained. The limitation period is ${prescriptionFraude('fraud')} years for ordinary fraud and ${prescriptionFraude('fraud50')} years for the top band (Criminal Procedure Act art. 249). These are the limits the law sets; the actual sentence depends on repayment, settlement and the offender's record.`,
    body: (h) => `
<h2>When deception becomes a fraud offence in Korea</h2>
<p>Under ${h.src('hyeong347', 'article 347 of the Criminal Act')}, fraud needs four links in a chain. The offender deceives someone; the victim believes the lie; because of that mistaken belief the victim hands over money or goods, or waives a debt; and the offender or a third party gains something of value. Typical cases are borrowing money with no intention or means of repaying it, taking payment for second-hand goods that do not exist, and raising "investment" with invented returns.</p>
<p>A loan that the borrower meant to repay but later could not is a civil debt, not fraud. Police, prosecutors and judges look at the borrower's assets, income and statements at the time the money changed hands to decide whether the intent to deceive existed from the start. In practice that question decides many cases.</p>

<h2>The ${h.date(F.fraud.from)} amendment raised the ceiling</h2>
<p>The Criminal Act now allows ${peine('fraud', 'en')}; before the amendment the ceiling was ${peine('fraud', 'en', true)}. A crime is judged under the law in force when it was committed (Criminal Act art. 1(1)), so a fraud completed before the change keeps the old maximum. When a series of acts is treated as one continuing offence (pogwal ilchoe, 포괄일죄) and straddles the amendment date, Korean case law applies the new law to the whole series.</p>

<h2>Large frauds: the aggravated-punishment act</h2>
<p>Once the value obtained reaches ${h.won(F.fraud5.gainFrom)}, ${h.src('teukgyeong3', 'article 3 of the Specific Economic Crimes Act')} applies instead of the Criminal Act alone. It sets a minimum term rather than a maximum, and it has no fine-only option, so a large fraud cannot end with a fine alone. The court may also add a fine up to the amount gained (art. 3(2)); that is discretionary.</p>
${h.table(['Amount obtained', 'Provision', 'Penalty the law allows', 'Limitation'], (['fraud', 'fraud5', 'fraud50'] as FraudId[]).map((id) => [
  id === 'fraud' ? `Under ${h.won(F.fraud5.gainFrom)}` : id === 'fraud5' ? `${h.won(F.fraud5.gainFrom)} to under ${h.won(F.fraud50.gainFrom)}` : `${h.won(F.fraud50.gainFrom)} or more`,
  loi(id, 'en'), peine(id, 'en'), `${prescriptionFraude(id)} years`]), `Criminal Act art. 347 (acts on or after ${h.date(F.fraud.from)}), Specific Economic Crimes Act art. 3(1), Criminal Procedure Act art. 249`, ['l', 'l', 'l', 'r'])}

<h2>Worked examples from the calculator's engine</h2>
${h.table(['Amount obtained', 'Provision', 'Penalty the law allows', 'Limitation'], GAINS.map((g) => { const id = q(h, g); return [h.won(g), loi(id, 'en'), peine(id, 'en'), `${prescriptionFraude(id)} years`]; }), `One victim, offence committed on or after ${h.date(F.fraud.from)}.`, ['r', 'l', 'l', 'r'])}
<p>A fraud of ${h.won(499_000_000)} and one of ${h.won(F.fraud5.gainFrom)} are close in money but fall under different laws, which is why the amount gained is often contested. Even where the victim received collateral or part of the money back, courts generally count the full sum obtained by deception.</p>

<h2>Several victims: amounts are usually not added up</h2>
<p>Deceiving several people is, as a rule, a separate fraud against each of them, and the threshold of the aggravated act is checked victim by victim. Repeated deception of the same victim by the same method is one offence, and those amounts are added together. Several offences tried together can still raise the ceiling through the rule on concurrent crimes (Criminal Act art. 38).</p>

<h2>Limitation period</h2>
<p>The limitation period for prosecution (gongso sihyo, 공소시효) runs from the day the offence ended and depends on the maximum penalty (${h.src('hyeongso249', 'Criminal Procedure Act art. 249')}). Ordinary fraud stays in the ${prescriptionFraude('fraud')}-year band despite the higher ceiling; frauds of ${h.won(F.fraud50.gainFrom)} or more, punishable by life imprisonment, have ${prescriptionFraude('fraud50')} years. Fraud is not a complaint-only offence, so there is no ${P.penal.complaintMonths}-month window for the victim to file, and police can act without a complaint. Our page on ${h.a('gosojang', 'complaint deadlines and limitation periods')} covers how to file.</p>

<h2>How the real sentence is set</h2>
<p>The statutory range is only the outer limit. Judges also consult the Sentencing Commission's guidelines for fraud; we have not verified their figures and do not publish them. Repaying the victim, a settlement with a statement that the victim does not want punishment, the number of victims and any earlier fraud convictions weigh heavily. Fraud is not an offence that ends when the victim withdraws, so a settlement does not stop the case, but it counts in the offender's favour.</p>
<p>A sentence of ${P.suspended.prisonMax} years or less can be suspended. Even under the aggravated act, a reduction for mitigating circumstances (Criminal Act art. 53) can bring the term within that limit. See ${h.a('jiphaeng-yuye', 'suspended sentences and their end date')}. Habitual fraud is punished more heavily (art. 351), and attempts are punishable (art. 352).</p>

<h2>If you are the victim</h2>
<p>A criminal case punishes; it does not by itself return your money. During the criminal trial you can ask for a compensation order (baesang myeongnyeong, 배상명령) under article 25 of the Act on Special Cases concerning Expedition of Legal Proceedings, so the judgment also orders payment. The court may refuse if the amount is disputed; you then need a ${h.a('minsa-sosong', 'civil lawsuit')} or, if the debt is not denied, a ${h.a('jigeup-myeongnyeong', 'payment order')}. Deposit fraud by landlords is covered on our ${h.a('jeonse-sagi', 'jeonse fraud page')}.</p>

<h2>What this calculator does not do</h2>
<p>It applies the amount and the date to article 347 and the aggravated act. It does not cover computer fraud, insurance fraud or phone-scam laws, accomplices or concurrent-crime increases, and it says nothing about guilt or the likely sentence. We are not a law firm and give no advice on individual cases.</p>`,
    faqs: (h) => [
      { q: 'When did the Korean fraud penalty rise to 20 years?', a: `On ${h.date(F.fraud.from)}, article 347 of the Criminal Act changed to ${peine('fraud', 'en')}. Before that it was ${peine('fraud', 'en', true)}. Because the law at the time of the act applies (art. 1(1)), frauds completed before that date keep the old maximum; a continuing fraud that runs past it falls under the new one.` },
      { q: 'What changes for a fraud over ₩500 million in Korea?', a: `From ${h.won(F.fraud5.gainFrom)} obtained, the Specific Economic Crimes Act applies: ${peine('fraud5', 'en')} in prison, and ${peine('fraud50', 'en')} from ${h.won(F.fraud50.gainFrom)}. There is no fine-only option, and the court may add a fine up to the amount gained.` },
      { q: 'How long is the limitation period for fraud in Korea?', a: `Under article 249 of the Criminal Procedure Act, ordinary fraud and aggravated fraud below ${h.won(F.fraud50.gainFrom)} have ${prescriptionFraude('fraud')} years; frauds of ${h.won(F.fraud50.gainFrom)} or more have ${prescriptionFraude('fraud50')} years. The period starts when the offence ends. There is no complaint deadline, since fraud is not a complaint-only offence.` },
      { q: 'Does repaying the victim end a Korean fraud case?', a: `No. Fraud continues even if the victim withdraws, so prosecution and trial go on. Repayment and a settlement weigh strongly in sentencing, and with a term of ${P.suspended.prisonMax} years or less the court can suspend it. Nothing guarantees that outcome.` },
      { q: 'With several fraud victims, are the amounts combined?', a: `Usually not. Each victim is a separate fraud, and the ${h.won(F.fraud5.gainFrom)} threshold is checked per victim. Repeated deception of the same person by the same method is one offence and is added up. Trying several frauds together can still raise the maximum under the concurrent-crimes rule.` },
    ],
  },
});
