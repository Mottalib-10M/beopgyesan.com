/**
 * 집행유예 : 요건 (형법 제62조), 실효·취소 (제63·64조), 효과 (제65조), 공무원 결격 (국가공무원법 제33조 4호).
 * Calcul des dates par le moteur (M.sursis).
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import { formatMan } from '../../lib/format';

const S = P.suspended;
/** Cas d'exemple : peine (années), période (années), date du jugement définitif. */
const CAS: Array<[number, number, string]> = [[0.5, 1, '2026-01-20'], [1, 2, '2026-03-10'], [1.5, 3, '2025-09-01'], [2, 3, '2026-06-30'], [S.prisonMax, S.periodMax, '2026-11-02'], [S.prisonMax + 0.5, 2, '2026-05-04']];
const ansKo = (h: Helpers, x: number) => (x % 1 ? `${Math.floor(x) ? `${h.num(Math.floor(x))}년 ` : ''}${h.num(Math.round((x % 1) * 12))}개월` : `${h.num(x)}년`);
const ansEn = (h: Helpers, x: number) => `${h.num(x, x % 1 ? 1 : 0)} year${x === 1 ? '' : 's'}`;

export default defineGuide({
  id: 'jiphaeng-yuye',
  group: 'penal',
  order: 5,
  mini: 'yuye',
  related: ['sagijoe', 'eumju-unjeon-beolgeum', 'gosojang', 'myeongye-hweson'],
  sources: ['hyeong62', 'hyeong63', 'hyeong65', 'gongmuwon33'],
  ko: {
    slug: 'jiphaeng-yuye',
    nav: '집행유예 기간',
    card: '선고형으로 집행유예가 가능한지, 유예기간과 공무원 결격이 언제 끝나는지 계산합니다.',
    title: `집행유예 2026: ${S.prisonMax}년 이하 형, 유예기간 끝나는 날 계산`,
    description: `집행유예 2026: 징역·금고 ${S.prisonMax}년 이하나 벌금 ${formatMan(S.fineMax, 'ko')} 이하에 ${S.periodMin}~${S.periodMax}년 붙습니다. 판결 확정일로 유예기간 끝나는 날과 공무원 결격 기간을 계산합니다.`,
    h1: '집행유예 2026: 요건, 유예기간 끝나는 날, 공무원 결격',
    intro: (h) => `집행유예는 징역·금고 ${S.prisonMax}년 이하 또는 벌금 ${h.man(S.fineMax)} 이하를 선고할 때 ${S.periodMin}년에서 ${S.periodMax}년까지 붙일 수 있습니다. 기간은 판결이 확정된 날부터 셉니다.`,
    resume: (h) => {
      const s = h.M.sursis(1, '2026-03-10', 2);
      return `집행유예는 형을 선고하면서 그 집행을 일정 기간 미루고, 그 기간을 무사히 마치면 형 선고의 효력을 없애 주는 제도입니다(형법 제62조, 제65조). 법원은 ${S.prisonMax}년 이하의 징역이나 금고, 또는 ${h.man(S.fineMax)} 이하의 벌금을 선고할 때 정상에 참작할 만한 사유가 있으면 ${S.periodMin}년 이상 ${S.periodMax}년 이하의 기간을 정해 집행을 유예할 수 있습니다. 다만 금고 이상의 형이 확정된 때부터 그 집행을 마치거나 면제된 뒤 ${S.barYears}년까지 사이에 저지른 죄에는 집행유예를 붙일 수 없습니다. 유예기간은 판결 확정일부터 계산하므로, 예를 들어 ${h.date('2026-03-10')}에 확정된 징역 1년, 집행유예 2년이면 ${h.date(s.fin)}에 기간이 끝납니다. 그 사이 고의로 범한 죄로 금고 이상의 실형이 확정되면 집행유예가 실효되어 원래의 형을 살게 됩니다(제63조). 금고 이상의 형에 집행유예를 받은 사람은 유예기간이 끝난 뒤 ${S.publicOfficeYears}년이 지날 때까지 국가공무원이 될 수 없습니다(국가공무원법 제33조).`;
    },
    body: (h) => `
<h2>집행유예의 요건</h2>
<p>${h.src('hyeong62', '형법 제62조 제1항')}은 세 가지를 요구합니다. 첫째, 선고하는 형이 ${S.prisonMax}년 이하의 징역 또는 금고이거나 ${h.man(S.fineMax)} 이하의 벌금이어야 합니다. 법정형이 아니라 판사가 실제로 정한 선고형이 기준입니다. 둘째, 나이, 성행, 범행 동기, 범행 후의 정황처럼 형을 정할 때 보는 사정(형법 제51조)에 비추어 참작할 사유가 있어야 합니다. 셋째, 금고 이상의 형을 선고한 판결이 확정된 때부터 그 집행을 마치거나 면제된 후 ${S.barYears}년까지의 기간에 저지른 죄가 아니어야 합니다.</p>
<p>법정형의 하한이 ${S.prisonMax}년을 넘는 죄라도 판사가 작량감경(형법 제53조)으로 형을 낮추면 선고형이 ${S.prisonMax}년 이하가 되어 집행유예가 가능해질 수 있습니다. 이득액이 큰 사기처럼 하한이 정해진 범죄에서 자주 문제 됩니다(${h.a('sagijoe', '사기죄 형량 계산')}). 벌금형의 집행유예는 2018년부터 가능해졌고, 벌금을 낼 형편이 어려운 사람을 위한 제도입니다.</p>

<h2>유예기간은 언제부터, 언제까지</h2>
<p>유예기간은 선고한 날이 아니라 판결이 확정된 날부터 시작합니다. 1심 선고 뒤 검사와 피고인 모두 상소하지 않으면 상소 기간이 끝난 다음 날 확정되고, 상소하면 상급심 판결이 확정된 날이 기준입니다. 형의 집행 기간을 셀 때는 첫날을 하루로 계산하므로(형법 제85조), 기간은 확정일로부터 정해진 햇수가 지난 해의 같은 날 전날에 끝납니다. 계산기는 이 방식으로 날짜를 냅니다.</p>
${h.table(['선고형', '유예기간', '판결 확정일', '유예기간 끝나는 날', '공무원 결격 끝'], CAS.map(([p, n, d]) => {
  const s = h.M.sursis(p, d, n);
  return s.possible ? [`징역 ${ansKo(h, p)}`, `${n}년`, h.date(d), h.date(s.fin), h.date(s.finFonctionPublique)] : [`징역 ${ansKo(h, p)}`, '-', h.date(d), `불가 (${S.prisonMax}년 초과)`, '-'];
}), '계산기와 같은 엔진으로 계산했습니다. 공무원 결격은 금고 이상의 형에만 해당합니다.', ['l', 'r', 'r', 'r', 'r'])}

<h2>집행유예에 붙는 조건</h2>
<p>법원은 집행유예를 하면서 보호관찰을 받게 하거나 사회봉사 또는 수강을 명할 수 있습니다(형법 제62조의2). 보호관찰관의 지도를 받고 주거를 옮길 때 신고하는 등 준수사항이 생깁니다. 준수사항이나 명령을 위반하고 그 정도가 무거우면 법원이 집행유예를 취소할 수 있습니다(형법 제64조 제2항). 앞의 결격 사유가 뒤늦게 밝혀진 경우에는 반드시 취소합니다(같은 조 제1항).</p>

<h2>실효: 유예기간 중 다시 범죄를 저지르면</h2>
<p>유예기간 중 고의로 범한 죄로 금고 이상의 실형을 선고받아 그 판결이 확정되면 집행유예는 효력을 잃습니다(${h.src('hyeong63', '형법 제63조')}). 그러면 유예됐던 형과 새로 받은 형을 모두 살아야 합니다. 과실범이거나 벌금형을 받은 경우, 또는 새 형에도 집행유예가 붙은 경우는 실효 사유가 아닙니다. 다만 새 범행이 유예기간 중에 있었다는 사실 자체가 다음 재판에서 무겁게 평가됩니다. 음주운전처럼 반복되기 쉬운 범죄에서 특히 조심해야 합니다(${h.a('eumju-unjeon-beolgeum', '음주운전 처벌 계산')}).</p>

<h2>기간이 끝나면: 형 선고의 효력 상실</h2>
<p>집행유예가 실효되거나 취소되지 않고 유예기간이 지나면 형 선고는 효력을 잃습니다(${h.src('hyeong65', '형법 제65조')}). 처음부터 형을 선고받지 않은 것과 같은 상태가 되어, 이후 누범 가중의 근거가 되지 않습니다. 그렇다고 유죄 판결을 받았다는 사실까지 사라지는 것은 아니어서, 수사기관의 기록에는 남을 수 있습니다.</p>

<h2>공무원 결격과 당연퇴직</h2>
<p>${h.src('gongmuwon33', '국가공무원법 제33조')}에 따라 금고 이상의 형에 집행유예를 선고받은 사람은 유예기간이 끝난 날부터 ${S.publicOfficeYears}년이 지나지 않으면 국가공무원으로 임용될 수 없습니다. 이미 공무원이라면 이 결격에 해당하는 순간 당연퇴직이 문제 됩니다(국가공무원법 제69조). 성범죄, 마약, 스토킹 범죄 등에는 더 긴 별도 결격 규정이 있으므로 해당 조문을 따로 확인해야 합니다. 벌금형에 집행유예가 붙은 경우는 금고 이상의 형이 아니므로 이 결격에 해당하지 않습니다.</p>

<h2>선고유예와 무엇이 다른가</h2>
<p>선고유예(형법 제59조)는 형의 선고 자체를 미루는 더 가벼운 처분이고, 기간이 지나면 면소된 것으로 봅니다. 집행유예는 형은 선고하되 집행만 미룹니다. 판결문에 「징역 1년에 처한다. 다만 이 판결 확정일부터 2년간 위 형의 집행을 유예한다」고 적혀 있다면 집행유예입니다.</p>

<h2>이 계산기가 하지 않는 것</h2>
<p>계산기는 선고형과 확정일로 요건 충족 여부와 날짜만 계산합니다. 판사가 실제로 집행유예를 붙일지, 앞선 전과가 결격 사유에 해당하는지는 판단하지 않습니다. 지방공무원, 군인, 각종 자격증의 결격 기간은 법마다 다르므로 해당 법을 확인하십시오. 고소와 공소시효는 ${h.a('gosojang', '고소 기간 계산')}, 명예훼손 처벌은 ${h.a('myeongye-hweson', '명예훼손 처벌 계산')}에서 볼 수 있습니다. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 자문을 하지 않습니다.</p>`,
    faqs: (h) => {
      const s = h.M.sursis(1, '2026-03-10', 2);
      return [
        { q: '집행유예는 몇 년 이하 형부터 받을 수 있나요?', a: `선고형이 징역이나 금고 ${S.prisonMax}년 이하, 또는 벌금 ${h.man(S.fineMax)} 이하여야 합니다(형법 제62조 제1항). 법정형이 아니라 실제 선고형이 기준이라 작량감경으로 형이 낮아지면 가능해질 수 있습니다. 붙일지 말지는 판사가 나이, 범행 동기, 피해 회복 같은 정상을 보고 결정하므로, 요건을 갖췄다고 반드시 받는 것은 아닙니다.` },
        { q: '집행유예 기간은 선고일부터 세나요, 확정일부터 세나요?', a: `판결 확정일부터 셉니다. 상소하지 않으면 상소 기간이 끝나 확정되고, 첫날을 하루로 계산합니다. 예를 들어 ${h.date('2026-03-10')}에 확정된 집행유예 2년은 ${h.date(s.fin)}에 끝납니다. 이 날짜까지 유예기간 중 범한 죄로 금고 이상의 실형이 확정되지 않아야 하며, 계산기에 확정일을 넣으면 끝나는 날이 바로 나옵니다.` },
        { q: '집행유예 기간 중에 또 범죄를 저지르면 어떻게 되나요?', a: `유예기간 중 고의로 범한 죄로 금고 이상의 실형이 확정되면 집행유예가 실효되어 유예된 형까지 살게 됩니다(형법 제63조). 벌금형이나 과실범은 실효 사유가 아니지만, 다음 재판에서 무겁게 평가되고 보호관찰 준수사항을 무겁게 어기면 법원이 집행유예를 취소할 수 있습니다(형법 제64조).` },
        { q: '집행유예를 받으면 공무원 시험을 볼 수 없나요?', a: `금고 이상의 형에 집행유예를 받으면 유예기간이 끝난 날부터 ${S.publicOfficeYears}년이 지날 때까지 국가공무원으로 임용될 수 없습니다(국가공무원법 제33조). 시험 응시 자격은 시험마다 확인해야 합니다. 벌금형의 집행유예는 금고 이상의 형이 아니므로 이 결격에 해당하지 않습니다. 이미 공무원이라면 당연퇴직 여부도 문제 됩니다.` },
        { q: '집행유예 기간이 끝나면 전과가 사라지나요?', a: `유예기간이 무사히 지나면 형 선고의 효력이 사라져(형법 제65조) 형을 선고받지 않은 것과 같은 효과가 생기고 누범 가중의 근거도 되지 않습니다. 다만 유죄 판결을 받았다는 사실 자체는 남아 수사기관 기록에 남을 수 있습니다. 공무원 임용 결격은 별도로 유예기간 종료 뒤 ${S.publicOfficeYears}년까지 이어집니다.` },
      ];
    },
  },
  en: {
    slug: 'suspended-sentence',
    nav: 'Suspended sentence',
    card: 'Check whether a sentence can be suspended, when the period ends and when the public-service bar lifts.',
    title: `Suspended sentence Korea 2026: ${S.prisonMax}-year cap and end date`,
    description: `Suspended sentence Korea 2026: a term of up to ${S.prisonMax} years or a fine up to ${formatMan(S.fineMax, 'en')} can be suspended for ${S.periodMin} to ${S.periodMax} years. Work out the end date and the job bar.`,
    h1: 'Suspended sentence in Korea 2026: conditions, end date, public-service bar',
    intro: (h) => `A Korean court can suspend a prison term of up to ${S.prisonMax} years, or a fine up to ${h.won(S.fineMax)}, for ${S.periodMin} to ${S.periodMax} years. The period runs from the day the judgment becomes final.`,
    resume: (h) => {
      const s = h.M.sursis(1, '2026-03-10', 2);
      return `A suspended sentence (jiphaeng yuye, 집행유예) is a sentence the court imposes but does not enforce for a set period; if the period passes without incident, the sentence loses its effect (Criminal Act arts. 62 and 65). The court may suspend a prison term (jingyeok, 징역, or geumgo, 금고) of ${S.prisonMax} years or less, or a fine of ${h.won(S.fineMax)} or less, for between ${S.periodMin} and ${S.periodMax} years, when there are mitigating circumstances. It cannot do so for a crime committed between a final prison sentence and ${S.barYears} years after that sentence was served or remitted. The period starts on the day the judgment becomes final: a one-year term suspended for two years and final on ${h.date('2026-03-10')} ends on ${h.date(s.fin)}. A final prison term for an intentional crime committed during the period cancels the suspension, and the original sentence must then be served (art. 63). A suspended prison sentence also bars appointment as a national public official until ${S.publicOfficeYears} years after the period ends (State Public Officials Act art. 33).`;
    },
    body: (h) => `
<h2>Who can get a suspended sentence</h2>
<p>${h.src('hyeong62', 'Article 62(1) of the Criminal Act')} sets three conditions. First, the sentence actually imposed must be a prison term of ${S.prisonMax} years or less, or a fine of ${h.won(S.fineMax)} or less; what counts is the sentence the judge hands down, not the statutory range. Second, the circumstances the court weighs in sentencing (age, character, motive, conduct after the offence: art. 51) must justify leniency. Third, the crime must not have been committed between a final judgment imposing imprisonment and ${S.barYears} years after that sentence ended or was remitted.</p>
<p>A crime whose minimum penalty exceeds ${S.prisonMax} years is not automatically excluded: a reduction for mitigating circumstances (jakryang gamgyeong, 작량감경, art. 53) can bring the actual term within the limit. This often matters in large frauds, which carry a minimum term (see ${h.a('sagijoe', 'fraud penalties by amount')}). Suspending a fine has been possible since 2018.</p>

<h2>When the period starts and ends</h2>
<p>The period starts on the day the judgment becomes final (hwakjeong, 확정), not on the day it is pronounced. If neither side appeals, the judgment becomes final when the appeal window closes; after an appeal, it is the day the higher court's judgment becomes final. The first day counts as a full day (Criminal Act art. 85), so the period ends on the day before the anniversary of the final judgment. The calculator and the table below use this rule.</p>
${h.table(['Term imposed', 'Suspended for', 'Final judgment', 'Period ends', 'Public-service bar ends'], CAS.map(([p, n, d]) => {
  const s = h.M.sursis(p, d, n);
  return s.possible ? [ansEn(h, p), ansEn(h, n), h.date(d), h.date(s.fin), h.date(s.finFonctionPublique)] : [ansEn(h, p), '-', h.date(d), `Not available (over ${S.prisonMax} years)`, '-'];
}), 'Computed by the calculator\'s engine. The public-service bar applies only to prison terms.', ['l', 'r', 'r', 'r', 'r'])}

<h2>Conditions attached</h2>
<p>The court can add probation, community service or a compulsory course (art. 62-2). Probation brings duties such as meeting a probation officer and reporting a change of address. A serious breach of those duties or orders allows the court to revoke the suspension (art. 64(2)); if one of the bars in article 62 is discovered later, revocation is mandatory (art. 64(1)).</p>

<h2>Lapse: a new crime during the period</h2>
<p>If a prison term for an intentional crime committed during the period becomes final, the suspension lapses (${h.src('hyeong63', 'article 63')}) and both the old and the new terms are served. A fine, a negligent offence, or a new sentence that is itself suspended does not trigger the lapse, though offending during a suspension weighs heavily at the next sentencing. Drink-driving is a common example (see ${h.a('eumju-unjeon-beolgeum', 'drink-driving penalties')}).</p>

<h2>When the period ends</h2>
<p>If the suspension has neither lapsed nor been revoked when the period ends, the sentence loses its effect (${h.src('hyeong65', 'article 65')}). The person is treated as if no sentence had been imposed, so it cannot later be used to increase a sentence for repeat offending. The conviction itself is not erased, and police records may still show it.</p>

<h2>Public-service jobs</h2>
<p>Under ${h.src('gongmuwon33', 'article 33 of the State Public Officials Act')}, a person given a suspended prison sentence cannot be appointed a national public official until ${S.publicOfficeYears} years after the period ends. A serving official who falls under this bar faces automatic retirement (art. 69). Sex, drug and stalking offences have longer separate bars. A suspended fine is not a prison sentence and does not trigger this bar.</p>

<h2>Foreign residents</h2>
<p>A criminal sentence, suspended or not, can affect a visa extension, a change of status or a naturalisation application. Immigration authorities apply their own rules, which this calculator does not cover; ask the immigration office (chulipguk oegugincheong, 출입국·외국인청) or a lawyer before relying on any date.</p>

<h2>Suspended sentence versus suspended pronouncement</h2>
<p>A suspended pronouncement (seongo yuye, 선고유예, art. 59) is milder: the court does not even pronounce the sentence, and once the period passes the case is treated as closed without conviction. A judgment that reads "one year in prison, execution suspended for two years from the date this judgment becomes final" is a suspended sentence.</p>

<h2>What this calculator does not do</h2>
<p>It checks the sentence ceiling and computes dates. It does not predict whether a judge will suspend a sentence or whether an earlier conviction triggers the bar, and it does not cover local officials, soldiers or professional licences. For complaint deadlines, see ${h.a('gosojang', 'complaint and limitation periods')}; for defamation penalties, ${h.a('myeongye-hweson', 'defamation in Korea')}. We are not a law firm and give no advice on individual cases.</p>`,
    faqs: (h) => {
      const s = h.M.sursis(1, '2026-03-10', 2);
      return [
        { q: 'What is the maximum sentence that can be suspended in Korea?', a: `A prison term of ${S.prisonMax} years or less, or a fine of ${h.won(S.fineMax)} or less (Criminal Act art. 62(1)). The test is the sentence actually imposed, so a reduction for mitigating circumstances can bring a heavier offence within reach. Whether to suspend is the judge's choice.` },
        { q: 'Does a Korean suspended sentence start at sentencing or when final?', a: `When the judgment becomes final, after the appeal window closes or after the last appeal. The first day counts in full, so a two-year suspension final on ${h.date('2026-03-10')} ends on ${h.date(s.fin)}. Until then, a new final prison term for an intentional crime would cancel it.` },
        { q: 'What happens if I offend during a suspended sentence?', a: `If a prison term for an intentional crime committed during the period becomes final, the suspension lapses and you serve the original term too (art. 63). Fines and negligent offences do not cause a lapse, but breaching probation conditions seriously can lead the court to revoke the suspension.` },
        { q: 'Can I become a Korean civil servant after a suspended sentence?', a: `Not until ${S.publicOfficeYears} years after the suspension period ends, if the suspended sentence was a prison term (State Public Officials Act art. 33). A suspended fine does not trigger this bar. Each recruitment exam may set its own conditions, so check the notice.` },
        { q: 'Is a suspended sentence erased once the period ends?', a: `The sentence loses its effect (art. 65), so it is treated as never imposed and cannot be used for repeat-offender increases. The fact of the conviction remains, and police records may still show it. Immigration authorities may also take it into account.` },
      ];
    },
  },
});
