import { P } from '../engine/params';
import * as M from '../engine/index';
import type { MiniSpec } from '../mini-types';
import { T, won, num, yesNo, type L } from './_kit';

/** 내용증명 envoyé au guichet de la poste : tarif du 고시 제2026-45호 (via M.contenuCertifie). */
const Po = P.court.post;
export default (l: L): MiniSpec => ({
  title: T(l, '내용증명 요금 계산기', 'Certified letter cost calculator'),
  cta: '',
  exemple: (v) => T(l, `예: ${num(v.pages, l)}장짜리 통지서를 ${num(v.dest, l)}명에게 우체국 창구에서 발송`, `Example for a ${num(v.pages, l)}-page notice sent to ${num(v.dest, l)} recipient(s) at a post office counter`),
  inputs: [
    { id: 'pages', label: T(l, '문서 장수', 'Pages in the letter'), def: 2, unit: T(l, '장', 'pages'), max: 100,
      help: T(l, 'A4 한 면이 1장입니다', 'One printed A4 side is one page') },
    { id: 'dest', label: T(l, '받는 사람 수 (같은 내용)', 'Recipients (same text)'), def: 1, max: 50 },
    { id: 'preuve', label: T(l, '배달증명 추가', 'Add proof of delivery'), def: 0, options: yesNo(l),
      help: T(l, '상대방이 받은 날짜까지 증명할 때', 'To prove the day it was received') },
  ],
  run: ({ pages, dest, preuve }) => {
    const r = M.contenuCertifie(pages, dest, preuve === 1);
    const p = Math.max(1, Math.round(pages)), d = Math.max(1, Math.round(dest));
    const rows: Array<[string, string]> = [
      [T(l, `내용증명 수수료 (첫 장 ${won(Po.certFirstPage, l)} + 추가 ${num(p - 1, l)}장 × ${won(Po.certExtraPage, l)}${d > 1 ? ` + 수취인 ${num(d - 1, l)}명 × ${won(Po.certExtraRecipient, l)}` : ''})`,
        `Certification fee (first page ${won(Po.certFirstPage, l)} + ${num(p - 1, l)} × ${won(Po.certExtraPage, l)}${d > 1 ? ` + ${num(d - 1, l)} extra recipient(s) × ${won(Po.certExtraRecipient, l)}` : ''})`), won(r.cert, l)],
      [T(l, `우편요금 + 등기 수수료 (${num(d, l)}통)`, `Postage + registered mail (${num(d, l)} item(s))`), won(r.envoi, l)],
    ];
    if (preuve === 1) rows.push([T(l, `배달증명 (${num(d, l)}통 × ${won(Po.deliveryProof, l)})`, `Proof of delivery (${num(d, l)} × ${won(Po.deliveryProof, l)})`), won(r.preuve, l)]);
    return {
      head: [T(l, '우체국에 내는 요금', 'Paid at the post office'), won(r.total, l)],
      rows,
      note: T(l, `우편요금은 규격 우편 기본 무게 구간(${won(Po.letter, l)}) 기준이며, 장수가 많아 무거워지면 조금 오릅니다. 과학기술정보통신부 고시 제2026-45호.`,
        `Postage assumes the ${won(Po.letter, l)} standard-letter weight band; a thick letter costs slightly more. Ministry of Science and ICT notice 2026-45.`),
    };
  },
});
