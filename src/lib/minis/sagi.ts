import { P } from '../engine/params';
import * as M from '../engine/index';
import type { OffenceId } from '../engine/penal';
import { T, man, num, date, U, type L } from './_kit';
import type { MiniSpec } from '../mini-types';

/** 사기 : qualification selon le gain (형법 제347조 ou 특경법 제3조), peine légale maximale, prescription.
 *  Jamais une fourchette de 양형기준 (non vérifiée). */
const O = P.penal.offences;
export type FraudId = Extract<OffenceId, 'fraud' | 'fraud5' | 'fraud50'>;

/** Peine que la loi permet, en mots. `avant` : faits commis avant l'entrée en vigueur de la loi du 2025-12-23. */
export function peine(id: FraudId, l: L, avant = false): string {
  if (id === 'fraud50') return T(l, `무기 또는 ${O.fraud50.prisonMin}년 이상 징역`, `life or at least ${O.fraud50.prisonMin} years`);
  if (id === 'fraud5') return T(l, `${O.fraud5.prisonMin}년 이상 유기징역 (최고 ${O.fraud5.prisonMax}년)`, `${O.fraud5.prisonMin} to ${O.fraud5.prisonMax} years`);
  const y = avant ? O.fraud.prisonMaxBefore : O.fraud.prisonMax, f = avant ? O.fraud.fineMaxBefore : O.fraud.fineMax;
  return T(l, `징역 ${y}년 이하 또는 벌금 ${man(f, l)} 이하`, `up to ${y} years or a ${man(f, l)} fine`);
}
/** Article appliqué, dans la langue de la page (la clé `law` de P est en coréen). */
export const loi = (id: FraudId, l: L) => (l === 'en'
  ? { fraud: 'Criminal Act art. 347', fraud5: 'Specific Economic Crimes Act art. 3(1)(ii)', fraud50: 'Specific Economic Crimes Act art. 3(1)(i)' }[id]
  : O[id].law);
/** Prescription (형사소송법 제249조) ; avant 2025-12-23, le 사기 simple suit son ancien maximum. */
export const prescriptionFraude = (id: FraudId, avant = false) =>
  id === 'fraud' && avant ? M.prescription(O.fraud.prisonMaxBefore) : M.prescriptionDe(id);

export default (l: L): MiniSpec => ({
  title: T(l, '사기죄 형량 계산기: 이득액별 법정형', 'Fraud penalty calculator: the legal maximum by amount'),
  cta: '',
  exemple: (v) => T(l, `예: 피해자 1명에게서 ${man(v.gain, l)}을 받아 낸 사기`, `Example for a fraud that took ${man(v.gain, l)} from one victim`),
  inputs: [
    { id: 'gain', label: T(l, '속여서 얻은 금액 (이득액)', 'Amount obtained by deception'), def: 30_000_000, unit: U(l), max: 10_000_000_000_000,
      help: T(l, '같은 피해자에게서 받은 돈의 합계. 피해자가 여러 명이면 보통 한 명씩 따로 봅니다.', 'Total taken from the same victim; several victims are usually counted one by one.') },
    { id: 'apres', label: T(l, '범행 시점', 'When the offence was committed'), def: 1, options: [
      { value: '1', label: T(l, `${date(O.fraud.from, l)} 이후`, `On or after ${date(O.fraud.from, l)}`) },
      { value: '0', label: T(l, `${date(O.fraud.from, l)} 이전`, `Before ${date(O.fraud.from, l)}`) }] },
  ],
  run: ({ gain, apres }) => {
    const id = M.fraudeQualif(gain) as FraudId;
    const avant = id === 'fraud' && apres === 0;
    const base = { fraud: T(l, `${man(O.fraud5.gainFrom, l)} 미만: 형법만 적용`, `Under ${man(O.fraud5.gainFrom, l)}: Criminal Act only`),
      fraud5: T(l, `${man(O.fraud5.gainFrom, l)} 이상 ${man(O.fraud50.gainFrom, l)} 미만`, `${man(O.fraud5.gainFrom, l)} up to ${man(O.fraud50.gainFrom, l)}`),
      fraud50: T(l, `${man(O.fraud50.gainFrom, l)} 이상`, `${man(O.fraud50.gainFrom, l)} or more`) }[id];
    const rows: Array<[string, string]> = [
      [T(l, '적용 법조', 'Provision applied'), loi(id, l)],
      [T(l, '이득액 구간', 'Amount band'), base],
      [T(l, '공소시효 (형사소송법 제249조)', 'Limitation period (CPA art. 249)'), T(l, `${num(prescriptionFraude(id, avant), l)}년`, `${num(prescriptionFraude(id, avant), l)} years`)],
    ];
    if (id === 'fraud') rows.push([T(l, '적용되는 법', 'Version of the law'), avant
      ? T(l, `개정 전 상한 (형법 제1조 ①: 행위 당시 법)`, 'Old maximum (Criminal Act art. 1(1): law at the time)')
      : T(l, `${date(O.fraud.from, l)} 개정 상한`, `Maximum raised on ${date(O.fraud.from, l)}`)]);
    else rows.push([T(l, '벌금 병과', 'Added fine'), T(l, '이득액 이하 벌금을 함께 선고할 수 있음 (특경법 제3조 ②)', 'A fine up to the amount gained may be added (art. 3(2))')]);
    return {
      head: [T(l, '법이 허용하는 형', 'Penalty the law allows'), peine(id, l, avant)],
      rows,
      note: T(l, '법정형의 범위일 뿐 예상 선고형이 아닙니다. 실제 형은 피해 회복, 합의, 전과를 보고 판사가 정합니다. 형법 제347조, 특경법 제3조.',
        'This is the statutory range, not a forecast: the judge sets the sentence after weighing repayment, settlement and record. Criminal Act art. 347; Aggravated Punishment of Specific Economic Crimes Act art. 3.'),
    };
  },
});
