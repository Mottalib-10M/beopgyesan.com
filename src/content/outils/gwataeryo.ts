/**
 * 과태료 (무인 단속 카메라, 차 소유자 부과, 벌점 없음) : 금액, 별표39 자진납부 감경, 체납 가산금.
 * Tous les montants viennent de P.traffic via le moteur (amende, gwataeTotal).
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import type { Infraction, Zone } from '../../lib/engine/traffic';
import { formatPercent } from '../../lib/format';
import { speedLabel, otherLabels } from '../../lib/minis/gwatae';

const Tr = P.traffic;
const p0 = (x: number, l: 'ko' | 'en') => formatPercent(x, 0, l);
const KEYS: Infraction[] = ['speed20', 'speed40', 'speed60', 'speed80', 'signal', 'phone', 'parking'];
const nom = (k: Infraction, l: 'ko' | 'en') => {
  const i = KEYS.indexOf(k);
  return i < 3 ? speedLabel(i, l) : i === 3 ? speedLabel(3, l, true) : otherLabels(l)[i - 4];
};
const ZN = { ko: { normal: '일반 도로', school: '어린이보호구역', senior: '노인·장애인보호구역' }, en: { normal: 'Ordinary road', school: 'Child zone', senior: 'Senior zone' } };
const CASES: Array<[Infraction, Zone]> = [['signal', 'normal'], ['speed20', 'normal'], ['speed40', 'normal'], ['speed80', 'normal'], ['parking', 'normal'], ['speed40', 'school'], ['parking', 'school']];
const MONTHS = 3;
const V = Tr.speedBands.map((b) => b.upTo);

/** Lignes du tableau d'exemples : montant, payé tôt, 3e mois de retard, plafond des majorations. */
const exemples = (h: Helpers) => CASES.map(([k, z]) => {
  const a = h.M.amende(k, z);
  const base = a.gwatae ?? 0;
  return [nom(k, h.lang), ZN[h.lang][z], h.won(base), h.won(h.M.gwataeTotal(base, 0, true, a.reductible).total),
    h.won(h.M.gwataeTotal(base, MONTHS, false).total), h.won(h.M.gwataeTotal(base, 9999, false).total)];
});
const sig = () => P.traffic.fines.signal.normal;

