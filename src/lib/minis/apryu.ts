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
    { id: 'salaire', label: T(l, '매달 받는 월급 (세금 뺀 금액)', 'Monthly take-home pay'), def: P.exemple.valeurs.salaire, unit: U(l), max: 1_000_000_000, help: T(l, '통장에 실제로 들어오는 월급. 월급이 없으면(연금만 받거나 가게를 접었다면) 0', 'Net pay on your payslip, after income tax and social insurance') },
    { id: 'solde', label: T(l, '모든 통장 잔액 합계', 'Total balance of all your bank accounts'), def: 3_000_000, unit: U(l), max: 10_000_000_000, help: T(l, '은행·저축은행·우체국 등 본인 명의 계좌를 모두 더합니다. 이미 들어온 월급도 이 잔액에 넣습니다', 'Add every account in your name: banks, savings banks, post office, including pay already paid in') },
    { id: 'apres', label: T(l, '압류가 들어온 때 (법원 접수일 기준)', 'When the seizure was filed (court filing date)'), def: 1, options: [
      { value: '1', label: T(l, `${date(S.from, l)} 이후`, `On or after ${date(S.from, l)}`) },
      { value: '0', label: T(l, `${date(S.from, l)} 전`, `Before ${date(S.from, l)}`) }],
      help: T(l, '아직 압류가 안 들어왔다면 그대로 두세요', 'Filing date on the court decision; if unsure, keep the default') },
  ],
  run: ({ salaire, solde, apres }) => {
    const iso = apres === 0 ? M.ajouterJours(S.from, -1) : S.from;
    const s = M.salaire(salaire, iso);
    const c = M.comptes(solde, iso);
    const { min, maxBase } = M.seuils(iso);
    const regle = {
      tout: T(l, `월급이 ${man(min, l)} 이하라 월급 전부가 지켜집니다`, `all of it, at or under ${won(min, l)}`),
      minimum: T(l, `최저 ${man(min, l)} 적용`, `${won(min, l)} floor applies`),
      moitie: T(l, '월급의 절반', 'half of pay'),
      maximum: T(l, `최고액 적용: ${man(maxBase, l)} + 초과분의 일부`, `ceiling applies: ${won(maxBase, l)} plus part of the excess`),
    }[s.regle];
    return {
      head: [T(l, '매달 월급에서 지켜지는 돈', 'Pay protected each month'), won(s.protege, l)],
      rows: [
        [T(l, '적용된 기준', 'Rule applied'), regle],
        [T(l, '매달 월급에서 가져갈 수 있는 돈 (빚 준 사람 몫)', 'Pay that can be seized each month (what a creditor can take)'), won(s.saisissable, l)],
        [T(l, `지금 통장에서 지켜지는 돈 (모든 계좌 합쳐 최대 ${man(c.seuil, l)})`, `Accounts protected (up to ${won(c.seuil, l)} in total)`), won(c.protege, l)],
        [T(l, '통장에서 압류될 수 있는 금액', 'Account money that can be seized'), won(c.saisissable, l)],
        [T(l, '월급과 통장은 어떻게 다른가요?', 'Pay and accounts'), T(l, `회사에서 월급이 압류되면 매달 ${man(s.protege, l)}이 남습니다. 통장이 압류되면 모든 통장을 합쳐 ${man(c.seuil, l)}까지 남습니다. 월급이 통장에 들어온 뒤에는 통장 기준으로 봅니다`, `${won(s.protege, l)} of pay, and separately up to ${won(c.seuil, l)} in accounts`)],
        [T(l, '가족 빚 때문에도 압류되나요?', 'Can a relative’s debt lead to seizure?'), T(l, '아니요. 내가 보증을 서거나 함께 빌리지 않았고 상속받은 빚도 아니라면, 가족의 빚으로 내 월급이나 통장은 압류되지 않습니다', 'No. Unless you guaranteed it, borrowed jointly or inherited it, a relative’s debt cannot be collected from your pay or accounts')],
        [T(l, '통장이 막혔다면', 'If your account was frozen'), T(l, `① 은행에 ${man(c.seuil, l)}까지는 압류금지라고 알리기 ② 안 풀리면 압류를 보낸 법원에 '압류를 줄여 달라'는 신청서(압류금지채권 범위변경 신청) 내기 ③ 신청서는 법원 민원실에서 받을 수 있습니다`, `① Tell the bank the first ${won(c.seuil, l)} is protected ② if it stays frozen, apply to the court that issued the order to narrow the seizure ③ forms are at the court's civil service desk`)],
      ],
      alert: apres === 0 ? T(l, `${date(S.from, l)} 전에 접수된 압류명령에는 옛 기준 ${man(min, l)}이 적용됩니다.`, `A seizure order filed before ${date(S.from, l)} keeps the old ${won(min, l)} threshold.`)
        : T(l, "법원에서 '지급명령' 서류를 받았나요? 받은 날부터 2주 안에 그 법원에 이의신청서를 내세요. 안 내면 확정되어 월급·통장이 압류될 수 있습니다(민사소송법 제469조·제474조).", 'Got a payment order from the court? File an objection with that court within 2 weeks of receiving it, or it becomes final and enforceable (Civil Procedure Act arts. 469, 474).'),
      note: T(l, `통장이 막혀도 모든 계좌를 합쳐 ${man(c.seuil, l)}까지는 압류할 수 없는 돈입니다. 은행이 풀어 주지 않거나 남은 돈으로 생활하기 어려우면, 압류명령을 보낸 법원에 「압류금지채권 범위변경」을 신청해 압류를 줄여 달라고 할 수 있습니다(민사집행법 제246조). 월급은 세후 금액 기준입니다. 국민연금을 「국민연금 안심통장(급여 수급 전용 계좌)」으로 받으면 그 통장의 연금은 압류할 수 없습니다(국민연금법 제54조의2·제58조 제3항). 잘 모르겠으면 대한법률구조공단(국번 없이 132)에 무료로 물어볼 수 있습니다.`,
        'Based on take-home pay. Free questions: Korea Legal Aid Corporation, dial 132. Cash on hand and the living-expenses account share the same account ceiling. If you still cannot live on what is left, you can ask the court to widen the protection (Civil Execution Act art. 246; Enforcement Decree arts. 3, 4, 7).'),
    };
  },
});
