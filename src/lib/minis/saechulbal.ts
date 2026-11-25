import * as M from '../engine/index';
import { P } from '../engine/params';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, pct, U, type L } from './_kit';

/** 새출발기금 : fourchette de mensualité. La réduction (부실차주) porte sur le 순부채 = dette − biens ;
 *  on la ramène à un taux sur la dette entière pour appeler M.mensualite. 부실우려차주 : pas de réduction du principal. */
const N = P.debt.newstart;
const J = P.debt.programs.workout.fromDays; // 부실차주 = 90일 이상 연체
const ym = (s: string, l: L) => { const [y, m] = s.split('-'); return T(l, `${y}년 ${Number(m)}월`, `${m}/${y}`); };
export default (l: L): MiniSpec => ({
  title: T(l, '새출발기금 월 상환액 범위', 'Fresh Start Fund monthly payment range'),
  cta: '',
  exemple: (v) => T(l, `예: 사업자 대출 ${man(v.dette, l)}, 재산 ${man(v.actif, l)}, ${num(J, l)}일 이상 연체, ${num(v.ans, l)}년 분할`, `Example for ${won(v.dette, l)} of business debt, ${won(v.actif, l)} of assets, ${num(J, l)}+ days overdue, repaid over ${num(v.ans, l)} years`),
  inputs: [
    { id: 'dette', label: T(l, '빚 합계 (사업자·가계 대출)', 'Total debt (business and personal loans)'), def: 100_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '원금 기준입니다. 금융회사 대출만 대상이고 사채는 빠집니다.', 'Principal owed to financial institutions; private loans are not covered.') },
    { id: 'statut', label: T(l, '연체 상태', 'Arrears status'), def: 1, options: [
      { value: '0', label: T(l, `연체 ${num(J, l)}일 미만 (부실우려차주)`, `Under ${num(J, l)} days overdue (at-risk borrower)`) },
      { value: '1', label: T(l, `연체 ${num(J, l)}일 이상 (부실차주)`, `${num(J, l)}+ days overdue (insolvent borrower)`) },
      { value: '2', label: T(l, `${num(J, l)}일 이상 + 기초수급자·저소득 등 취약계층`, `${num(J, l)}+ days and on basic benefits or low income`) }] },
    { id: 'ans', label: T(l, '상환 기간', 'Repayment period'), def: N.yearsUnsecured, unit: T(l, '년', 'years'), max: 50 },
    { id: 'actif', label: T(l, '처분 가능한 재산 가액', 'Value of your assets'), def: 0, unit: U(l), max: 10_000_000_000, avance: true, help: T(l, '부동산·예금·차량 등. 재산 가액만큼은 감면 없이 갚습니다.', 'Property, savings, car: that much is repaid without any cut.') },
    { id: 'credit', label: T(l, '대출 종류', 'Type of loan'), def: 1, avance: true, options: [
      { value: '1', label: T(l, '신용대출·보증서 대출 (무담보)', 'Unsecured or guaranteed loan') },
      { value: '0', label: T(l, '담보대출', 'Secured loan') }] },
  ],
  run: ({ dette, statut, ans, actif, credit }) => {
    const net = Math.max(0, dette - Math.max(0, actif));
    const vuln = statut === 2;
    const capAns = credit && !vuln ? N.yearsUnsecured : N.yearsMax;
    const n = Math.min(Math.max(1, Math.round(ans)), capAns);
    const sansCut = statut === 0 || !credit; // 원금 감면 = 무담보 순부채만
    const [cMin, cMax] = sansCut ? [0, 0] : [N.cutMin, vuln ? N.cutVulnerableMax : N.cutMax];
    // Taux de réduction rapporté à la dette totale : la part couverte par les biens n'est pas réduite.
    const eff = (c: number) => (dette > 0 ? (c * net) / dette : 0);
    const bas = M.mensualite(dette, eff(cMax), n * 12);
    const haut = M.mensualite(dette, eff(cMin), n * 12);
    const plafond = credit ? N.unsecuredMax : N.securedMax;
    const tropHaut = dette > plafond;
    return {
      head: [T(l, '월 상환액 범위 (이자 제외)', 'Monthly payment range (before interest)'), bas.mensualite === haut.mensualite ? won(bas.mensualite, l) : `${won(bas.mensualite, l)} ~ ${won(haut.mensualite, l)}`],
      rows: [
        [T(l, '순부채 (빚 − 재산)', 'Net debt (debt minus assets)'), won(net, l)],
        [sansCut ? T(l, statut === 0 ? '원금 감면 (부실우려차주는 없음)' : '원금 감면 (담보대출은 없음)', statut === 0 ? 'Principal cut (none for at-risk borrowers)' : 'Principal cut (none on secured loans)') : T(l, `원금 감면 (순부채의 ${pct(cMin, l, 0)}~${pct(cMax, l, 0)})`, `Principal cut (${pct(cMin, l, 0)} to ${pct(cMax, l, 0)} of net debt)`), sansCut ? won(0, l) : `${won(haut.efface, l)} ~ ${won(bas.efface, l)}`],
        [T(l, '갚을 원금', 'Principal left to repay'), sansCut ? won(bas.reste, l) : `${won(bas.reste, l)} ~ ${won(haut.reste, l)}`],
        [n < ans ? T(l, `상환 기간 (최장 ${num(capAns, l)}년 적용)`, `Term (capped at ${num(capAns, l)} years)`) : T(l, '상환 기간', 'Term'), T(l, `${num(n, l)}년 (${num(n * 12, l)}개월)`, `${num(n, l)} years (${num(n * 12, l)} months)`)],
      ],
      alert: tropHaut
        ? T(l, `${credit ? '무담보' : '담보'} 빚이 ${man(plafond, l)}을 넘어 새출발기금 한도를 벗어납니다.`, `${credit ? 'Unsecured' : 'Secured'} debt above ${won(plafond, l)} is outside the Fresh Start Fund limit.`)
        : statut === 0 ? T(l, '부실우려차주는 원금 대신 금리를 낮춰 줍니다. 금리는 심사로 정해지며 여기서는 빼고 계산했습니다.', 'At-risk borrowers get a lower rate, not a principal cut; the rate is set case by case and left out here.')
        : !credit ? T(l, '담보대출은 원금을 줄이지 않고 금리와 기간만 조정합니다. 금리는 여기서 빼고 계산했습니다.', 'Secured loans get a new rate and term, not a principal cut; the rate is left out here.')
        : T(l, '감면율은 한국자산관리공사(캠코) 심사로 정해지는 최대 범위이며, 보장되지 않습니다.', 'These cuts are published maximums; KAMCO decides each case and nothing is guaranteed.'),
      note: T(l, `새출발기금 안내 기준: ${ym(N.businessFrom, l)}~${ym(N.businessTo, l)} 사업 영위자, 빚 ${man(N.debtMax, l)} 이하. 신청기한은 2024년 발표 기준 ${N.deadline.slice(0, 4)}년 말까지이며, 연장 여부는 새출발기금.kr, 1660-1378에서 확인하십시오.`, `Fresh Start Fund terms: business run between ${ym(N.businessFrom, l)} and ${ym(N.businessTo, l)}, debt up to ${won(N.debtMax, l)}. The 2024 announcement set the deadline at the end of ${N.deadline.slice(0, 4)}; check newstartfund.or.kr or call 1660-1378.`),
    };
  },
});
