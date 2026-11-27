/**
 * 범칙금 + 벌점 (경찰 현장 단속, 운전자 부과) : montant, points, 2e délai +20 %, 즉결심판 +50 %, seuils 정지/취소,
 * et le choix 범칙금 (points) / 과태료 (sans points). Montants : P.traffic via le moteur (amende, beomchikTotal).
 */
import { defineGuide, type Helpers } from '../../lib/guide-types';
import { P } from '../../lib/engine/params';
import type { Infraction } from '../../lib/engine/traffic';
import { formatPercent } from '../../lib/format';
import { speedLabel, otherLabels } from '../../lib/minis/gwatae';

const Tr = P.traffic;
const SB = Tr.speedBands;
const p0 = (x: number, l: 'ko' | 'en') => formatPercent(x, 0, l);
const KEYS: Infraction[] = ['speed20', 'speed40', 'speed60', 'speed80', 'speed100', 'speedMax', 'signal', 'phone', 'parking'];
const nom = (k: Infraction, l: 'ko' | 'en') => {
  const i = KEYS.indexOf(k);
  return i < 5 ? speedLabel(i, l) : i === 5 ? speedLabel(5, l, true) : otherLabels(l)[i - 6];
};

/** Tableau : ticket et points sur route ordinaire, montant au 2e délai, ticket et points en zone école. */
const grille = (h: Helpers) => KEYS.map((k) => {
  const a = h.M.amende(k, 'normal');
  const s = h.M.amende(k, 'school');
  const b = a.beomchik ?? 0;
  // 80 km/h 초과 : pas de 범칙금 (형사 벌금, 도로교통법 제153조·제154조) ; la case le dit au lieu d'un montant.
  const crim = (Tr.criminalSpeed as unknown as Record<string, number>)[k];
  const pas = h.lang === 'ko' ? `범칙금 없음 (형사 벌금 최대 ${h.man(crim ?? 0)})` : `No ticket (criminal fine up to ${h.won(crim ?? 0)})`;
  if (!a.beomchik && crim) return [nom(k, h.lang), pas, h.num(a.points), '–', '–', h.num(s.points)];
  return [nom(k, h.lang), h.won(b), h.num(a.points), h.won(h.M.beomchikTotal(b, 2).total), s.zoneDouble ? h.won(s.beomchik ?? 0) : '–', s.zoneDouble ? h.num(s.points) : '–'];
});
/** Seuils de 취소 : [années, points]. */
const revoke = Tr.pointsRevoke.map((pts, i) => [i + 1, pts] as const);

