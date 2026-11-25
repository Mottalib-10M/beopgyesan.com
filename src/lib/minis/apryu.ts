import { P } from '../engine/params';
import * as M from '../engine/index';
import { T, won, man, date, U, type L } from './_kit';
import type { MiniSpec } from '../mini-types';

/** Montants insaisissables : salaire mensuel net et soldes bancaires (민사집행법 제246조, 시행령 제3·4·7조).
 *  Le seuil dépend de la date de dépôt de la demande de 압류명령 (avant / à partir de P.seizure.from). */
const S = P.seizure;
export default (l: L): MiniSpec => ({
  title: T(l, '압류금지 금액 계산기: 월급·통장', 'Seizure-protected amount: pay and bank accounts'),
  cta: '',
  exemple: (v) => T(l, `예: 세후 월급 ${man(v.salaire, l)}, 통장 잔액 합계 ${man(v.solde, l)}인 직장인`, `Example for a worker taking home ${won(v.salaire, l)} a month with ${won(v.solde, l)} across all bank accounts`),
  inputs: [
    { id: 'salaire', label: T(l, '세후 월급', 'Monthly take-home pay'), def: 3_000_000, unit: U(l), max: 1_000_000_000, help: T(l, '급여명세서의 실수령액 (소득세·4대보험을 뺀 금액)', 'Net pay on your payslip, after income tax and social insurance') },
    { id: 'solde', label: T(l, '모든 통장 잔액 합계', 'Total balance of all your bank accounts'), def: 3_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '은행·저축은행·우체국 등 본인 명의 계좌를 모두 더합니다', 'Add every account in your name: banks, savings banks, post office') },
    { id: 'apres', label: T(l, '압류명령 신청 접수일', 'Date the seizure order was filed'), def: 1, options: [
      { value: '1', label: T(l, `${date(S.from, l)} 이후`, `On or after ${date(S.from, l)}`) },
      { value: '0', label: T(l, `${date(S.from, l)} 전`, `Before ${date(S.from, l)}`) }],
      help: T(l, '압류 결정문의 사건번호 옆 접수일, 모르면 기본값', 'Filing date on the court decision; if unsure, keep the default') },
  ],
  run: ({ salaire, solde, apres }) => {
    const iso = apres === 0 ? M.ajouterJours(S.from, -1) : S.from;
    const s = M.salaire(salaire, iso);
    const c = M.comptes(solde, iso);
    const { min, maxBase } = M.seuils(iso);
    const regle = {
      tout: T(l, `${man(min, l)} 이하라 전액`, `all of it, at or under ${won(min, l)}`),
      minimum: T(l, `최저 ${man(min, l)} 적용`, `${won(min, l)} floor applies`),
      moitie: T(l, '월급의 절반', 'half of pay'),
      maximum: T(l, `최고액 적용: ${man(maxBase, l)} + 초과분의 일부`, `ceiling applies: ${won(maxBase, l)} plus part of the excess`),
    }[s.regle];
    return {
      head: [T(l, '압류해도 남는 돈 (매달 월급 + 통장)', 'Protected from seizure (monthly pay + accounts)'), won(s.protege + c.protege, l)],
      rows: [
        [T(l, `월급 보호액, 매달 (${regle})`, `Pay protected each month (${regle})`), won(s.protege, l)],
        [T(l, '월급에서 압류될 수 있는 금액, 매달', 'Pay that can be seized each month'), won(s.saisissable, l)],
        [T(l, `통장 보호액 (모든 계좌 합계 최대 ${man(c.seuil, l)})`, `Accounts protected (up to ${won(c.seuil, l)} in total)`), won(c.protege, l)],
        [T(l, '통장에서 압류될 수 있는 금액', 'Account money that can be seized'), won(c.saisissable, l)],
      ],
      alert: apres === 0 ? T(l, `${date(S.from, l)} 전에 접수된 압류명령에는 옛 기준 ${man(min, l)}이 적용됩니다.`, `A seizure order filed before ${date(S.from, l)} keeps the old ${won(min, l)} threshold.`) : undefined,
      note: T(l, '세후 월급 기준입니다. 보유 현금과 생계비계좌 잔액은 통장 보호 한도 안에서 함께 셉니다. 생활이 어려우면 법원에 범위변경을 신청할 수 있습니다(민사집행법 제246조, 시행령 제3·4·7조).',
        'Based on take-home pay. Cash on hand and the living-expenses account share the same account ceiling. If you still cannot live on what is left, you can ask the court to widen the protection (Civil Execution Act art. 246; Enforcement Decree arts. 3, 4, 7).'),
    };
  },
});