export default defineGuide({
  id: 'gwataeryo',
  group: 'route',
  order: 1,
  mini: 'gwatae',
  related: ['beomchikgeum', 'eumju-unjeon-beolgeum', 'gyotong-sago-hapuigeum'],
  sources: ['doroSiheng88', 'doroRule146', 'jilseo24', 'doroSiheng93', 'doro93'],
  ko: {
    slug: 'gwataeryo',
    nav: '과태료 계산',
    card: '단속 카메라 과태료, 자진납부 감경, 체납 가산금을 한 번에 계산합니다.',
    title: '과태료 2026: 신호·속도위반 금액, 감경과 가산금 계산',
    description: `과태료 2026: 단속 카메라에 찍힌 신호·속도·주정차 위반 금액, 자진납부 ${p0(Tr.earlyDiscount, 'ko')} 감경 대상, 체납 가산금(최대 ${p0(Tr.lateCap, 'ko')})을 법령대로 계산합니다.`,
    h1: '과태료 2026: 단속 카메라 위반 금액과 가산금',
    intro: (h) => `무인 단속 카메라에 찍히면 차 소유자에게 과태료가 나오고 벌점은 붙지 않습니다. 일반 도로 신호위반은 ${h.won(sig()[1])}이며, 자진납부 ${h.pct(Tr.earlyDiscount, 0)} 감경은 시행규칙 별표39에 적힌 위반에만 적용됩니다.`,
    resume: (h) => {
      const s = h.M.amende('speed20', 'normal');
      return `과태료는 무인 단속 카메라 등으로 위반이 확인되었지만 운전자가 누구인지 밝혀지지 않았을 때 차 소유자(고용주등)에게 부과하는 행정상 제재입니다(도로교통법 제160조 제3항). 형벌이 아니므로 전과가 남지 않고 벌점도 없습니다. 금액은 ${h.src('doroSiheng88', '도로교통법 시행령 제88조와 별표6·7')}이 정하며, 승용차 기준 일반 도로 신호위반 ${h.won(sig()[1])}, 시속 ${V[0]}km 이하 속도위반 ${h.won(s.gwatae ?? 0)}입니다. 어린이보호구역과 노인·장애인보호구역에서는 정해진 시간대에 더 높은 금액이 적용됩니다. 사전통지를 받고 의견제출 기한 안에 자진해서 내면 ${h.pct(Tr.earlyDiscount, 0)}를 깎아 주지만, 이 감경은 ${h.src('doroRule146', '시행규칙 별표39')}에 적힌 위반(시속 ${V[0]}km 이하 속도위반, 주정차 위반 등)에만 적용되고 신호위반이나 시속 ${V[0]}km를 넘는 속도위반에는 적용되지 않습니다. 납부기한(고지 후 ${h.num(Tr.gwataeDays)}일)을 넘기면 가산금 ${h.pct(Tr.lateFirst, 0)}가 붙고, 그 뒤 매달 ${h.pct(Tr.lateMonthly)}씩 더해져 최대 ${h.pct(Tr.lateCap, 0)}까지 늘어납니다(${h.src('jilseo24', '질서위반행위규제법 제24조')}).`;
    },
    body: (h) => {
      const sg = h.M.amende('signal', 'normal');
      const pk = h.M.amende('parking', 'normal');
      return `
<h2>과태료, 범칙금, 벌금은 어떻게 다른가</h2>
<p>교통위반으로 내는 돈은 세 가지로 나뉩니다. <strong>과태료</strong>는 행정청이 부과하는 행정상 제재로, 위반한 차의 소유자에게 나옵니다. <strong>범칙금</strong>은 경찰관이 현장에서 운전자에게 발부하는 통고처분으로, 벌점이 함께 붙습니다. <strong>벌금</strong>은 법원이 선고하는 형벌이며 전과가 남습니다. 단속 카메라에 찍혀 집으로 고지서가 왔다면 대부분 과태료입니다.</p>
<p>같은 위반이라도 과태료가 범칙금보다 조금 높습니다. 일반 도로 신호위반의 경우 과태료는 ${h.won(sg.gwatae ?? 0)}, 범칙금은 ${h.won(sg.beomchik ?? 0)}에 벌점 ${h.num(sg.points)}점입니다. 차이는 운전자를 특정하지 못해 벌점을 매길 수 없는 대신 금액을 높인 데 있습니다. 현장 단속과 벌점 계산은 ${h.a('beomchikgeum', '범칙금과 벌점 계산')}에서 따로 다룹니다.</p>

<h2>과태료 금액표: 위반과 장소별</h2>
<p>금액은 ${h.src('doroSiheng88', '도로교통법 시행령 제88조')}의 별표6(일반)과 별표7(보호구역)이 정합니다. 보호구역 금액은 시행령이 정한 시간대(오전 8시부터 오후 8시까지)에 적발된 경우에만 적용됩니다. 아래 표는 이 페이지의 계산기와 같은 엔진으로 계산했습니다.</p>
${h.table(['위반', '장소', '과태료', '기한 안 자진납부', `체납 ${MONTHS}번째 달`, '가산금 상한 도달 시'], exemples(h), '승용자동차 기준. 자진납부 감경은 별표39 대상만 반영했습니다.', ['l', 'l', 'r', 'r', 'r', 'r'])}
<p>시속 ${V[2]}km를 넘는 속도위반은 초과 폭이 더 커져도 과태료가 같습니다. 초과 속도가 클수록 달라지는 것은 벌점과 형사책임인데, 과태료로 처리되면 벌점이 없으므로 이 차이가 드러나지 않습니다. 주정차 위반은 같은 장소에 오래 세워 두면 한 단계 높은 금액이 매겨질 수 있고, 계산기는 기본 금액만 보여 줍니다.</p>

<h2>자진납부 감경: ${h.pct(Tr.earlyDiscount, 0)}는 일부 위반에만</h2>
<p>과태료를 부과하기 전에 행정청은 사전통지서를 보내 의견을 낼 기회를 줍니다. 이 의견제출 기한 안에 스스로 내면 질서위반행위규제법 제18조에 따라 감경을 받을 수 있습니다. 그런데 도로교통법 과태료는 ${h.src('doroRule146', '시행규칙 제146조와 별표39')}가 감경 대상을 따로 정해 두었습니다. 별표39에 있는 것은 시속 ${V[0]}km 이하 속도위반, 주정차 위반, 좌석안전띠 미착용 같은 일부 위반뿐이고, 별표39 주석은 그 밖의 과태료를 감경하지 않는다고 적고 있습니다.</p>
<ul>
<li>주정차 위반 ${h.won(pk.gwatae ?? 0)}: 기한 안에 내면 ${h.won(h.M.gwataeTotal(pk.gwatae ?? 0, 0, true, pk.reductible).total)}</li>
<li>신호위반 ${h.won(sg.gwatae ?? 0)}: 기한 안에 내도 ${h.won(h.M.gwataeTotal(sg.gwatae ?? 0, 0, true, sg.reductible).total)} 그대로</li>
</ul>
<p>인터넷에는 모든 교통 과태료가 ${h.pct(Tr.earlyDiscount, 0)} 깎인다는 글이 많지만 법령과 다릅니다. 고지서에 감경 금액이 적혀 있지 않다면 그 위반은 감경 대상이 아닙니다.</p>

<h2>안 내면 붙는 가산금과 중가산금</h2>
<p>사전통지 기간이 지나면 정식 부과 고지서가 나오고, 납부기한은 고지 후 ${h.num(Tr.gwataeDays)}일입니다. 이 기한을 넘기면 ${h.src('jilseo24', '질서위반행위규제법 제24조')}에 따라 체납 과태료의 ${h.pct(Tr.lateFirst, 0)}가 가산금으로 붙습니다. 그 뒤에도 내지 않으면 1개월이 지날 때마다 ${h.pct(Tr.lateMonthly)}의 중가산금이 더해지고, 가산금과 중가산금을 합한 금액은 원래 과태료의 ${h.pct(Tr.lateCap, 0)}를 넘지 않습니다.</p>
<p>계산기의 체납 기간은 납부기한 다음 날부터 몇 번째 달에 있는지를 넣습니다. 1을 넣으면 첫 달로 보아 가산금 ${h.pct(Tr.lateFirst, 0)}만 붙습니다. 오래 체납하면 행정청은 예금이나 부동산을 압류할 수 있고, 자동차 관련 과태료 체납자의 자동차 등록번호판을 영치할 수 있습니다(질서위반행위규제법 제55조).</p>

<h2>운전자를 밝히면 범칙금으로 바뀐다</h2>
<p>도로교통법 제160조 제3항의 과태료는 운전자가 확인되지 않은 경우에 차 소유자에게 부과하는 것입니다. 사전통지서를 받은 뒤 실제 운전자가 경찰서에 출석해 위반을 인정하면 그 운전자에게 범칙금과 벌점이 부과되고 과태료는 나오지 않습니다. 돈은 조금 덜 내지만 벌점이 쌓여 면허정지로 이어질 수 있으므로, 벌점이 이미 많은 운전자라면 과태료가 나을 수 있습니다.</p>
<p><a data-lien-outil href="/ko/beomchikgeum/" class="font-semibold text-accent-700 underline">운전자가 범칙금으로 낼 때의 금액과 벌점 계산하기 →</a></p>

<h2>이의제기와 납부 방법</h2>
<p>위반 사실이 없거나 차를 도난당한 경우처럼 부과가 부당하다면 의견제출 기한 안에 사진 등 자료를 붙여 의견을 낼 수 있습니다. 정식 부과 뒤에는 질서위반행위규제법 제20조가 정한 기간(고지서에 적혀 있습니다) 안에 이의제기를 할 수 있고, 이의제기가 들어가면 부과 처분은 효력을 잃고 법원의 과태료 재판으로 넘어갑니다. 재판 결과에 따라 금액이 같거나 달라질 수 있으며 감경 혜택은 받을 수 없습니다.</p>
<p>납부는 고지서의 가상계좌, 경찰청 교통민원24(이파인), 위택스, 은행 자동화기기로 할 수 있습니다. 주정차 과태료는 대부분 시·군·구청이, 속도·신호 과태료는 시·도경찰청이 부과하므로 문의처도 고지서의 부과기관을 보면 됩니다.</p>

<h2>계산기가 하지 않는 것</h2>
<p>이 계산기는 승용자동차를 기준으로 시행령 별표의 금액과 법정 가산금만 계산합니다. 승합차·화물차·이륜차 금액, 같은 장소 장시간 주차에 따른 추가 금액, 지방자치단체가 따로 운영하는 감면 제도는 넣지 않습니다. 음주운전처럼 형사처벌 대상인 위반은 ${h.a('eumju-unjeon-beolgeum', '음주운전 처벌 기준')}을, 사고가 난 경우는 ${h.a('gyotong-sago-hapuigeum', '교통사고 합의금 계산')}을 참고하십시오. 이 사이트는 법률사무소가 아니며 개별 사건에 대한 자문을 하지 않습니다.</p>`;
    },
    faqs: (h) => {
      const sg = h.M.amende('signal', 'normal');
      const sc = h.M.amende('speed40', 'school');
      const b = sg.gwatae ?? 0;
      return [
        { q: `과태료는 자진납부하면 무조건 ${p0(Tr.earlyDiscount, 'ko')} 깎이나요?`, a: `아닙니다. 도로교통법 시행규칙 별표39에 적힌 위반만 ${h.pct(Tr.earlyDiscount, 0)} 감경됩니다. 시속 ${V[0]}km 이하 속도위반과 주정차 위반은 대상이지만, 신호위반과 시속 ${V[0]}km를 넘는 속도위반은 의견제출 기한 안에 내도 감경되지 않습니다. 주정차 위반이라면 기한 안에 내는 것만으로 금액이 줄어듭니다. 고지서에 감경 금액이 적혀 있는지 먼저 확인하십시오.` },
        { q: '과태료와 범칙금 중 어느 쪽이 유리한가요?', a: `일반 도로 신호위반이라면 과태료는 ${h.won(b)}이고 벌점이 없습니다. 운전자를 밝혀 범칙금으로 바꾸면 ${h.won(sg.beomchik ?? 0)}로 줄지만 벌점 ${h.num(sg.points)}점이 쌓입니다. 벌점이 ${h.num(Tr.pointsSuspendFrom)}점에 이르면 면허가 정지되므로, 벌점이 이미 있다면 과태료가 안전합니다. 현장 단속은 처음부터 범칙금이 나오므로 이 선택은 카메라 단속에만 있습니다.` },
        { q: '과태료를 안 내고 버티면 어떻게 되나요?', a: `납부기한을 넘기면 ${h.pct(Tr.lateFirst, 0)}의 가산금이 붙고, 이후 1개월마다 ${h.pct(Tr.lateMonthly)}씩 더해져 최대 ${h.pct(Tr.lateCap, 0)}까지 늘어납니다. ${h.won(b)} 과태료라면 최대 ${h.won(h.M.gwataeTotal(b, 9999, false).total)}이 됩니다. 행정청은 재산을 압류하거나 번호판을 영치할 수 있습니다(질서위반행위규제법 제24조, 제55조). 영치된 번호판은 체납액을 내야 돌려받습니다.` },
        { q: '어린이보호구역 과태료는 얼마인가요?', a: `시행령이 정한 시간대(오전 8시부터 오후 8시까지)에 어린이보호구역에서 시속 ${V[0]}km 초과 ${V[1]}km 이하로 달리다 찍히면 승용차 과태료는 ${h.won(sc.gwatae ?? 0)}입니다. 일반 도로의 같은 위반보다 높고, 이 구간은 자진납부 감경 대상도 아닙니다. 금액은 도로교통법 시행령 별표7이 정합니다.` },
        { q: '과태료를 내면 전과나 벌점이 남나요?', a: `남지 않습니다. 과태료는 형벌이 아닌 행정상 제재여서 전과 기록이 생기지 않고, 운전자를 특정하지 않으므로 벌점도 없습니다. 다만 운전자가 스스로 출석해 범칙금으로 바꾸면 그때부터 벌점이 붙습니다. 음주운전처럼 벌금형이 정해진 위반은 과태료 대상이 아니며, 과태료 고지서의 부과기관도 경찰청이나 시·군·구청 같은 행정기관입니다.` },
        { q: '과태료 이의제기는 어떻게 하나요?', a: `부과 전이라면 사전통지서의 의견제출 기한 안에 자료를 붙여 의견을 냅니다. 정식 부과 뒤에는 질서위반행위규제법 제20조의 기간 안에 부과기관에 서면으로 이의제기를 합니다. 그러면 부과 처분은 효력을 잃고 법원이 과태료 재판으로 금액을 다시 정하며, 이때는 감경을 받을 수 없습니다.` },
      ];
    },
  },
  en: {
    slug: 'administrative-fine',
    nav: 'Camera fines',
    card: 'Work out a Korean traffic camera fine, the early-payment cut and the late surcharge.',
    title: 'Korean traffic camera fine 2026: amount, discount, surcharge',
    description: `Korean traffic camera fine (gwataeryo) 2026: amount by offence and zone, the ${p0(Tr.earlyDiscount, 'en')} early-payment cut (only some offences) and the late surcharge up to ${p0(Tr.lateCap, 'en')}.`,
    h1: 'Korean traffic camera fine 2026: amount and late surcharge',
    intro: (h) => `A speed or red-light camera fine in Korea goes to the vehicle owner and carries no licence points. Running a red light on an ordinary road costs ${h.won(sig()[1])}, and the ${h.pct(Tr.earlyDiscount, 0)} early-payment cut applies only to offences listed in annex 39 of the Enforcement Rule.`,
    resume: (h) => {
      const s = h.M.amende('speed20', 'normal');
      return `An administrative fine (gwataeryo, 과태료) is the penalty a Korean authority sends to the registered owner of a vehicle when a camera records an offence and the driver is not identified (Road Traffic Act, art. 160(3)). It is not a criminal penalty: it leaves no record and adds no licence points. The amounts are set by ${h.src('doroSiheng88', 'article 88 of the Enforcement Decree and its annexes 6 and 7')}. For a passenger car on an ordinary road, a red light costs ${h.won(sig()[1])} and speeding by up to ${V[0]} km/h costs ${h.won(s.gwatae ?? 0)}; child and senior protection zones carry higher amounts during set hours. If you pay voluntarily within the comment window on the advance notice, the fine drops by ${h.pct(Tr.earlyDiscount, 0)}, but only for the offences listed in ${h.src('doroRule146', 'annex 39 of the Enforcement Rule')}, such as minor speeding and parking. Red lights and speeding by more than ${V[0]} km/h get no discount. After the ${h.num(Tr.gwataeDays)}-day payment deadline, a ${h.pct(Tr.lateFirst, 0)} surcharge is added, then ${h.pct(Tr.lateMonthly)} a month, up to ${h.pct(Tr.lateCap, 0)} in total (${h.src('jilseo24', 'Act on the Regulation of Violations of Public Order, art. 24')}).`;
    },
    body: (h) => {
      const sg = h.M.amende('signal', 'normal');
      const pk = h.M.amende('parking', 'normal');
      return `
<h2>Camera fine, ticket or criminal fine: three different things</h2>
<p>Korean traffic law uses three kinds of money penalty. An <strong>administrative fine</strong> (gwataeryo, 과태료) is imposed by the police or the local district office on the vehicle owner. A <strong>traffic ticket</strong> (beomchikgeum, 범칙금) is a notice an officer gives the driver on the spot, and it comes with licence points (beoljeom, 벌점). A <strong>criminal fine</strong> (beolgeum, 벌금) is a sentence passed by a court, and it is a conviction. If a letter arrived at home after a camera flash, it is almost always an administrative fine.</p>
<p>For the same offence the camera fine is slightly higher than the ticket. A red light on an ordinary road costs ${h.won(sg.gwatae ?? 0)} as a camera fine, against ${h.won(sg.beomchik ?? 0)} plus ${h.num(sg.points)} points as a ticket. The higher amount stands in for the points that cannot be given when nobody knows who was driving. Tickets and points are covered on ${h.a('beomchikgeum', 'the traffic ticket and points page')}.</p>

<h2>Korean traffic camera fine amounts by offence and place</h2>
<p>The amounts come from annex 6 (ordinary roads) and annex 7 (protection zones) of ${h.src('doroSiheng88', 'article 88 of the Road Traffic Act Enforcement Decree')}. Protection-zone rates apply only during the hours set by the decree, 8 am to 8 pm. The table below is computed by the same engine as the calculator.</p>
${h.table(['Offence', 'Place', 'Fine', 'Paid early', `Month ${MONTHS} overdue`, 'At the surcharge cap'], exemples(h), 'Passenger car. The early-payment cut is applied only where annex 39 allows it.', ['l', 'l', 'r', 'r', 'r', 'r'])}
<p>Above ${V[2]} km/h over the limit, the camera fine stays the same however fast you were. What grows with speed is the number of points and the risk of a criminal case, and neither shows up when the matter is handled as a camera fine. For parking, leaving the car for a long time in the same spot can move it to a higher amount; the calculator shows the basic amount only.</p>

<h2>The early-payment discount only covers some offences</h2>
<p>Before the fine is formally imposed, the authority sends an advance notice (sajeon tongji, 사전통지) and gives you time to comment. Paying voluntarily within that window can earn a reduction under article 18 of the Act on the Regulation of Violations of Public Order. For road traffic fines, however, ${h.src('doroRule146', 'article 146 and annex 39 of the Enforcement Rule')} list which offences qualify: speeding by up to ${V[0]} km/h, illegal parking, not wearing a seatbelt and a few others. A note to annex 39 says the other fines are not reduced.</p>
<ul>
<li>Parking fine of ${h.won(pk.gwatae ?? 0)}: ${h.won(h.M.gwataeTotal(pk.gwatae ?? 0, 0, true, pk.reductible).total)} if paid early</li>
<li>Red-light fine of ${h.won(sg.gwatae ?? 0)}: still ${h.won(h.M.gwataeTotal(sg.gwatae ?? 0, 0, true, sg.reductible).total)} if paid early</li>
</ul>
<p>Many websites say every traffic fine is cut by ${h.pct(Tr.earlyDiscount, 0)}. That is not what the rule says. If the notice shows no reduced amount, the offence does not qualify.</p>

<h2>What happens if you do not pay</h2>
<p>Once the comment window closes, a formal notice arrives with a payment deadline of ${h.num(Tr.gwataeDays)} days. Miss it and ${h.src('jilseo24', 'article 24 of the Act')} adds a ${h.pct(Tr.lateFirst, 0)} surcharge (gasangeum, 가산금). Each further month adds ${h.pct(Tr.lateMonthly)} (junggasangeum, 중가산금), and the two together never exceed ${h.pct(Tr.lateCap, 0)} of the original fine.</p>
<p>In the calculator, enter the month you are in after the deadline: 1 means the first month, when only the ${h.pct(Tr.lateFirst, 0)} surcharge applies. For long arrears the authority can seize bank deposits or property, and for vehicle-related fines it can remove the licence plates (Act, art. 55).</p>

<h2>Naming the driver turns the fine into a ticket</h2>
<p>The owner is charged under article 160(3) of the Road Traffic Act only when the driver is not identified. If the real driver goes to the police station after the advance notice and admits the offence, that driver receives a ticket and points instead, and the owner's fine is dropped. The ticket is cheaper, but points add up towards a suspension, so a driver who already has points may prefer to leave it as a camera fine.</p>
<p><a data-lien-outil href="/en/traffic-ticket/" class="font-semibold text-accent-700 underline">Work out the ticket and points if the driver is named →</a></p>

<h2>Objecting and paying</h2>
<p>If you did not commit the offence, or the car had been stolen, send your comments with evidence before the advance-notice deadline. After the fine is formally imposed, you can file a written objection within the period set by article 20 of the Act, which is printed on the notice. An objection cancels the fine and sends the case to a court, which sets the amount again; the early-payment discount is then lost.</p>
<p>You can pay through the virtual bank account on the notice, the police traffic portal (efine), Wetax, or a bank machine. Parking fines usually come from the city or district office, and speed or red-light fines from the provincial police agency; the issuing office is printed on the notice.</p>

<h2>What the calculator does not cover</h2>
<p>The calculator uses the passenger-car amounts in the decree annexes and the statutory surcharge only. It does not cover vans, lorries or motorcycles, the higher amount for long parking in one spot, or local relief schemes. Offences that are crimes, such as drink-driving, are explained on ${h.a('eumju-unjeon-beolgeum', 'the drink-driving penalty page')}, and crashes on ${h.a('gyotong-sago-hapuigeum', 'the car accident settlement page')}. This site is not a law firm and gives no individual legal advice.</p>`;
    },
    faqs: (h) => {
      const sg = h.M.amende('signal', 'normal');
      const sc = h.M.amende('speed40', 'school');
      const b = sg.gwatae ?? 0;
      return [
        { q: `Does every Korean camera fine get ${p0(Tr.earlyDiscount, 'en')} off if I pay early?`, a: `No. Only the offences listed in annex 39 of the Road Traffic Act Enforcement Rule get the ${h.pct(Tr.earlyDiscount, 0)} cut, such as speeding by up to ${V[0]} km/h and illegal parking. Red lights and speeding by more than ${V[0]} km/h are not reduced, even if you pay within the comment window. Check whether the advance notice shows a reduced amount.` },
        { q: 'Camera fine or traffic ticket: which is better for me?', a: `For a red light on an ordinary road, the camera fine is ${h.won(b)} with no points. If the driver comes forward, it becomes a ticket of ${h.won(sg.beomchik ?? 0)} plus ${h.num(sg.points)} points. Since ${h.num(Tr.pointsSuspendFrom)} points trigger a suspension, a driver who already has points is usually safer with the camera fine.` },
        { q: 'What happens if I ignore a Korean traffic camera fine?', a: `After the deadline a ${h.pct(Tr.lateFirst, 0)} surcharge is added, then ${h.pct(Tr.lateMonthly)} each month, up to ${h.pct(Tr.lateCap, 0)} in total. A ${h.won(b)} fine can grow to ${h.won(h.M.gwataeTotal(b, 9999, false).total)}. The authority can also seize property or remove your licence plates (Act on the Regulation of Violations of Public Order, arts. 24 and 55).` },
        { q: 'How much is a school-zone speed camera fine in Korea?', a: `Speeding by ${V[0]} to ${V[1]} km/h in a child protection zone between 8 am and 8 pm costs ${h.won(sc.gwatae ?? 0)} for a passenger car. That is higher than on an ordinary road, and this band gets no early-payment discount. The amount is set by annex 7 of the Road Traffic Act Enforcement Decree.` },
        { q: 'Does paying a camera fine give me a record or points?', a: `No. An administrative fine is not a criminal penalty, so it leaves no record, and because the driver is not identified it carries no points. Points only apply if the driver comes forward and the matter becomes a ticket. Drink-driving and other crimes are never handled as camera fines.` },
      ];
    },
  },
});
