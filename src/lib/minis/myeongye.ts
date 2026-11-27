import { P } from '../engine/params';
import * as M from '../engine/index';
import { T, man, num, date, type L } from './_kit';
import type { MiniSpec } from '../mini-types';

/** 명예훼손 : peine maximale légale et prescription selon le moyen (말·출판물·온라인) et la vérité des faits. */
const IDS: M.OffenceId[][] = [['defamFact', 'defamFalse'], ['pubFact', 'pubFalse'], ['onlineFact', 'onlineFalse']];
// Formes de peine prévues par le texte (형법 제307·309조, 정보통신망법 제70조) : 금고 ou 자격정지 à côté du 징역.
const GEUMGO = ['defamFact', 'pubFact'];
const JAGYEOK = ['defamFalse', 'pubFalse', 'onlineFalse'];
// Nom de l'article en anglais (o.law est écrit en coréen dans params).
const loi = (s: string, l: L) => (l === 'en' ? s.replace('정보통신망법', 'Network Act').replace('특경법', 'Specific Economic Crimes Act').replace('형법', 'Criminal Act').replace(/제(\d+)조/, 'art. $1').replace(/ ?([①②③])/, (_, c) => `(${'①②③'.indexOf(c) + 1})`).replace(/ (\d+)호/, ', item $1') : s);
const ans = (n: number, l: L) => T(l, `${num(n, l)}년`, `${num(n, l)} year${n === 1 ? '' : 's'}`);
type Off = { law: string; prisonMax: number; fineMax: number; fineMaxBefore?: number; from?: string; victimVeto?: boolean };

export default (l: L): MiniSpec => {
  const from = P.penal.offences.onlineFalse.from;
  return {
    title: T(l, '명예훼손 형량·공소시효 계산', 'Defamation penalty and limitation check'),
    cta: '',
  lignesLibres: "Peine légale : aucune somme payée ou reçue, seulement des plafonds et des délais.",
    exemple: T(l, '예: 단체 대화방에 동료에 대한 허위 소문을 올린 경우', 'Example for a false rumour about a colleague posted in a group chat'),
    inputs: [
      { id: 'medium', label: T(l, '어떻게 퍼뜨렸나요', 'How was it spread'), def: 2, options: [
        { value: '0', label: T(l, '말로 (여러 사람 앞, 전화 등)', 'Spoken (in front of others, by phone)') },
        { value: '1', label: T(l, '신문·잡지·책 등 출판물', 'Newspaper, magazine, book or leaflet') },
        { value: '2', label: T(l, '인터넷·SNS·단체 대화방', 'Internet, social media, group chat') }] },
      { id: 'truth', label: T(l, '드러낸 내용', 'What was said'), def: 1, options: [
        { value: '0', label: T(l, '사실 (진실한 내용)', 'True facts') },
        { value: '1', label: T(l, '허위 사실 (거짓인 줄 알고)', 'False facts (knowingly)') }] },
      { id: 'avant', label: T(l, '게시한 날', 'Date of the post'), def: 0, options: [
        { value: '0', label: T(l, `${date(from, l)} 이후`, `On or after ${date(from, l)}`) },
        { value: '1', label: T(l, `${date(from, l)} 이전`, `Before ${date(from, l)}`) }],
        help: T(l, '법정형은 행위한 때의 법을 따릅니다(형법 제1조).', 'The penalty is the one in force when the act was done (Criminal Act, art. 1).'),
        showIf: (v) => v.medium === 2 && v.truth === 1 },
    ],
    run: ({ medium, truth, avant }) => {
      const id = IDS[medium]?.[truth] ?? 'defamFact';
      const o = M.offence(id) as Off;
      const fine = avant === 1 && o.fineMaxBefore ? o.fineMaxBefore : o.fineMax;
      const pres = M.prescriptionDe(id);
      const forme = GEUMGO.includes(id) ? T(l, '징역이나 금고', 'prison (jingyeok or geumgo)') : JAGYEOK.includes(id) ? T(l, '징역, 자격정지', 'prison, disqualification') : T(l, '징역', 'prison');
      const purpose = medium > 0 ? T(l, '「사람을 비방할 목적」이 있어야 이 조항이 적용됩니다. 목적이 없으면 형법의 명예훼손죄(제307조)로 처벌합니다.', 'This article needs an intent to disparage (bibang mokjeok, 비방할 목적); without it, the Criminal Act defamation offence (art. 307) applies instead.') : '';
      return {
        head: [T(l, '법이 정한 최고형', 'Maximum penalty set by law'), T(l, `징역 ${num(o.prisonMax, l)}년 또는 벌금 ${man(fine, l)}`, `${ans(o.prisonMax, l)} or ${man(fine, l)}`)],
        rows: [
          [T(l, '적용 조문', 'Article applied'), loi(o.law, l)],
          [T(l, '형의 종류', 'Types of penalty'), T(l, `${forme} 또는 벌금`, `${forme} or a fine`)],
          [T(l, `공소시효 (법정형 ${num(o.prisonMax, l)}년 기준, 형사소송법 제249조)`, `Limitation period (based on the ${num(o.prisonMax, l)}-year maximum, CPA art. 249)`), ans(pres, l)],
          [T(l, '처벌 조건', 'Condition for prosecution'), T(l, '반의사불벌죄: 피해자가 원하지 않으면 처벌 못 함', 'Victim-veto offence (banuisabulbeoljoe): no punishment if the victim objects')],
          [T(l, '공익 목적 진실 (형법 제310조)', 'Truth in the public interest (art. 310)'), id === 'defamFact' ? T(l, '처벌하지 않을 수 있음', 'Can be a defence') : T(l, '이 조항에는 적용되지 않음', 'Not available for this article')],
        ],
        alert: purpose || undefined,
        note: T(l, '법이 허용하는 상한이며, 실제 선고형은 대부분 이보다 훨씬 낮습니다. 공소시효는 글을 올리거나 말한 날부터 셉니다.', 'This is the ceiling the law allows; sentences actually handed down are usually far lower. The limitation period runs from the day the words were spoken or posted.'),
      };
    },
  };
};
