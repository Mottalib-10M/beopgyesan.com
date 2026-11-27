import * as M from '../engine/index';
import { P } from '../engine/params';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, pct, U, type L } from './_kit';

/** 신용회복위원회 : programme selon les jours de retard (M.programme) et ce qu'il peut offrir.
 *  Toutes les réductions sont des MAXIMUMS publiés (pages ccrs.or.kr archivées début 2026), jamais garanties. */
const D = P.debt, G = D.programs;
export default (l: L): MiniSpec => ({
  title: T(l, '신용회복위원회 맞는 제도 찾기', 'Which credit recovery programme fits'),
  cta: '',
  lignesLibres: "Outil d'orientation : la réponse est le dispositif (rangé par jours de retard), pas un montant ; taux et plafonds publiés en lignes.",
  exemple: (v) => T(l, `예: 카드값 연체 ${num(v.jours, l)}일, 무담보 채무 ${man(v.dette, l)}`, `Example for a card debt ${num(v.jours, l)} days overdue and ${won(v.dette, l)} of unsecured debt`),
  inputs: [
    { id: 'jours', label: T(l, '연체일수', 'Days overdue'), def: 45, unit: T(l, '일', 'days'), max: 36_500, help: T(l, '가장 오래 밀린 대출 기준입니다. 아직 연체 전이면 0을 넣습니다.', 'Count from the oldest missed payment; enter 0 if you are not late yet.') },
    { id: 'dette', label: T(l, '무담보 채무 원금', 'Unsecured principal'), def: 30_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '신용대출과 카드값처럼 담보 없는 빚의 원금입니다.', 'Credit loans and card balances, principal only.') },
  ],
  run: ({ jours, dette }) => {
    const p = M.programme(Math.max(0, jours));
    const nom = { fast: T(l, '신속채무조정', 'Fast-track adjustment'), pre: T(l, '사전채무조정', 'Pre-workout adjustment'), workout: T(l, '개인워크아웃', 'Personal workout') }[p];
    const rows: [string, string][] =
      p === 'fast' ? [
        [T(l, '대상', 'Who'), T(l, `연체 ${num(G.fast.maxDays, l)}일 이하 또는 연체 우려`, `Up to ${num(G.fast.maxDays, l)} days late, or about to default`)],
        [T(l, '이자율', 'Interest'), T(l, `약정이자 ${pct(G.fast.rateCutMin, l, 0)}~${pct(G.fast.rateCutMax, l, 0)} 인하 (최고 ${pct(G.fast.rateMax, l, 0)}, 최저 ${pct(G.fast.rateFloor, l, 2)})`, `Rate cut ${pct(G.fast.rateCutMin, l, 0)} to ${pct(G.fast.rateCutMax, l, 0)} (capped at ${pct(G.fast.rateMax, l, 0)}, floor ${pct(G.fast.rateFloor, l, 2)})`)],
        [T(l, '원금 감면', 'Principal cut'), T(l, '없음', 'None')],
        [T(l, '상환 기간', 'Repayment period'), T(l, `최장 ${num(G.fast.years, l)}년`, `Up to ${num(G.fast.years, l)} years`)],
      ] : p === 'pre' ? [
        [T(l, '대상', 'Who'), T(l, `연체 ${num(G.fast.maxDays + 1, l)}~${num(G.pre.maxDays, l)}일`, `${num(G.fast.maxDays + 1, l)} to ${num(G.pre.maxDays, l)} days late`)],
        [T(l, '이자율', 'Interest'), T(l, `최대 ${pct(G.pre.rateCutMax, l, 0)} 인하`, `Cut by up to ${pct(G.pre.rateCutMax, l, 0)}`)],
        [T(l, '원금 감면', 'Principal cut'), T(l, `일반 없음, 취약계층 특례 최대 ${pct(G.pre.specialPrincipalCut, l, 0)}`, `None as a rule; up to ${pct(G.pre.specialPrincipalCut, l, 0)} for vulnerable debtors`)],
        [T(l, '상환 기간', 'Repayment period'), T(l, `최장 ${num(G.pre.years, l)}년`, `Up to ${num(G.pre.years, l)} years`)],
      ] : (() => {
        const m = M.mensualite(dette, G.workout.principalCutUnwritten, G.workout.years * 12);
        return [
          [T(l, '대상', 'Who'), T(l, `연체 ${num(G.workout.fromDays, l)}일 이상`, `${num(G.workout.fromDays, l)} days late or more`)],
          [T(l, '이자·연체이자', 'Interest and late interest'), T(l, '전액 감면', 'Waived in full')],
          [T(l, '원금 감면', 'Principal cut'), T(l, `미상각 최대 ${pct(G.workout.principalCutUnwritten, l, 0)}, 상각 ${pct(G.workout.principalCutWrittenMin, l, 0)}~${pct(G.workout.principalCutWrittenMax, l, 0)}`, `Up to ${pct(G.workout.principalCutUnwritten, l, 0)} if not written off; ${pct(G.workout.principalCutWrittenMin, l, 0)} to ${pct(G.workout.principalCutWrittenMax, l, 0)} if written off`)],
          [T(l, `미상각 최대 감면 시 월 원금 (${num(G.workout.years, l)}년 분할)`, `Monthly principal at the maximum cut (${num(G.workout.years, l)} years)`), won(m.mensualite, l)],
        ] as [string, string][];
      })();
    rows.push([T(l, '신청 비용', 'Application fee'), won(D.ccrsFee, l)]);
    return {
      head: [T(l, '맞는 제도', 'Programme that fits'), nom],
      alert: dette > D.ccrsUnsecuredMax
        ? T(l, `무담보 채무가 ${man(D.ccrsUnsecuredMax, l)}을 넘어 신용회복위원회 대상이 아닙니다. 법원 개인회생을 검토하십시오.`, `Unsecured debt above ${won(D.ccrsUnsecuredMax, l)} is outside the scheme: look at court rehabilitation instead.`)
        : undefined,
      rows,
      note: T(l, '신용회복위원회 안내 기준(2026년 초 공개본)의 최대치이며 보장되지 않습니다. 실제 조건은 심사로 정해지니 ccrs.or.kr 또는 1600-5500에서 확인하십시오.', 'Published maximums from the CCRS guidance (early-2026 copy), never guaranteed; terms are set on review. Check ccrs.or.kr or call 1600-5500.'),
    };
  },
});
