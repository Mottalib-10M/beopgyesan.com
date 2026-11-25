import { P } from '../engine/params';
import * as M from '../engine/index';
import { T, won, man, date, U, type L } from './_kit';
import type { MiniSpec } from '../mini-types';
import { periodes, regions, aideRegion, aidePeriode } from './imchagwon';

/** 전세사기피해자법 : plafond de dépôt du 제3조, part protégée par le 최우선변제 (moteur housing), reste à risque.
 *  Ne dit rien de la reconnaissance comme victime (décision du 전세사기피해지원위원회). */
const H = P.housing;
const J = H.jeonse;
export default (l: L): MiniSpec => ({
  title: T(l, '전세사기 피해 보증금 계산기', 'Jeonse fraud: deposit at risk'),
  cta: '',
  exemple: (v) => T(l, `예: ${(M.REGIONS[v.region] ?? M.REGIONS[0]).ko} 전세, 보증금 ${man(v.depot, l)}인 세입자`, `Example for a jeonse tenant in ${(M.REGIONS[v.region] ?? M.REGIONS[0]).en} with a ${won(v.depot, l)} deposit`),
  inputs: [
    { id: 'depot', label: T(l, '전세 보증금', 'Jeonse deposit'), def: 200_000_000, unit: U(l), max: 10_000_000_000 },
    { id: 'region', label: T(l, '주택 소재지', 'Where the home is'), def: 0, options: regions(l), help: aideRegion(l) },
    { id: 'periode', label: T(l, '첫 근저당 설정일', 'Date of the first mortgage'), def: 0, options: periodes(l), help: aidePeriode(l) },
  ],
  run: ({ depot, region, periode }) => {
    const reg = M.REGIONS[region] ?? M.REGIONS[0];
    const t = H.tables[periode] ?? H.tables[0];
    const p = M.priorite(reg.id, depot, t.from);
    const haut = J.depositMax + J.depositMaxRaise;
    const plafond = depot <= J.depositMax
      ? T(l, `${man(J.depositMax, l)} 이하: 충족`, `at or under ${won(J.depositMax, l)}: met`)
      : depot <= haut
        ? T(l, `위원회가 이 지역 한도를 올린 경우만 (최대 ${man(haut, l)})`, `only if the committee raised the local cap (up to ${won(haut, l)})`)
        : T(l, `최대 ${man(haut, l)} 초과: 충족 못 함`, `above the ${won(haut, l)} maximum: not met`);
    const tout = p.eligible && p.montant >= depot;
    return {
      head: [T(l, '최우선변제로도 지켜지지 않는 보증금', 'Deposit not covered by priority repayment'), man(depot - p.montant, l)],
      rows: [
        [T(l, '피해자 보증금 요건 (법 제3조)', 'Victim deposit cap (art. 3)'), plafond],
        [T(l, `최우선변제 몫 (${date(p.from, l)} 기준표)`, `Priority share (table from ${date(p.from, l)})`), p.eligible ? man(p.montant, l) : T(l, `0원: 보증금이 ${man(p.plafondDepot, l)} 초과`, `₩0: deposit above ${won(p.plafondDepot, l)}`)],
        [T(l, '특별법 신청 기한 (유효기간)', 'Special Act valid until'), date(J.lawUntil, l)],
      ],
      alert: tout
        ? T(l, '보증금 전액이 최우선변제 범위 안이라 피해자 결정에서 제외될 수 있습니다(법 제3조 제2항).', 'Your whole deposit falls within priority repayment, which can exclude you from victim status (art. 3(2)).')
        : depot > haut ? T(l, '보증금이 특별법 한도를 넘습니다. 일반 민사 절차로 돌려받아야 합니다.', 'Your deposit is above the Special Act cap; recovery goes through ordinary civil procedure.') : undefined,
      note: T(l, '보증금 요건만 봅니다. 피해자 여부는 대항력·확정일자, 다수 피해, 기망 의심을 함께 보고 전세사기피해지원위원회가 결정합니다(전세사기피해자법 제3조).',
        'This checks the deposit test only. Victim status also needs registered occupancy with a fixed date, multiple victims and suspected deceit, and is decided by the Jeonse Fraud Victim Support Committee (Special Act art. 3).'),
    };
  },
});
