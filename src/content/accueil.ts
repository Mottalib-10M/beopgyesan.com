/**
 * Accueil (page pilier) : frais de justice civile en Corée, 인지대 + 송달료 + 변호사보수 산입 한도.
 * Tous les chiffres viennent de params-2026.json via h.P ou du moteur via h.M.
 */
import type { Helpers, FAQ } from '../lib/guide-types';
import type { SourceKey } from '../lib/engine/params';
import { P } from '../lib/engine/params';
import { formatMan } from '../lib/format';

interface Home {
  title: string; description: string; h1: string; intro: (h: Helpers) => string; mini: string;
  resume: (h: Helpers) => string; faqs: (h: Helpers) => FAQ[]; body: (h: Helpers) => string; sources: SourceKey[];
}

const SOGAS = [3_000_000, 10_000_000, 30_000_000, 50_000_000, 100_000_000, 300_000_000, 1_000_000_000];
const FEES = [3_000_000, 10_000_000, 30_000_000, 50_000_000, 100_000_000, 200_000_000, 500_000_000];
const C = P.court;
const pc = (x: number) => `${Math.round(x * 1000) / 10}%`;

/** Trois voies pour la même créance de 2 000 만 원, entre deux parties. */
const voies = (h: Helpers, soga = 20_000_000) => {
  const s = h.M.courtCost(soga, h.M.instance(soga), 2);
  const j = h.M.courtCost(soga, 'jigeup', 2);
  const c = h.M.courtCost(soga, 'jojeong', 2);
  return { soga, s, j, c };
};

