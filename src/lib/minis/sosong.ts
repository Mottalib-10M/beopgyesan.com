import { P } from '../engine/params';
import * as M from '../engine/index';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, pct, U, type L } from './_kit';

/** Coût total d'un procès civil de 1re instance selon l'issue : frais de justice, honoraires plafonnés (산입 한도),
 *  intérêts du 소송촉진법. Le montant des honoraires est celui que le lecteur a convenu : une donnée, pas un barème. */
const C = P.court;
export default (l: L): MiniSpec => {
  const taux = pct(C.interest.litigation, l, 0);
  return {
  title: T(l, '소송 총비용 상세 계산기: 이기면 받을 돈 · 지면 낼 돈 (변호사비·이자 포함)', 'Detailed lawsuit cost: what you get back if you win, what you pay if you lose'),
  cta: '',
  exemple: (v) => T(l,
    `예: ${man(v.soga, l)}을 청구하는 첫 재판(1심), 내 변호사 수임료 ${man(v.fee, l)}`,
    `Example for a ${won(v.soga, l)} first-instance claim with a ${won(v.fee, l)} lawyer fee`),
  inputs: [
    { id: 'soga', label: T(l, '청구 금액 (소가)', 'Amount claimed'), def: 50_000_000, unit: U(l), max: 100_000_000_000 },
    { id: 'fee', label: T(l, '내가 낸 변호사 수임료', 'Your own lawyer fee'), def: 5_000_000, unit: U(l), max: 10_000_000_000,
      help: T(l, '계약서의 착수금과 성공보수 합계. 혼자 하면 0', 'Retainer plus success fee from your contract; 0 if you act alone') },
    { id: 'issue', label: T(l, '판결 결과', 'Outcome'), def: 0, options: [
      { value: '0', label: T(l, '내가 소송을 걸어 이김', 'I sued and won') },
      { value: '1', label: T(l, '내가 소송을 걸어 짐', 'I sued and lost') },
      { value: '2', label: T(l, '소송을 당해 짐', 'I was sued and lost') }] },
    { id: 'mois', label: T(l, '상대가 소송 서류를 받은 뒤 실제로 갚기까지', 'From service of the complaint to payment'), def: 12, unit: T(l, '개월', 'months'), max: 120,
      avance: true, showIf: (v) => v.issue !== 1, help: T(l, `연 ${taux} 이자가 붙는 기간`, `Period that carries the ${taux} rate`) },
  ],
  run: ({ soga, fee, issue, mois }) => {
    const c = M.courtCost(soga, M.instance(soga), 2, false);
    const cap = M.lawyerFeeCap(soga);
    const jours = Math.round(Math.max(0, mois) * 365 / 12);
    const it = M.interets(soga, C.interest.litigation, jours);
    const own = Math.max(0, fee);
    if (issue === 0) {
      const back = Math.min(own, cap);
      return {
        head: [T(l, '이기면 상대에게서 돌려받는 비용 (법원비용 + 변호사비, 이자는 따로)', 'Costs the loser repays you (court fees + capped lawyer fee; interest separate)'), won(c.total + back, l)],
        rows: [
          [T(l, '그래도 내가 떠안는 변호사비 (한도를 넘는 부분)', 'Lawyer fee you still bear (above the cap)'), won(own - back, l)],
          [T(l, '청구한 원금 (이 금액과 별도로 받음)', 'The amount claimed (owed on top)'), won(soga, l)],
          [T(l, '먼저 낸 인지대·송달료 (패소자에게서 회수)', 'Stamp and service fees advanced (recovered)'), won(c.total, l)],
          [T(l, '내 변호사 수임료', 'Your lawyer fee'), won(own, l)],
          [T(l, `돌려받는 변호사비 (한도 ${won(cap, l)}, 낸 금액까지)`, `Lawyer fee recovered (cap ${won(cap, l)}, up to what you paid)`), won(back, l)],
          [T(l, `받을 지연이자 (연 ${taux}, ${num(mois, l)}개월)`, `Late interest owed to you (${taux} a year, ${num(mois, l)} months)`), won(it, l)],
        ],
        note: T(l, '상대방에게 재산이 없으면 판결이 있어도 받지 못합니다. 비용은 소송비용액 확정신청으로 금액을 정해야 받습니다(민사소송법 제110조).',
          'If the loser has no assets, the judgment alone pays nothing. Costs are collected only after the court fixes them on application (Civil Procedure Act, art. 110).'),
      };
    }
    if (issue === 1) {
      return {
        head: [T(l, '소송을 걸었다가 졌을 때 내가 낼 돈 (최대)', 'Total if you sued and lost (maximum)'), won(c.total + own + cap, l)],
        rows: [
          [T(l, '내가 낸 인지대·송달료', 'Your stamp and service fees'), won(c.total, l)],
          [T(l, '내 변호사 수임료', 'Your lawyer fee'), won(own, l)],
          [T(l, '상대방 변호사비 (산입 한도까지)', 'Other side’s lawyer fee (up to the cap)'), won(cap, l)],
        ],
        note: T(l, '상대방이 실제로 낸 수임료가 한도보다 적으면 그 금액까지만 물어줍니다. 감정료·증인 여비는 별도입니다.',
          'If the winner paid less than the cap, you repay only what they paid. Expert and witness costs are extra.'),
      };
    }
    return {
      head: [T(l, '소송을 당해 졌을 때 원금 말고 더 낼 돈 (최대)', 'Total on top of the debt if sued and lost (maximum)'), won(own + c.total + cap + it, l)],
      rows: [
        [T(l, '내 변호사 수임료', 'Your lawyer fee'), won(own, l)],
        [T(l, '원고가 낸 인지대·송달료', 'Claimant’s stamp and service fees'), won(c.total, l)],
        [T(l, '원고 변호사비 (산입 한도까지)', 'Claimant’s lawyer fee (up to the cap)'), won(cap, l)],
        [T(l, `소송촉진 지연이자 (연 ${taux}, ${num(mois, l)}개월)`, `Statutory late interest (${taux} a year, ${num(mois, l)} months)`), won(it, l)],
      ],
      alert: T(l, `청구 원금 ${won(soga, l)}은 이 금액과 별도로 갚아야 합니다.`, `The ${won(soga, l)} claimed is owed on top of this.`),
      note: T(l, `다툴 상당한 이유가 있던 기간에는 연 ${taux}가 적용되지 않을 수 있습니다(소송촉진 등에 관한 특례법 제3조②).`,
        `The ${taux} rate may not run for a period in which you had reasonable grounds to dispute the claim (Act on Expedition of Legal Proceedings, art. 3(2)).`),
    };
  },
};
};
