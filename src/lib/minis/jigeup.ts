import { P } from '../engine/params';
import * as M from '../engine/index';
import type { MiniSpec } from '../mini-types';
import { T, won, man, num, yesNo, U, type L } from './_kit';

/** 지급명령 : ce que coûte la demande (인지 1/10 + 송달료 6 회분) et ce que le créancier ajoute si le débiteur fait 이의. */
const C = P.court;
export default (l: L): MiniSpec => ({
  title: T(l, '지급명령 비용 계산기', 'Payment order cost calculator'),
  cta: '',
  exemple: (v) => T(l,
    `예: ${man(v.soga, l)}을 받지 못한 채권자 1명, 채무자 ${num(v.debiteurs, l)}명, ${v.efile === 1 ? '전자소송' : '종이 신청서'} 접수`,
    `Example for one creditor owed ${won(v.soga, l)} by ${num(v.debiteurs, l)} debtor(s), ${v.efile === 1 ? 'filed online' : 'filed on paper'}`),
  inputs: [
    { id: 'soga', label: T(l, '청구 원금', 'Principal claimed'), def: 10_000_000, unit: U(l), max: 100_000_000_000,
      help: T(l, '이자와 지연손해금은 빼고 원금만 넣습니다', 'Principal only: interest is not counted in the claim value') },
    { id: 'debiteurs', label: T(l, '돈을 갚을 사람 수 (나는 빼고)', 'Number of debtors (not counting you)'), def: 1, max: 50,
      help: T(l, '연대보증인도 채무자 1명으로 셉니다', 'A joint guarantor counts as one more debtor') },
    { id: 'efile', label: T(l, '전자소송으로 신청', 'Filed online (e-court)'), def: 0, options: yesNo(l), help: T(l, "잘 모르면 '아니요' 그대로 두세요", 'If unsure, leave it on no') },
  ],
  run: ({ soga, debiteurs, efile }) => {
    const e = efile === 1;
    const n = 1 + Math.max(1, Math.round(debiteurs));
    const j = M.courtCost(soga, 'jigeup', n, e);
    const inst = M.instance(soga);
    const s = M.courtCost(soga, inst, n, e);
    const plusInji = s.inji - j.inji;
    const plusSongdal = Math.max(0, s.songdal - j.songdal);
    const part = num(1 / C.inji.multipliers.jigeup, l);
    const neuf = num(C.inji.efile * 10, l);
    return {
      head: [T(l, '지급명령 신청 때 내는 돈', 'Paid when you apply'), won(j.total, l)],
      rows: [
        [T(l, `인지대 (소장 인지액의 ${part}분의 1${e ? `, 전자 10분의 ${neuf}` : ''})`, `Stamp duty (1/${part} of the lawsuit stamp${e ? `, ${neuf}/10 online` : ''})`), won(j.inji, l)],
        [T(l, `송달료 (${num(j.rounds, l)}회분 × ${num(n, l)}명)`, `Service fees (${num(j.rounds, l)} rounds × ${num(n, l)} parties)`), won(j.songdal, l)],
        [T(l, `이의 시 추가 인지대 (소장 ${won(s.inji, l)} − 납부액)`, `Extra stamp if the debtor objects (lawsuit ${won(s.inji, l)} minus paid)`), won(plusInji, l)],
        [T(l, `이의 시 추가 송달료 (소송 ${num(s.rounds, l)}회분 기준, 추정)`, `Extra service fees if objected (${num(s.rounds, l)} lawsuit rounds, estimate)`), won(plusSongdal, l)],
        [T(l, '이의로 소송이 되면 법원 비용 합계', 'Court total if it becomes a lawsuit'), won(j.total + plusInji + plusSongdal, l)],
      ],
      note: T(l,
        '채무자가 지급명령 정본을 받은 날부터 2주 안에 이의하면 소송으로 넘어가고, 인지 차액을 보정해야 합니다(민사소송 등 인지법 제7조③). 추가 송달료는 법원 보정명령에 따라 달라질 수 있습니다.',
        'If the debtor objects within two weeks of receiving the order, the case becomes a lawsuit and you must top up the stamp (Civil Litigation Stamp Act, art. 7(3)). The court’s correction order sets the exact extra service fee.'),
    };
  },
});