export const HOME: Record<'ko' | 'en', Home> = {
  ko: {
    title: '소송비용 계산기 2026: 인지대·송달료 바로 계산',
    description: `소송비용 2026: 소가만 넣으면 인지대와 송달료(1회분 ${P.court.songdal.unit.toLocaleString('ko-KR')}원)를 법 조문대로 계산합니다. 지급명령·항소·전자소송까지.`,
    h1: '소송비용 계산기 2026: 인지대와 송달료',
    intro: (h) => `소송비용 계산기에 청구 금액(소가)을 넣으면 법원에 먼저 내야 하는 인지대와 송달료가 바로 나옵니다. 송달료 1회분은 ${h.date(C.songdal.since)}부터 ${h.won(C.songdal.unit)}입니다.`,
    mini: 'sosongbiyong',
    sources: ['inji2', 'inji3', 'inji7', 'inji16', 'songdal', 'songdalCounts', 'lawyerFee', 'soaek', 'minso98', 'minso128'],
    resume: (h) => {
      const e = h.M.courtCost(20_000_000, 'soaek', 2);
      return `민사소송을 내려면 소장에 인지를 붙이고 송달료를 미리 내야 합니다. 인지대는 「민사소송 등 인지법」 제2조에 따라 소가(청구 금액)에 비례합니다. 소가 1,000만 원 미만은 ${pc(C.inji.brackets[0].rate)}, 1억 원 미만은 ${pc(C.inji.brackets[1].rate)}에 ${h.won(C.inji.brackets[1].add)}을 더하고, 1,000원 미만이면 1,000원을 냅니다. 송달료는 법원이 서류를 보내는 비용으로, 1회분 ${h.won(C.songdal.unit)}에 사건별 회분과 당사자 수를 곱합니다. 예를 들어 2,000만 원을 청구하는 소액사건이라면 인지대 ${h.won(e.inji)}, 송달료 ${h.won(e.songdal)}, 합계 ${h.won(e.total)}을 먼저 냅니다. 항소하면 인지대가 1.5배, 상고하면 2배가 되고, 지급명령은 10분의 1, 전자소송은 10% 적습니다. 소송에서 지면 상대방 변호사 보수도 물어줄 수 있지만, 대법원규칙이 정한 한도까지만입니다.`;
    },
    body: (h) => {
      const v = voies(h);
      const brackets = C.inji.brackets;
      const lim = (i: number) => (brackets[i].upTo ? h.man(brackets[i].upTo as number) : '');
      return `
<h2>소송비용은 무엇으로 이루어지나</h2>
<p>법원에 소장을 낼 때 당장 필요한 돈은 두 가지입니다. 하나는 <strong>인지대</strong>로, 소장에 붙이는 수입인지 값이며 실제로는 은행이나 전자소송 사이트에서 현금으로 냅니다. 다른 하나는 <strong>송달료</strong>로, 법원이 소장과 판결문 같은 서류를 당사자에게 보내는 데 드는 우편 비용을 미리 맡기는 돈입니다. 이 두 가지가 없으면 법원은 소장을 받아도 진행하지 않고 보정명령을 보냅니다.</p>
<p>그 밖에 사건에 따라 증인 여비, 감정료, 검증 비용이 생기고, 변호사를 선임하면 수임료가 듭니다. 판결이 나면 진 쪽이 이 비용을 부담하는 것이 원칙입니다(${h.src('minso98', '민사소송법 제98조')}). 다만 변호사 수임료는 전액이 아니라 대법원규칙이 정한 한도까지만 소송비용으로 인정됩니다. 이 사이트의 계산기는 법 조문과 법원 공지에 적힌 숫자만 씁니다.</p>

<h2>인지대 계산법: 소가 구간별 비율</h2>
<p>${h.src('inji2', '민사소송 등 인지법 제2조')}는 소가를 네 구간으로 나누어 인지액을 정합니다. 구간마다 비율이 조금씩 낮아지고, 앞 구간과 이어지도록 고정액을 더합니다. 계산 결과가 1,000원 미만이면 1,000원을 내고, 1,000원 이상이면 100원 미만은 버립니다.</p>
${h.table(['소가', '인지액 계산식'], [
  [`${lim(0)} 미만`, `소가 × ${pc(brackets[0].rate)}`],
  [`${lim(0)} 이상 ${lim(1)} 미만`, `소가 × ${pc(brackets[1].rate)} + ${h.won(brackets[1].add)}`],
  [`${lim(1)} 이상 ${lim(2)} 미만`, `소가 × ${pc(brackets[2].rate)} + ${h.won(brackets[2].add)}`],
  [`${lim(2)} 이상`, `소가 × ${pc(brackets[3].rate)} + ${h.won(brackets[3].add)}`],
], '민사소송 등 인지법 제2조 제1항 (1심 소장 기준)')}
<p>항소장에는 1심 인지액의 1.5배, 상고장에는 2배를 붙입니다(${h.src('inji3', '같은 법 제3조')}). 지급명령 신청은 소장 인지액의 10분의 1이고(${h.src('inji7', '제7조')}), 민사조정 신청도 10분의 1입니다(${h.src('jojeong3', '민사조정규칙 제3조')}). 전자소송으로 접수하면 인지액의 10분의 9만 냅니다(${h.src('inji16', '제16조')}).</p>
${h.table(['소가', '사건 구분', '인지대 (종이)', '인지대 (전자소송)', '송달료 (2명)', '항소 인지대'], SOGAS.map((s) => {
  const inst = h.M.instance(s);
  return [h.man(s), { soaek: '소액', dandok: '단독', hapui: '합의' }[inst], h.won(h.M.inji(s, inst)), h.won(h.M.inji(s, inst, true)), h.won(h.M.songdal(inst, 2)), h.won(h.M.inji(s, 'hangso'))];
}), '1심 소장 기준, 원고 1명과 피고 1명. 계산기와 같은 엔진으로 계산한 값입니다.', ['l', 'l', 'r', 'r', 'r', 'r'])}

<h2>송달료: 1회분 단가 × 회분 × 당사자 수</h2>
<p>송달료는 사건을 접수할 때 정해진 회분만큼 미리 냅니다. 1회분 단가는 우편 요금이 바뀔 때마다 함께 바뀌는데, ${h.date(C.songdal.since)}부터 ${h.won(C.songdal.unit)}입니다(${h.src('songdal', '법원 공지')}). 그 전에는 ${h.won(C.songdal.previous)}이었습니다. 회분은 사건 종류마다 대법원 재판예규가 정합니다(${h.src('songdalCounts', '사건별 송달료 기준')}).</p>
${h.table(['절차', '회분 (당사자 1명당)', '2명일 때 송달료'], ([
  ['soaek', '소액사건 1심'], ['dandok', '단독·합의 사건 1심'], ['hangso', '항소'], ['sango', '상고'], ['jigeup', '지급명령'], ['jojeong', '민사조정'], ['gaapryu', '가압류·가처분'], ['apryu', '채권압류·추심명령'],
] as const).map(([k, n]) => [n, h.num(C.songdal.counts[k]), h.won(h.M.songdal(k, 2))]), '송달료 1회분 단가 적용. 채권압류는 보통 채권자, 채무자, 제3채무자 3명입니다.', ['l', 'r', 'r'])}
<p>쓰고 남은 송달료는 사건이 끝나면 접수할 때 적은 환급 계좌로 돌려받습니다. 전자소송에 동의한 당사자에게는 서류를 전자로 보내므로, 그 사람 몫의 송달료는 내지 않아도 됩니다.</p>

<h2>소액사건, 단독, 합의: 소가로 정해지는 재판부</h2>
<p>소가가 ${h.man(C.smallClaimsMax)} 이하인 돈 청구는 소액사건입니다(${h.src('soaek', '소액사건심판규칙 제1조의2')}). 소액사건은 첫 변론기일에 끝나는 경우가 많고, 판결 이유를 생략할 수 있으며, 송달료 회분도 적습니다. 소가가 ${h.man(C.singleJudgeMax)}를 넘으면 판사 세 명이 심리하는 합의부 사건이 됩니다(${h.src('samul2', '사물관할 규칙 제2조')}). 그 사이는 판사 한 명이 맡는 단독 사건입니다. 계산기는 소가를 보고 이 구분을 스스로 고릅니다.</p>

<h2>소송, 지급명령, 조정: 같은 ${h.man(v.soga)}를 받는 세 가지 길</h2>
<p>상대방이 돈을 갚을 의무를 다투지 않을 것 같다면 지급명령이 가장 싸고 빠릅니다. 법원은 변론 없이 서류만 보고 명령을 내리고(${h.src('minso462', '민사소송법 제462조')}), 채무자가 정본을 받고 2주 안에 이의하지 않으면 확정판결과 같은 효력이 생깁니다. 이의가 들어오면 소송으로 넘어가고, 그때 소장 인지액과의 차액을 더 냅니다.</p>
${h.table(['절차', '인지대', '송달료 (2명)', '합계'], [
  ['소송 (1심)', h.won(v.s.inji), h.won(v.s.songdal), h.won(v.s.total)],
  ['지급명령', h.won(v.j.inji), h.won(v.j.songdal), h.won(v.j.total)],
  ['민사조정', h.won(v.c.inji), h.won(v.c.songdal), h.won(v.c.total)],
], `소가 ${h.man(v.soga)}, 당사자 2명, 종이 접수 기준`, ['l', 'r', 'r', 'r'])}
<p>지급명령 절차와 이의 기간은 ${h.a('jigeup-myeongnyeong', '지급명령 비용 계산')} 페이지에서, 판결 뒤 월급이나 통장을 압류할 때 남겨야 하는 금액은 ${h.a('apryu', '압류금지 금액 계산')}에서 자세히 다룹니다.</p>

<h2>지면 얼마를 물어주나: 변호사보수 산입 한도</h2>
<p>소송에서 지면 상대방이 쓴 인지대, 송달료뿐 아니라 변호사 보수의 일부도 물어줄 수 있습니다(${h.src('minso109', '민사소송법 제109조')}). 인정되는 금액은 실제로 낸 수임료가 아니라 ${h.src('lawyerFee', '변호사보수의 소송비용 산입에 관한 규칙')}의 한도 안에서 정해집니다. 한도는 소가에 따라 누진적으로 계산하며, 심급마다 따로 적용됩니다.</p>
${h.table(['소가', '산입 한도 (심급마다)'], FEES.map((s) => [h.man(s), h.won(h.M.lawyerFeeCap(s))]), '변호사보수의 소송비용 산입에 관한 규칙 제3조 별표', ['l', 'r'])}
<p>상대방이 실제로 낸 수임료가 한도보다 적으면 그 금액까지만 인정됩니다. 피고가 답변서를 내지 않아 무변론으로 끝난 사건처럼 다툼이 없었던 경우에는 한도의 절반만 인정됩니다. 판결문에 「소송비용은 피고가 부담한다」고 적혀 있어도 금액은 따로 정해야 하므로, 이긴 쪽이 1심 법원에 소송비용액 확정을 신청합니다(${h.src('minso110', '민사소송법 제110조')}). 변호사 수임료를 어떻게 정하는지는 ${h.a('byeonhosa-biyong', '변호사 비용 계산')}에서 볼 수 있습니다.</p>

<h2>이자: 연 5%, 6%, 12%</h2>
<p>돈을 늦게 갚으면 이자가 붙습니다. 약정이 없으면 민사 채무는 연 ${h.pct(C.interest.civil, 0)}(${h.src('minbeop379', '민법 제379조')}), 상거래 채무는 연 ${h.pct(C.interest.commercial, 0)}(${h.src('sangbeop54', '상법 제54조')})입니다. 소장이 상대방에게 송달된 다음 날부터는 연 ${h.pct(C.interest.litigation, 0)}가 적용됩니다(${h.src('sochok3', '소송촉진 등에 관한 특례법 제3조')}). 다만 상대방이 다툴 만한 이유가 있었던 기간에는 이 높은 이율이 적용되지 않습니다.</p>

<h2>돈이 없어서 소송을 못 한다면: 소송구조</h2>
<p>소송비용을 낼 형편이 안 되고 이길 가능성이 없지 않다면, 법원에 소송구조를 신청할 수 있습니다(${h.src('minso128', '민사소송법 제128조')}). 구조 결정을 받으면 인지대, 송달료, 변호사 보수의 납부가 유예되거나 면제됩니다. 신청서에는 소득과 재산을 밝히는 자료를 붙입니다. 대한법률구조공단도 일정 소득 이하의 국민에게 무료 법률상담과 소송 대리를 제공합니다.</p>

<h2>이 사이트의 다른 계산기</h2>
<ul>
<li><strong>빚과 채무조정:</strong> ${h.a('pasan', '개인파산 비용')}, ${h.a('chaemu-jojeong', '개인회생 변제금')}, ${h.a('sinyong-hoebok', '신용회복위원회 채무조정')}, ${h.a('saechulbal-gigeum', '새출발기금')}</li>
<li><strong>소송과 집행:</strong> ${h.a('apryu', '압류금지 금액')}, ${h.a('jigeup-myeongnyeong', '지급명령')}, ${h.a('minsa-sosong', '민사소송 전체 비용')}, ${h.a('naeyong-jeungmyeong', '내용증명 요금')}, ${h.a('imchagwon-deunggi', '임차권등기명령')}, ${h.a('jeonse-sagi', '전세사기 피해')}</li>
<li><strong>형사:</strong> ${h.a('myeongye-hweson', '명예훼손 처벌')}, ${h.a('moyokjoe', '모욕죄')}, ${h.a('gosojang', '고소 기간과 공소시효')}, ${h.a('sagijoe', '사기죄 형량')}, ${h.a('jiphaeng-yuye', '집행유예')}</li>
<li><strong>교통:</strong> ${h.a('gwataeryo', '과태료')}, ${h.a('beomchikgeum', '범칙금과 벌점')}, ${h.a('eumju-unjeon-beolgeum', '음주운전 처벌')}, ${h.a('gyotong-sago-hapuigeum', '교통사고 합의금')}</li>
<li><strong>노동:</strong> ${h.a('budang-haego', '부당해고 구제')}, ${h.a('imgeum-chebul', '임금체불 지연이자')}, ${h.a('haego-yego-sudang', '해고예고수당')}</li>
</ul>

<h2>소송비용 계산기의 한계</h2>
<p>이 계산기는 법원에 먼저 내는 돈을 법 조문대로 계산할 뿐, 소송에서 이길지 질지는 판단하지 않습니다. 증인 여비, 감정료처럼 사건마다 달라지는 비용과 변호사 수임료는 넣지 않습니다. 부동산 인도나 소유권 확인처럼 돈이 아닌 청구는 소가를 따로 산정하는 규칙이 있으므로, 접수 전에 법원 민원실이나 대한법률구조공단(국번 없이 132)에 확인하십시오. 이 사이트는 법률사무소가 아니며, 개별 사건에 대한 법률 자문을 하지 않습니다.</p>`;
    },
    faqs: (h) => {
      const e = h.M.courtCost(5_000_000, 'soaek', 2);
      return [
        { q: '소송비용은 누가 내나요?', a: `소장을 낼 때는 원고가 인지대와 송달료를 먼저 냅니다. 판결이 나면 진 쪽이 소송비용을 부담하는 것이 원칙이고(민사소송법 제98조), 일부만 이기면 법원이 비율을 정합니다. 이긴 쪽은 1심 법원에 소송비용액 확정을 신청해 금액을 정한 뒤 상대방에게 받아냅니다. 판결문의 비용 부담 문구만으로는 금액이 정해지지 않으므로 이 절차를 따로 밟아야 합니다.` },
        { q: '500만 원 소액소송 비용은 얼마인가요?', a: `소가 ${h.man(5_000_000)}, 당사자 2명이면 인지대 ${h.won(e.inji)}와 송달료 ${h.won(e.songdal)}로 합계 ${h.won(e.total)}입니다. 전자소송으로 내면 인지대가 10% 줄어듭니다. 변호사 없이 혼자 하면 이 금액이 사실상 전부이고, 남은 송달료는 사건이 끝난 뒤 돌려받습니다. 소액사건은 첫 변론기일에 끝나는 경우가 많아 추가 송달료가 드는 일도 드뭅니다.` },
        { q: '송달료는 왜 미리 내고, 남으면 돌려받나요?', a: `송달료는 법원이 서류를 보내는 우편 비용을 미리 맡기는 돈입니다. 1회분 ${h.won(C.songdal.unit)}에 사건별 회분과 당사자 수를 곱해 냅니다. 사건이 끝나면 쓰고 남은 금액이 접수할 때 적은 환급 계좌로 들어옵니다. 상대방 주소가 틀려 송달이 여러 번 실패하면 법원이 추가 납부를 명하므로, 소장에는 정확한 주소를 적는 것이 비용을 아끼는 방법입니다.` },
        { q: '전자소송으로 하면 얼마나 싸지나요?', a: `민사소송 등 인지법 제16조에 따라 전자소송으로 접수하면 인지액의 10분의 9만 냅니다. 항소장, 지급명령 신청서 같은 다른 신청서에도 같은 감액이 적용됩니다. 상대방도 전자소송에 동의하면 서류를 전자로 받으므로 그 사람 몫의 송달료도 내지 않습니다. 전자소송은 대법원 전자소송 사이트에서 공동인증서나 간편인증으로 접수합니다.` },
        { q: '소송에서 지면 상대방 변호사비를 다 물어줘야 하나요?', a: `아닙니다. 상대방이 낸 수임료 전액이 아니라 대법원규칙이 정한 한도까지만 소송비용에 들어갑니다. 예를 들어 소가 ${h.man(30_000_000)}이면 심급마다 ${h.won(h.M.lawyerFeeCap(30_000_000))}가 한도이고, 실제 수임료가 더 적으면 그 금액까지입니다. 피고가 답변서를 내지 않아 무변론으로 끝난 사건처럼 다툼이 없었다면 한도의 절반만 인정됩니다.` },
        { q: '지급명령과 소송 중 무엇이 유리한가요?', a: `상대방이 빚을 인정하는데 갚지 않는 경우라면 지급명령이 유리합니다. 인지대가 소송의 10분의 1이고 법정에 나가지 않습니다. 다만 채무자가 정본을 받고 2주 안에 이의하면 소송으로 넘어가 차액 인지대를 더 내야 하므로, 다툼이 예상되면 처음부터 소송을 내는 편이 시간과 비용을 아낍니다. 채무자 주소를 모르면 지급명령은 공시송달로 진행할 수 없다는 점도 고려하십시오.` },
        { q: '항소하면 비용이 얼마나 더 드나요?', a: `항소장에는 1심 인지액의 1.5배를 붙이고, 송달료는 당사자 1명당 ${h.num(C.songdal.counts.hangso)}회분을 새로 냅니다. 상고장은 2배, 송달료 ${h.num(C.songdal.counts.sango)}회분입니다. 지면 그 심급의 상대방 변호사보수도 한도 안에서 따로 부담할 수 있습니다. 항소는 판결문을 받은 날부터 2주 안에 1심 법원에 항소장을 내야 합니다.` },
      ];
    },
  },
  en: {
    title: 'Korean court costs 2026: stamp and service fee calculator',
    description: `Korean court costs 2026: enter the amount claimed to get the stamp duty and service fees (₩${P.court.songdal.unit.toLocaleString('en-GB')} a round) as the law sets them, incl. a payment order.`,
    h1: 'Korean court costs 2026: stamp duty and service fees',
    intro: (h) => `Enter the amount you claim and see what you pay the court before a Korean civil case starts. One service round costs ${h.won(C.songdal.unit)} since ${h.date(C.songdal.since)}.`,
    mini: 'sosongbiyong',
    sources: ['inji2', 'inji3', 'inji7', 'inji16', 'songdal', 'songdalCounts', 'lawyerFee', 'soaek', 'minso98', 'minso128'],
    resume: (h) => {
      const e = h.M.courtCost(20_000_000, 'soaek', 2);
      return `To start a civil lawsuit in Korea you pay two things up front: stamp duty (inji, 인지대) on the complaint and an advance on service fees (songdallyo, 송달료). Stamp duty follows article 2 of the Civil Litigation Stamp Act and grows with the amount claimed (soga, 소가): ${pc(C.inji.brackets[0].rate)} below ${formatMan(C.inji.brackets[0].upTo as number, 'en')}, then ${pc(C.inji.brackets[1].rate)} plus ${h.won(C.inji.brackets[1].add)} below ${formatMan(C.inji.brackets[1].upTo as number, 'en')}, with a ${h.won(C.inji.minimum)} minimum. Service fees are one round at ${h.won(C.songdal.unit)}, times the number of rounds set for the case type, times the number of parties. A ${h.won(20_000_000)} small claim between two people therefore costs ${h.won(e.inji)} in stamp duty and ${h.won(e.songdal)} in service fees, ${h.won(e.total)} in total. An appeal costs 1.5 times the stamp, a Supreme Court appeal twice, a payment order one tenth, and online filing 10% less. If you lose, you may also repay part of the winner's lawyer fee, but only up to a cap set by Supreme Court rules.`;
    },
    body: (h) => {
      const v = voies(h);
      const b = C.inji.brackets;
      const lim = (i: number) => h.won(b[i].upTo as number);
      return `
<h2>What a Korean lawsuit costs before it starts</h2>
<p>When you file a civil complaint at a Korean court, two payments are needed straight away. The first is <strong>stamp duty</strong> (inji, 인지대). It used to be a revenue stamp stuck on the complaint; today you pay it in cash at a bank or on the e-court website. The second is the <strong>service fee advance</strong> (songdallyo, 송달료): the court keeps it to post the complaint, summonses and judgment to each party. Without both, the court does not refuse the complaint, but it sends an order to correct it (bojeong myeongnyeong, 보정명령) and the case waits.</p>
<p>Other costs depend on the case: witness travel, expert fees, site inspections and, if you hire one, a lawyer. When judgment is given, the losing party normally bears the costs (${h.src('minso98', 'Civil Procedure Act, art. 98')}). A lawyer's fee is only partly recoverable, up to a cap fixed by Supreme Court rules. Every figure the calculator uses comes from a statute or a court notice, listed with its link and date.</p>

<h2>Stamp duty: four brackets set by law</h2>
<p>${h.src('inji2', 'Article 2 of the Civil Litigation Stamp Act')} splits the amount claimed into four brackets. Each bracket has a slightly lower rate and a fixed add-on so the scale stays continuous. If the result is under ${h.won(C.inji.minimum)}, you pay ${h.won(C.inji.minimum)}; above that, anything under ${h.won(C.inji.truncate)} is dropped.</p>
${h.table(['Amount claimed', 'Stamp duty'], [
  [`Under ${lim(0)}`, `claim × ${pc(b[0].rate)}`],
  [`${lim(0)} to under ${lim(1)}`, `claim × ${pc(b[1].rate)} + ${h.won(b[1].add)}`],
  [`${lim(1)} to under ${lim(2)}`, `claim × ${pc(b[2].rate)} + ${h.won(b[2].add)}`],
  [`${lim(2)} and above`, `claim × ${pc(b[3].rate)} + ${h.won(b[3].add)}`],
], 'Civil Litigation Stamp Act, art. 2(1), first-instance complaint')}
<p>An appeal to the High Court or a district court appellate panel (hangso, 항소) carries 1.5 times the first-instance stamp, and an appeal to the Supreme Court (sango, 상고) twice that amount (${h.src('inji3', 'art. 3')}). A payment order (jigeup myeongnyeong, 지급명령) carries one tenth (${h.src('inji7', 'art. 7')}), and so does civil conciliation (${h.src('jojeong3', 'Civil Conciliation Rules, art. 3')}). Filing online through the e-court system cuts every stamp to nine tenths (${h.src('inji16', 'art. 16')}).</p>
${h.table(['Amount claimed', 'Case type', 'Stamp (paper)', 'Stamp (online)', 'Service fees (2 parties)', 'Appeal stamp'], SOGAS.map((s) => {
  const inst = h.M.instance(s);
  return [h.won(s), { soaek: 'Small claim', dandok: 'Single judge', hapui: 'Panel' }[inst], h.won(h.M.inji(s, inst)), h.won(h.M.inji(s, inst, true)), h.won(h.M.songdal(inst, 2)), h.won(h.M.inji(s, 'hangso'))];
}), 'First-instance complaint, one claimant and one defendant, computed by the same engine as the calculator.', ['l', 'l', 'r', 'r', 'r', 'r'])}

<h2>Service fees: unit price × rounds × parties</h2>
<p>The service fee is paid as a set number of rounds per party when you file. The price of one round follows postal rates; it has been ${h.won(C.songdal.unit)} since ${h.date(C.songdal.since)} (${h.src('songdal', 'court notice')}), up from ${h.won(C.songdal.previous)}. The number of rounds for each kind of case is set by a Supreme Court practice direction (${h.src('songdalCounts', 'rounds by case type')}).</p>
${h.table(['Procedure', 'Rounds per party', 'Fee for 2 parties'], ([
  ['soaek', 'Small claim, first instance'], ['dandok', 'Single judge or panel, first instance'], ['hangso', 'Appeal'], ['sango', 'Supreme Court appeal'], ['jigeup', 'Payment order'], ['jojeong', 'Civil conciliation'], ['gaapryu', 'Provisional attachment or injunction'], ['apryu', 'Garnishment and collection order'],
] as const).map(([k, n]) => [n, h.num(C.songdal.counts[k]), h.won(h.M.songdal(k, 2))]), 'Garnishment usually involves three parties: creditor, debtor and the third-party debtor (an employer or bank).', ['l', 'r', 'r'])}
<p>Whatever is not used is refunded to the bank account you give when filing, once the case closes. A party who agrees to electronic service receives documents online, so no service fee is charged for that party.</p>

<h2>Small claim, single judge or panel</h2>
<p>A money claim of ${h.won(C.smallClaimsMax)} or less is a small claim (${h.src('soaek', 'Small Claims Rules, art. 1-2')}). Small claims often end at the first hearing, the judgment may omit its reasons, and fewer service rounds are charged. Above ${h.won(C.singleJudgeMax)}, a panel of three judges hears the case (${h.src('samul2', 'subject-matter jurisdiction rules, art. 2')}). Between the two, one judge sits alone. The calculator picks the right category from the amount you enter.</p>

<h2>Lawsuit, payment order or conciliation for the same ${h.won(v.soga)}</h2>
<p>If the other side is unlikely to dispute that it owes the money, a payment order is the cheapest and fastest route. The court decides on the papers, without a hearing (${h.src('minso462', 'Civil Procedure Act, art. 462')}). If the debtor does not object within two weeks of receiving it, the order has the same force as a final judgment. If the debtor objects, the case becomes an ordinary lawsuit and you top up the stamp to the full complaint rate.</p>
${h.table(['Route', 'Stamp duty', 'Service fees (2 parties)', 'Total'], [
  ['Lawsuit (first instance)', h.won(v.s.inji), h.won(v.s.songdal), h.won(v.s.total)],
  ['Payment order', h.won(v.j.inji), h.won(v.j.songdal), h.won(v.j.total)],
  ['Civil conciliation', h.won(v.c.inji), h.won(v.c.songdal), h.won(v.c.total)],
], `Claim of ${h.won(v.soga)}, two parties, paper filing`, ['l', 'r', 'r', 'r'])}
<p>The objection window and the steps after a payment order are on the ${h.a('jigeup-myeongnyeong', 'payment order cost')} page. What the court must leave you when it garnishes a salary or bank account after judgment is on the ${h.a('apryu', 'seizure-protected amount')} page.</p>

<h2>If you lose: the cap on the winner's lawyer fee</h2>
<p>A losing party repays the winner's stamp duty and service fees, and part of the winner's lawyer fee (${h.src('minso109', 'Civil Procedure Act, art. 109')}). The recoverable part is not what the winner actually paid but an amount within the cap set by the ${h.src('lawyerFee', 'Supreme Court rules on lawyer fees as litigation costs')}. The cap is progressive and applies again at each instance.</p>
${h.table(['Amount claimed', 'Cap per instance'], FEES.map((s) => [h.won(s), h.won(h.M.lawyerFeeCap(s))]), 'Rules on including attorney fees in litigation costs, art. 3 and table', ['l', 'r'])}
<p>If the winner paid less than the cap, only what was paid counts. Where nothing was disputed, for example when the defendant never answered and judgment was given without a hearing, only half the cap applies. A judgment that says "costs are borne by the defendant" does not state the amount: the winner applies to the first-instance court to fix it (${h.src('minso110', 'Civil Procedure Act, art. 110')}). How lawyers price a case is covered on the ${h.a('byeonhosa-biyong', 'lawyer fees')} page.</p>

<h2>Interest: 5%, 6% or 12% a year</h2>
<p>Late payment carries interest. Without a contract rate, a civil debt bears ${h.pct(C.interest.civil, 0)} a year (${h.src('minbeop379', 'Civil Act, art. 379')}) and a commercial debt ${h.pct(C.interest.commercial, 0)} (${h.src('sangbeop54', 'Commercial Act, art. 54')}). From the day after the complaint is served on the defendant, the rate rises to ${h.pct(C.interest.litigation, 0)} (${h.src('sochok3', 'Act on Expedition of Legal Proceedings, art. 3')}), except for any period in which the defendant had reasonable grounds to dispute the claim.</p>

<h2>If you cannot afford to sue: litigation aid</h2>
<p>A party who cannot pay the costs and whose case is not hopeless may apply for litigation aid (sosong gujo, 소송구조) under ${h.src('minso128', 'article 128 of the Civil Procedure Act')}. If granted, stamp duty, service fees and the lawyer's fee are deferred or waived. The application includes proof of income and assets. The Korea Legal Aid Corporation (대한법률구조공단, phone 132) also gives free advice and representation to people below an income threshold, foreign residents included.</p>

<h2>Other calculators on this site</h2>
<ul>
<li><strong>Debt relief:</strong> ${h.a('pasan', 'personal bankruptcy costs')}, ${h.a('chaemu-jojeong', 'individual rehabilitation payments')}, ${h.a('sinyong-hoebok', 'Credit Counseling and Recovery Service plans')}, ${h.a('saechulbal-gigeum', 'Fresh Start Fund')}</li>
<li><strong>Court and enforcement:</strong> ${h.a('apryu', 'seizure-protected amount')}, ${h.a('jigeup-myeongnyeong', 'payment orders')}, ${h.a('minsa-sosong', 'full cost of a civil lawsuit')}, ${h.a('naeyong-jeungmyeong', 'certified letter postage')}, ${h.a('imchagwon-deunggi', 'lease registration order')}, ${h.a('jeonse-sagi', 'jeonse fraud')}</li>
<li><strong>Criminal:</strong> ${h.a('myeongye-hweson', 'defamation penalties')}, ${h.a('moyokjoe', 'insult offence')}, ${h.a('gosojang', 'complaint deadlines and limitation')}, ${h.a('sagijoe', 'fraud sentences')}, ${h.a('jiphaeng-yuye', 'suspended sentences')}</li>
<li><strong>Traffic:</strong> ${h.a('gwataeryo', 'camera fines')}, ${h.a('beomchikgeum', 'on-the-spot fines and points')}, ${h.a('eumju-unjeon-beolgeum', 'drink-driving penalties')}, ${h.a('gyotong-sago-hapuigeum', 'car accident settlements')}</li>
<li><strong>Employment:</strong> ${h.a('budang-haego', 'unfair dismissal')}, ${h.a('imgeum-chebul', 'unpaid wages and late interest')}, ${h.a('haego-yego-sudang', 'dismissal notice pay')}</li>
</ul>

<h2>What the calculator does not do</h2>
<p>The calculator works out what the law makes you pay the court up front. It does not predict who will win. It leaves out costs that vary case by case, such as witness travel and expert fees, and it does not include your own lawyer's fee. Claims that are not for money, such as handing over a flat or confirming ownership, have their own rules for valuing the claim; check with the court's civil service desk or the Korea Legal Aid Corporation before filing. This site is not a law firm and does not give advice on individual cases.</p>`;
    },
    faqs: (h) => {
      const e = h.M.courtCost(5_000_000, 'soaek', 2);
      return [
        { q: 'Who pays court costs in Korea?', a: `The claimant pays the stamp duty and service fees when filing. At the end, the losing party normally bears all costs under article 98 of the Civil Procedure Act; if each side wins in part, the court splits them. The winner then applies to have the amount fixed and collects it from the other side.` },
        { q: 'How much does a ₩5 million small claim cost?', a: `For a ${h.won(5_000_000)} claim between two parties, stamp duty is ${h.won(e.inji)} and service fees ${h.won(e.songdal)}, so ${h.won(e.total)} in total. Online filing cuts the stamp by 10%. Without a lawyer, that is almost the whole cost, and unused service fees are refunded when the case closes.` },
        { q: 'Why are service fees paid in advance?', a: `They fund the registered post the court uses to serve documents. You pay ${h.won(C.songdal.unit)} per round, times the rounds set for the case type, times the parties. Whatever is left is refunded to your account when the case ends; repeated failed service can lead the court to ask for more.` },
        { q: 'Is filing online through the e-court cheaper?', a: `Yes. Article 16 of the Civil Litigation Stamp Act charges nine tenths of the normal stamp for anything filed electronically, including appeals and payment orders. Parties who accept electronic service also pay no service fee for themselves. The e-court site works in Korean and needs a Korean certificate or ID login.` },
        { q: 'If I lose, do I pay all of the other side’s lawyer fee?', a: `No. Only an amount within the cap set by Supreme Court rules counts as costs, and never more than the winner actually paid. For a ${h.won(30_000_000)} claim the cap is ${h.won(h.M.lawyerFeeCap(30_000_000))} per instance; for undisputed cases decided without a hearing it is halved.` },
        { q: 'Should I use a payment order or a lawsuit?', a: `Use a payment order when the debtor does not deny the debt but simply has not paid: the stamp is one tenth of a lawsuit and no hearing is held. If the debtor objects within two weeks of receiving the order, it turns into a lawsuit and you pay the difference, so a lawsuit is better when a dispute is likely.` },
        { q: 'How much more does an appeal cost?', a: `An appeal carries 1.5 times the first-instance stamp and ${h.num(C.songdal.counts.hangso)} new service rounds per party. A Supreme Court appeal carries twice the stamp and ${h.num(C.songdal.counts.sango)} rounds per party. If you lose at that instance, you may also owe the winner's lawyer fee for it, within the cap.` },
      ];
    },
  },
};