export default defineGuide({
  id: 'beomchikgeum',
  group: 'route',
  order: 2,
  mini: 'beomchik',
  related: ['gwataeryo', 'eumju-unjeon-beolgeum', 'gyotong-sago-hapuigeum'],
  sources: ['doroSiheng93', 'doro164', 'doro93', 'doroSiheng88', 'doro154'],
  ko: {
    slug: 'beomchikgeum',
    nav: '범칙금·벌점',
    card: '현장 단속 범칙금과 벌점, 납부기한을 넘겼을 때 금액을 계산합니다.',
    title: '범칙금 2026: 속도·신호위반 벌점과 면허정지 계산',
    description: `범칙금 2026: 경찰 현장 단속의 속도·신호위반 범칙금과 벌점, 2차 기한 ${p0(Tr.beomchikSecondSurcharge, 'ko')} 가산, 벌점 ${Tr.pointsSuspendFrom}점 면허정지 기준을 계산합니다.`,
    h1: '범칙금 2026: 금액과 벌점, 면허정지 기준',
    intro: (h) => `경찰관에게 현장에서 단속되면 운전자에게 범칙금과 벌점이 함께 부과됩니다. 벌점이 ${h.num(Tr.pointsSuspendFrom)}점에 이르면 면허가 정지되고, 범칙금을 ${h.num(Tr.beomchikDays1)}일 안에 내지 않으면 ${h.pct(Tr.beomchikSecondSurcharge, 0)}가 더 붙습니다.`,
    resume: (h) => {
      const s = h.M.amende('speed40', 'normal');
      const g = h.M.amende('signal', 'normal');
      return `범칙금은 경찰관이 교통법규를 어긴 운전자에게 현장에서 발부하는 통고처분 금액으로(도로교통법 제163조), 형벌이 아니어서 내고 나면 그 행위로 다시 처벌받지 않습니다(제164조 제3항). 금액은 ${h.src('doroSiheng93', '도로교통법 시행령 제93조와 별표8·10')}이 정하며, 승용차 기준 일반 도로 신호위반 ${h.won(g.beomchik ?? 0)}, 시속 ${h.num(SB[0].upTo)}km 초과 ${h.num(SB[1].upTo)}km 이하 속도위반 ${h.won(s.beomchik ?? 0)}입니다. 범칙금에는 운전자 본인의 벌점이 함께 붙는데, 신호위반은 ${h.num(g.points)}점, 같은 속도위반은 ${h.num(s.points)}점입니다(시행규칙 별표28). 처분벌점이 ${h.num(Tr.pointsSuspendFrom)}점 이상이면 면허가 정지되고, 1년 ${h.num(Tr.pointsRevoke[0])}점, 2년 ${h.num(Tr.pointsRevoke[1])}점, 3년 ${h.num(Tr.pointsRevoke[2])}점에 이르면 면허가 취소됩니다. 납부는 통고를 받은 날부터 ${h.num(Tr.beomchikDays1)}일 안에 하고, 넘기면 다음 ${h.num(Tr.beomchikDays2)}일 동안 ${h.pct(Tr.beomchikSecondSurcharge, 0)}를 더해 냅니다. 그래도 내지 않으면 즉결심판이 청구되며, 선고 전까지 ${h.pct(Tr.beomchikSummarySurcharge, 0)}를 더한 금액을 내면 즉결심판을 피할 수 있습니다(${h.src('doro164', '도로교통법 제164조')}, 제165조).`;
    },
    body: (h) => {
      const g = h.M.amende('signal', 'normal');
      return `
<h2>범칙금은 운전자에게, 과태료는 차 소유자에게</h2>
<p>같은 신호위반이라도 경찰관이 현장에서 잡으면 <strong>범칙금</strong>, 무인 카메라에 찍히면 <strong>과태료</strong>가 나옵니다. 범칙금은 운전자 본인에게 발부되므로 벌점이 함께 붙고, 과태료는 운전자를 모르는 상태에서 차 소유자에게 부과하므로 벌점이 없습니다. 그 대신 금액은 과태료가 조금 높습니다. 일반 도로 신호위반은 범칙금 ${h.won(g.beomchik ?? 0)}에 벌점 ${h.num(g.points)}점, 과태료는 ${h.won(g.gwatae ?? 0)}입니다.</p>
<p>카메라 단속의 사전통지를 받은 뒤 실제 운전자가 경찰서에 나가 위반을 인정하면 과태료 대신 범칙금과 벌점으로 바뀝니다. 돈을 조금 아끼는 대신 벌점을 받는 선택이므로, 이미 벌점이 쌓여 있다면 과태료로 두는 편이 안전합니다. 과태료 감경과 가산금은 ${h.a('gwataeryo', '과태료 계산')}에서 자세히 볼 수 있습니다.</p>
<p>카메라에 찍혀 우편으로 받았나요? ${h.a('gwataeryo', '과태료 계산하기')}</p>

<h2>범칙금과 벌점 표: 위반별, 장소별</h2>
<p>범칙금은 ${h.src('doroSiheng93', '시행령 별표8')}(일반)과 별표10(어린이·노인·장애인 보호구역)이, 벌점은 ${h.src('doro93', '시행규칙 별표28')}이 정합니다. 보호구역 금액과 가중 벌점은 시행령이 정한 시간대(오전 8시부터 오후 8시까지)에만 적용됩니다. 표는 계산기와 같은 엔진으로 만들었습니다.</p>
${h.table(['위반', '범칙금', '벌점', `2차 기한 (+${h.pct(Tr.beomchikSecondSurcharge, 0)})`, '어린이보호구역 범칙금', '어린이보호구역 벌점'], grille(h), '승용자동차 기준. 「–」는 보호구역 가중 규정이 없는 위반입니다.', ['l', 'r', 'r', 'r', 'r', 'r'])}
<p>속도위반 범칙금은 시속 ${h.num(SB[2].upTo)}km 초과 ${h.num(SB[3].upTo)}km 이하에서 가장 높습니다. 초과 속도가 시속 ${h.num(SB[3].upTo)}km를 넘으면 범칙금 딱지로 끝나지 않습니다. 범칙행위가 아니라 형사 사건이어서, ${h.num(SB[4].upTo)}km 이하는 ${h.man(Tr.criminalSpeed.speed100)} 이하 벌금 또는 구류(도로교통법 제154조 제9호), ${h.num(SB[4].upTo)}km 초과는 ${h.man(Tr.criminalSpeed.speedMax)} 이하 벌금 또는 구류(제153조 제2항 제2호)입니다. ${h.num(SB[4].upTo)}km 초과로 ${h.num(Tr.criminalSpeed.repeatTimes)}번 이상 운전하면 ${h.num(Tr.criminalSpeed.repeatPrisonYears)}년 이하 징역 또는 ${h.man(Tr.criminalSpeed.repeatFineMax)} 이하 벌금입니다(${h.src('doro154', '제151조의2')}). 벌점은 따로 부과됩니다.</p>

<h2>납부기한: ${h.num(Tr.beomchikDays1)}일, ${h.num(Tr.beomchikDays2)}일, 그리고 즉결심판</h2>
<p>${h.src('doro164', '도로교통법 제164조')}에 따라 범칙금은 납부통고서를 받은 날부터 ${h.num(Tr.beomchikDays1)}일 안에 냅니다. 이 기간을 넘기면 다음 ${h.num(Tr.beomchikDays2)}일 안에 통고받은 금액의 ${h.pct(Tr.beomchikSecondSurcharge, 0)}를 더해 내야 합니다. 두 번째 기간까지 지나면 경찰서장은 즉결심판을 청구합니다(제165조). 즉결심판 선고 전까지 통고받은 금액에 ${h.pct(Tr.beomchikSummarySurcharge, 0)}를 더해 내고 증명하면 청구가 취소됩니다.</p>
${h.table(['시점', '신호위반 기준 금액'], [
  [`1차 기한 (${h.num(Tr.beomchikDays1)}일) 안`, h.won(h.M.beomchikTotal(g.beomchik ?? 0, 1).total)],
  [`2차 기한 (그 뒤 ${h.num(Tr.beomchikDays2)}일) 안`, h.won(h.M.beomchikTotal(g.beomchik ?? 0, 2).total)],
  ['즉결심판 선고 전', `범칙금 + ${h.pct(Tr.beomchikSummarySurcharge, 0)}`],
], '일반 도로 신호위반, 승용자동차', ['l', 'r'])}
<p>범칙금을 내면 그 범칙행위에 대해서는 다시 처벌받지 않습니다(제164조 제3항). 반대로 끝까지 내지 않고 즉결심판에도 응하지 않으면 판사가 벌금이나 구류 같은 형을 선고할 수 있고, 이때는 형사 절차가 됩니다. 단속 자체를 다투고 싶다면 범칙금을 내지 않고 즉결심판에서 다툴 수 있습니다.</p>

<h2>벌점이 쌓이면: 면허정지와 취소</h2>
<p>벌점은 ${h.src('doro93', '시행규칙 제91조와 별표28')}에 따라 쌓입니다. 처분벌점이 ${h.num(Tr.pointsSuspendFrom)}점 이상이 되면 면허정지 처분이 나오며, 정지 일수는 원칙적으로 1점당 1일입니다. 일정 기간 동안 쌓인 벌점이 아래 기준에 이르면 면허가 취소됩니다.</p>
${h.table(['기간', '취소 기준 누산 벌점'], revoke.map(([y, pts]) => [`${h.num(y)}년간`, `${h.num(pts)}점 이상`]), '도로교통법 시행규칙 별표28', ['l', 'r'])}
<p>정지 처분을 받은 사람이 도로교통공단의 특별교통안전교육을 받으면 정지 일수가 줄어들 수 있습니다. 음주운전은 벌점과 별개로 형사처벌 대상이며, 혈중알코올농도에 따라 정지 또는 취소가 정해집니다. 기준은 ${h.a('eumju-unjeon-beolgeum', '음주운전 처벌 계산')}에서 확인할 수 있습니다.</p>

<h2>자주 생기는 오해</h2>
<ul>
<li><strong>범칙금은 전과가 아닙니다.</strong> 기한 안에 내면 형사 기록이 남지 않습니다. 즉결심판까지 가서 벌금이 선고되면 그때는 형벌입니다.</li>
<li><strong>범칙금에는 자진납부 감경이 없습니다.</strong> ${h.pct(Tr.earlyDiscount, 0)} 감경은 일부 과태료에만 있는 제도입니다.</li>
<li><strong>보호구역 가중은 시간대가 있습니다.</strong> 정해진 시간 밖이라면 일반 도로 금액과 벌점이 적용됩니다.</li>
<li><strong>사고가 나면 계산이 달라집니다.</strong> 사람을 다치게 한 사고는 사고 벌점이 더해지고, 12대 중과실이면 형사처벌 대상이 됩니다. ${h.a('gyotong-sago-hapuigeum', '교통사고 합의금 계산')}을 참고하십시오.</li>
</ul>

<h2>계산기가 하지 않는 것</h2>
<p>이 계산기는 승용자동차의 대표적인 위반만 다룹니다. 승합차·화물차·이륜차, 개인형 이동장치의 금액과 사고 벌점, 착한운전 마일리지 같은 벌점 공제는 넣지 않습니다. 이 사이트는 법률사무소가 아니며 개별 사건의 결과를 판단하지 않습니다.</p>`;
    },
    faqs: (h) => {
      const g = h.M.amende('signal', 'normal');
      const b = g.beomchik ?? 0;
      const sc = h.M.amende('speed40', 'school');
      return [
        { q: '범칙금을 기한 안에 못 내면 얼마가 되나요?', a: `통고받은 날부터 ${h.num(Tr.beomchikDays1)}일이 지나면 다음 ${h.num(Tr.beomchikDays2)}일 동안 ${h.pct(Tr.beomchikSecondSurcharge, 0)}를 더해 냅니다. 신호위반 ${h.won(b)}이라면 ${h.won(h.M.beomchikTotal(b, 2).total)}입니다. 그 기간도 넘기면 즉결심판이 청구되고, 선고 전까지 ${h.pct(Tr.beomchikSummarySurcharge, 0)}를 더해 내야 즉결심판을 피할 수 있습니다(도로교통법 제164조, 제165조). 기한은 납부통고서를 받은 날부터 셉니다.` },
        { q: '범칙금을 내면 전과가 남나요?', a: `남지 않습니다. 범칙금은 통고처분이라 기한 안에 내면 그 행위로 다시 처벌받지 않습니다(도로교통법 제164조 제3항). 다만 벌점은 운전면허에 기록됩니다. 끝까지 내지 않아 즉결심판에서 벌금이 선고되면 그때는 형벌이 됩니다. 벌점은 이후 위반과 계속 합산되므로 범칙금을 냈다고 모든 것이 끝나지는 않습니다.` },
        { q: '벌점 몇 점이면 면허정지나 취소가 되나요?', a: `처분벌점이 ${h.num(Tr.pointsSuspendFrom)}점 이상이면 면허가 정지되며 원칙적으로 1점당 1일입니다. 누산 벌점이 1년간 ${h.num(Tr.pointsRevoke[0])}점, 2년간 ${h.num(Tr.pointsRevoke[1])}점, 3년간 ${h.num(Tr.pointsRevoke[2])}점 이상이면 면허가 취소됩니다(도로교통법 시행규칙 제91조, 별표28). 그보다 적으면 정지 처분 없이 기록만 남고, 다음 위반의 벌점과 합산됩니다.` },
        { q: '범칙금과 과태료 중 무엇을 고를 수 있나요?', a: `현장 단속은 범칙금만 나옵니다. 카메라 단속은 차 소유자에게 과태료가 나오는데, 운전자가 출석해 인정하면 범칙금과 벌점으로 바뀝니다. 신호위반이면 과태료 ${h.won(g.gwatae ?? 0)}에 벌점 없음, 범칙금 ${h.won(b)}에 벌점 ${h.num(g.points)}점이므로 벌점이 많다면 과태료가 낫습니다. 이 선택은 사전통지서를 받은 뒤 의견제출 기한 안에 해야 합니다.` },
        { q: '어린이보호구역 범칙금과 벌점은 얼마인가요?', a: `시행령이 정한 시간대(오전 8시부터 오후 8시까지)에 어린이보호구역에서 시속 ${h.num(SB[0].upTo)}km 초과 ${h.num(SB[1].upTo)}km 이하로 달리다 단속되면 승용차 범칙금 ${h.won(sc.beomchik ?? 0)}, 벌점 ${h.num(sc.points)}점입니다. 일반 도로보다 금액과 벌점이 모두 높습니다(시행령 별표10, 시행규칙 별표28). 단속 시각이 그 시간대 밖이었다면 일반 도로 기준이 적용됩니다.` },
      ];
    },
  },
  en: {
    slug: 'traffic-ticket',
    nav: 'Tickets and points',
    card: 'Work out a Korean on-the-spot traffic ticket, its licence points and the late amounts.',
    title: 'Korean traffic ticket 2026: fines, points and suspension',
    description: `Korean traffic ticket (beomchikgeum) 2026: on-the-spot fines and licence points by offence, the ${p0(Tr.beomchikSecondSurcharge, 'en')} late add-on and the ${Tr.pointsSuspendFrom}-point licence suspension rule.`,
    h1: 'Korean traffic ticket 2026: fine, points and suspension',
    intro: (h) => `When a Korean police officer stops you, the driver gets a ticket and licence points. At ${h.num(Tr.pointsSuspendFrom)} points the licence is suspended, and a ticket not paid within ${h.num(Tr.beomchikDays1)} days costs ${h.pct(Tr.beomchikSecondSurcharge, 0)} more.`,
    resume: (h) => {
      const s = h.M.amende('speed40', 'normal');
      const g = h.M.amende('signal', 'normal');
      return `A traffic ticket (beomchikgeum, 범칙금) is a payment notice a Korean police officer issues to the driver on the spot (Road Traffic Act, art. 163). It is not a criminal penalty: once paid, you cannot be punished again for the same act (art. 164(3)). Amounts come from ${h.src('doroSiheng93', 'article 93 of the Enforcement Decree and its annexes 8 and 10')}. For a passenger car on an ordinary road, a red light costs ${h.won(g.beomchik ?? 0)} and speeding by ${h.num(SB[0].upTo)} to ${h.num(SB[1].upTo)} km/h costs ${h.won(s.beomchik ?? 0)}. Each ticket also puts points (beoljeom, 벌점) on the driver's licence: ${h.num(g.points)} for the red light, ${h.num(s.points)} for that speeding band. At ${h.num(Tr.pointsSuspendFrom)} points the licence is suspended, and it is revoked at ${h.num(Tr.pointsRevoke[0])} points in one year, ${h.num(Tr.pointsRevoke[1])} in two or ${h.num(Tr.pointsRevoke[2])} in three. You pay within ${h.num(Tr.beomchikDays1)} days; after that, ${h.pct(Tr.beomchikSecondSurcharge, 0)} more within the next ${h.num(Tr.beomchikDays2)} days. Beyond that, the case goes to a summary court unless you pay the ticket plus ${h.pct(Tr.beomchikSummarySurcharge, 0)} before the ruling (${h.src('doro164', 'arts. 164')} and 165).`;
    },
    body: (h) => {
      const g = h.M.amende('signal', 'normal');
      return `
<h2>Ticket for the driver, camera fine for the owner</h2>
<p>The same red light can lead to two different penalties in Korea. If a police officer stops you, you get a <strong>ticket</strong> (beomchikgeum, 범칙금). If a camera catches the car, the registered owner gets an <strong>administrative fine</strong> (gwataeryo, 과태료). The ticket is personal to the driver, so it comes with licence points. The camera fine goes to the owner without knowing who drove, so it carries no points, but it costs a little more. For a red light on an ordinary road: ticket ${h.won(g.beomchik ?? 0)} plus ${h.num(g.points)} points, camera fine ${h.won(g.gwatae ?? 0)}.</p>
<p>After a camera's advance notice, the real driver can go to the police and admit the offence. The camera fine then becomes a ticket with points. You save a little money and take the points, so a driver who already has points is usually better off leaving it as a camera fine. Discounts and surcharges on camera fines are covered on ${h.a('gwataeryo', 'the camera fine page')}.</p>
<p>Caught on camera and notified by post? ${h.a('gwataeryo', 'Work out the camera fine')}</p>

<h2>Korean traffic ticket amounts and points by offence and place</h2>
<p>Ticket amounts come from ${h.src('doroSiheng93', 'annex 8 of the Enforcement Decree')} (ordinary roads) and annex 10 (child, senior and disability protection zones). Points come from ${h.src('doro93', 'annex 28 of the Enforcement Rule')}. Protection-zone amounts and doubled points apply only during the hours set by the decree, 8 am to 8 pm. The table uses the same engine as the calculator.</p>
${h.table(['Offence', 'Ticket', 'Points', `Second window (+${h.pct(Tr.beomchikSecondSurcharge, 0)})`, 'Child-zone ticket', 'Child-zone points'], grille(h), 'Passenger car. A dash means the offence has no protection-zone rate.', ['l', 'r', 'r', 'r', 'r', 'r'])}
<p>The speeding ticket is highest between ${h.num(SB[2].upTo)} and ${h.num(SB[3].upTo)} km/h over the limit. Above ${h.num(SB[3].upTo)} km/h over, there is no ticket: it is a criminal offence. Up to ${h.num(SB[4].upTo)} km/h over, the penalty is a fine of up to ${h.won(Tr.criminalSpeed.speed100)} or short detention (Road Traffic Act art. 154(9)); above ${h.num(SB[4].upTo)} km/h over, a fine of up to ${h.won(Tr.criminalSpeed.speedMax)} or detention (art. 153(2)(2)). Driving more than ${h.num(SB[4].upTo)} km/h over ${h.num(Tr.criminalSpeed.repeatTimes)} times or more carries up to ${h.num(Tr.criminalSpeed.repeatPrisonYears)} year in prison or a fine of up to ${h.won(Tr.criminalSpeed.repeatFineMax)} (${h.src('doro154', 'art. 151-2')}). Points are added on top.</p>

<h2>Deadlines: ${h.num(Tr.beomchikDays1)} days, ${h.num(Tr.beomchikDays2)} more, then summary court</h2>
<p>Under ${h.src('doro164', 'article 164 of the Road Traffic Act')}, you pay within ${h.num(Tr.beomchikDays1)} days of receiving the notice. Miss that and you have ${h.num(Tr.beomchikDays2)} more days, at ${h.pct(Tr.beomchikSecondSurcharge, 0)} on top. After the second window, the police chief asks a summary court (jeukgyeol simpan, 즉결심판) to rule (art. 165). Paying the ticket plus ${h.pct(Tr.beomchikSummarySurcharge, 0)} before the ruling, with proof, cancels that request.</p>
${h.table(['When you pay', 'Red-light ticket'], [
  [`Within ${h.num(Tr.beomchikDays1)} days`, h.won(h.M.beomchikTotal(g.beomchik ?? 0, 1).total)],
  [`Within the next ${h.num(Tr.beomchikDays2)} days`, h.won(h.M.beomchikTotal(g.beomchik ?? 0, 2).total)],
  ['Before the summary ruling', `ticket + ${h.pct(Tr.beomchikSummarySurcharge, 0)}`],
], 'Red light on an ordinary road, passenger car', ['l', 'r'])}
<p>Paying ends the matter: you cannot be punished again for that act (art. 164(3)). If you never pay and do not settle before the summary ruling, a judge can impose a criminal fine or short detention, and the case becomes criminal. If you want to contest the stop itself, you can decline to pay and argue it before the summary court.</p>

<h2>When points add up: suspension and revocation</h2>
<p>Points accumulate under ${h.src('doro93', 'article 91 and annex 28 of the Enforcement Rule')}. From ${h.num(Tr.pointsSuspendFrom)} points, the licence is suspended, as a rule for one day per point. The licence is revoked when the points within a set period reach the thresholds below.</p>
${h.table(['Period', 'Points that revoke the licence'], revoke.map(([y, pts]) => [`${h.num(y)} year${y > 1 ? 's' : ''}`, `${h.num(pts)} or more`]), 'Road Traffic Act Enforcement Rule, annex 28', ['l', 'r'])}
<p>A suspended driver who completes the special road-safety course run by the Korea Road Traffic Authority can have the suspension shortened. Drink-driving is a crime on top of any points, and the licence is suspended or revoked depending on the blood alcohol level; see ${h.a('eumju-unjeon-beolgeum', 'the drink-driving penalty page')}.</p>

<h2>Common misunderstandings</h2>
<ul>
<li><strong>A ticket is not a criminal record.</strong> Paid on time, it leaves none. A fine imposed by the summary court is a criminal penalty.</li>
<li><strong>Tickets get no early-payment discount.</strong> The ${h.pct(Tr.earlyDiscount, 0)} cut exists only for some camera fines.</li>
<li><strong>Protection-zone rates have hours.</strong> Outside those hours, the ordinary-road amount and points apply.</li>
<li><strong>A crash changes everything.</strong> Injuring someone adds accident points, and the 12 serious-fault offences are prosecuted. See ${h.a('gyotong-sago-hapuigeum', 'the car accident settlement page')}.</li>
</ul>

<h2>What the calculator does not cover</h2>
<p>The calculator handles the main offences for passenger cars. It leaves out vans, lorries, motorcycles and e-scooters, accident points, and point credits such as the safe-driving mileage scheme. This site is not a law firm and does not predict the outcome of any case.</p>`;
    },
    faqs: (h) => {
      const g = h.M.amende('signal', 'normal');
      const b = g.beomchik ?? 0;
      const sc = h.M.amende('speed40', 'school');
      return [
        { q: 'What if I pay a Korean traffic ticket late?', a: `After ${h.num(Tr.beomchikDays1)} days you have ${h.num(Tr.beomchikDays2)} more days to pay, with ${h.pct(Tr.beomchikSecondSurcharge, 0)} added: a ${h.won(b)} red-light ticket becomes ${h.won(h.M.beomchikTotal(b, 2).total)}. After that the case goes to a summary court, unless you pay the ticket plus ${h.pct(Tr.beomchikSummarySurcharge, 0)} before the ruling (Road Traffic Act, arts. 164 and 165).` },
        { q: 'Does a Korean traffic ticket give me a criminal record?', a: `No. A ticket is an administrative notice: once paid on time, you cannot be punished again for the same act (Road Traffic Act, art. 164(3)). The points stay on your licence record. Only if you never pay and a summary court imposes a fine does it become a criminal penalty.` },
        { q: 'How many points before my Korean licence is suspended?', a: `From ${h.num(Tr.pointsSuspendFrom)} points the licence is suspended, as a rule for one day per point. It is revoked at ${h.num(Tr.pointsRevoke[0])} points within one year, ${h.num(Tr.pointsRevoke[1])} within two years or ${h.num(Tr.pointsRevoke[2])} within three years (Enforcement Rule, art. 91 and annex 28).` },
        { q: 'Can I choose a camera fine instead of a ticket?', a: `Only for camera cases. A police stop always produces a ticket. A camera produces an owner fine; if the driver comes forward, it becomes a ticket with points. For a red light that is ${h.won(g.gwatae ?? 0)} with no points against ${h.won(b)} plus ${h.num(g.points)} points.` },
        { q: 'How much is a school-zone speeding ticket in Korea?', a: `Speeding by ${h.num(SB[0].upTo)} to ${h.num(SB[1].upTo)} km/h in a child protection zone between 8 am and 8 pm costs ${h.won(sc.beomchik ?? 0)} for a passenger car, with ${h.num(sc.points)} points. Both are higher than on an ordinary road (Enforcement Decree annex 10, Enforcement Rule annex 28).` },
      ];
    },
  },
});
