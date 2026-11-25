import { P } from '../engine/params';
import * as M from '../engine/index';
import { T, won, man, date, U, type L } from './_kit';
import type { MiniSpec } from '../mini-types';

/** 최우선변제 : montant remboursé avant les créanciers hypothécaires (주택임대차보호법 제8조, 시행령 제10·11조).
 *  Le barème suit la date du PREMIER droit réel (근저당 등) inscrit sur le logement, pas celle du bail. */
const H = P.housing;

/** Périodes des barèmes, du plus récent au plus ancien (valeur = index dans P.housing.tables). Partagé avec jeonse.ts. */
export const periodes = (l: L) => H.tables.map((t, i) => {
  const d = date(t.from, l);
  if (i === 0) return { value: '0', label: T(l, `${d} 이후 (근저당 없음 포함)`, `On or after ${d} (or no mortgage)`) };
  const fin = date(M.ajouterJours(H.tables[i - 1].from, -1), l);
  return { value: String(i), label: T(l, `${d} ~ ${fin}`, `${d} to ${fin}`) };
});
/** Début du plus ancien barème couvert. */
export const debut = (l: L) => date(H.tables[H.tables.length - 1].from, l);
export const regions = (l: L) => M.REGIONS.map((r, i) => ({ value: String(i), label: l === 'en' ? r.en : r.ko }));
export const aideRegion = (l: L) => T(l, '인천 대부분은 과밀억제권역, 광역시의 군 지역은 그 밖의 지역. 옛 광주광역시는 법원 확인 필요', 'Most of Incheon is in the overcrowding zone; county areas of metropolitan cities count as elsewhere. Former Gwangju Metropolitan City: check with the court');
export const aidePeriode = (l: L) => T(l, '등기사항증명서 을구에서 가장 먼저 설정된 근저당의 접수일', 'Filing date of the earliest mortgage in section B (eulgu) of the property register');

export default (l: L): MiniSpec => ({
  title: T(l, '최우선변제 금액 계산기', 'Small-tenant priority repayment'),
  cta: '',
  exemple: (v) => T(l, `예: ${(M.REGIONS[v.region] ?? M.REGIONS[0]).ko} 주택, 보증금 ${man(v.depot, l)}인 세입자`, `Example for a tenant in ${(M.REGIONS[v.region] ?? M.REGIONS[0]).en} with a ${won(v.depot, l)} deposit`),
  inputs: [
    { id: 'region', label: T(l, '주택 소재지', 'Where the home is'), def: 0, options: regions(l), help: aideRegion(l) },
    { id: 'depot', label: T(l, '보증금', 'Deposit'), def: 100_000_000, unit: U(l), max: 10_000_000_000 },
    { id: 'periode', label: T(l, '첫 근저당 설정일', 'Date of the first mortgage'), def: 0, options: periodes(l), help: aidePeriode(l) },
    { id: 'prix', label: T(l, '예상 낙찰가 (모르면 0)', 'Expected auction price (0 if unknown)'), def: 0, unit: U(l), max: 100_000_000_000, avance: true },
  ],
  run: ({ region, depot, periode, prix }) => {
    const reg = M.REGIONS[region] ?? M.REGIONS[0];
    const t = H.tables[periode] ?? H.tables[0];
    const row = t.rows.find((x) => x.region === reg.id)!;
    const p = M.priorite(reg.id, depot, t.from, prix > 0 ? prix : undefined);
    const coupe = p.eligible && p.montant < Math.min(depot, row.priority);
    const rows: Array<[string, string]> = [
      [T(l, '적용 기준표', 'Table applied'), T(l, `${date(p.from, l)} 시행 시행령`, `Decree in force from ${date(p.from, l)}`)],
      [T(l, '소액임차인 보증금 한도', 'Small-tenant deposit limit'), `${man(p.plafondDepot, l)} ${p.eligible ? T(l, '이하: 해당', '(you are within it)') : T(l, '초과: 해당 없음', '(exceeded)')}`],
      [T(l, '이 지역 우선변제 한도', 'Priority cap in this region'), man(row.priority, l)],
    ];
    if (coupe) rows.push([T(l, '주택가액(낙찰가)의 절반으로 줄어듦', 'Cut to half of the sale price'), man(p.montant, l)]);
    rows.push([T(l, '나머지 보증금: 확정일자 순위로만 배당', 'Rest of the deposit: paid only by rank (fixed date)'), man(depot - p.montant, l)]);
    return {
      head: [T(l, '최우선변제로 먼저 받는 금액', 'Repaid ahead of the mortgage lenders'), man(p.montant, l)],
      rows,
      alert: p.eligible ? undefined : T(l, `보증금이 ${man(p.plafondDepot, l)}를 넘어 최우선변제 대상이 아닙니다. 확정일자 순위에 따라서만 배당받습니다.`, `Your deposit is above ${won(p.plafondDepot, l)}, so no priority repayment applies; you are paid only by rank.`),
      note: T(l, `경매개시결정 등기 전에 전입신고와 입주(대항력)를 마쳤어야 합니다. 임차인이 여럿이면 나누어 받고, ${debut(l)} 전 근저당은 다루지 않습니다(주택임대차보호법 제8조, 시행령 제10·11조).`,
        `You must have registered your address and moved in before the auction was registered. Several tenants share the amount; mortgages before ${debut(l)} are not covered (Housing Lease Protection Act art. 8; Decree arts. 10, 11).`),
    };
  },
});
