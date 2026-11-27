/**
 * Registre des mini-simulateurs (RECETTE §9.3) : un fichier par sujet dans `lib/minis/<kind>.ts`,
 * chargé ici automatiquement. Chaque fichier exporte `default` : (lang) => MiniSpec, et appelle le
 * moteur du site (lib/engine), jamais un second calcul.
 */
import type { MiniSpec } from './mini-types';
import { citationsHorsResultat } from './minis/_loi';
import { P } from './engine/params';
export type Lang = 'ko' | 'en';
type Factory = (l: Lang) => MiniSpec;
const mods = import.meta.glob<{ default: Factory }>(['./minis/*.ts', '!./minis/_*.ts'], { eager: true });
export const MINIS: Record<string, Factory> = Object.fromEntries(
  Object.entries(mods).map(([f, m]) => [f.split('/').pop()!.replace(/\.ts$/, ''), m.default]),
);
/** Étape suivante sous le résultat (trame 2026-11-27) : quoi faire, où, avant quand. Uniquement ce que disent déjà les
 *  pages du site, chacune sourcée (page citée à droite) ; aucune démarche ajoutée. `sans` : pas d'étape sourcée. */
const Tr = P.traffic;
const CCRS: Record<Lang, string> = {
  ko: '신용회복위원회 누리집(ccrs.or.kr)이나 앱으로 신청하거나 가까운 서민금융통합지원센터를 방문합니다 (상담 1600-5500).',
  en: 'Apply online at ccrs.or.kr or through the app, or visit an Integrated Support Centre for Low-income Finance (helpline 1600-5500).' };
const POLICE: Record<Lang, string> = { // gosojang : 형사소송법 제237조, dépôt au 경찰서 ou en ligne
  ko: '관할 경찰서 민원실에 고소장을 내거나 우편으로 보냅니다. 사이버 사기·명예훼손·모욕은 경찰청 사이버범죄 신고시스템으로 접수합니다 (비용 없음).',
  en: 'File the complaint at the local police station’s civil desk or by post; online fraud, defamation and insults go through the National Police Agency’s cybercrime reporting system (no fee).' };
const ENSUITE: Record<string, Record<Lang, string> | { sans: string }> = {
  apryu: { // apryu (résultat « 통장이 막혔다면 » ; 132)
    ko: '통장이 막혔다면 은행에 압류금지 금액이라고 알리고, 그래도 안 풀리면 압류명령을 보낸 법원에 「압류금지채권 범위변경」을 신청합니다 (신청서는 법원 민원실). 무료 상담: 대한법률구조공단 132.',
    en: 'If your account is frozen, tell the bank the protected amount cannot be seized; if it stays frozen, ask the court that issued the seizure order to narrow it (form at the court’s civil desk). Free advice: Korea Legal Aid Corporation, 132.' },
  beomchik: { // beomchikgeum : 도로교통법 제164조, 제165조
    ko: `납부통고서(딱지)를 받은 날부터 ${Tr.beomchikDays1}일 안에 은행이나 우체국에서 냅니다. 넘기면 다음 ${Tr.beomchikDays2}일 동안 ${Math.round(Tr.beomchikSecondSurcharge * 100)}%를 더해 내고, 그래도 안 내면 즉결심판이 청구됩니다.`,
    en: `Pay at a bank or post office within ${Tr.beomchikDays1} days of receiving the ticket. After that, pay ${Math.round(Tr.beomchikSecondSurcharge * 100)}% more within the next ${Tr.beomchikDays2} days; if still unpaid, the case goes to summary court.` },
  byeonhosa: { // minsa-sosong : 민사소송법 제110조
    ko: '이긴 뒤 법원에 「소송비용액 확정신청」을 해 금액을 정해야 변호사비를 상대방에게서 받습니다.',
    en: 'After you win, apply to the court to fix the costs (소송비용액 확정신청); only then can you collect the lawyer’s fee from the other side.' },
  chebul: { // imgeum-chebul : 임금채권보장법 제7조, 시행령 제7조·제9조 ; 1350
    ko: '고용노동부 노동포털이나 사업장 관할 지방고용노동관서에 임금체불 진정을 넣고 (무료, 상담 1350), 체불 확인서를 받으면 미루지 말고 근로복지공단에 간이대지급금을 신청합니다.',
    en: 'File a wage-arrears petition on the Ministry of Employment and Labor’s Labor Portal or at the local labour office (free, helpline 1350); once you have the arrears certificate, apply to the Korea Workers’ Compensation and Welfare Service for the substitute payment without delay.' },
  eumju: { sans: 'Peine légale seulement : la suite (enquête, procès) ne dépend pas du lecteur ; aucune démarche sourcée sur la page.' },
  goso: POLICE,
  sagi: POLICE,
  moyok: POLICE,
  myeongye: { // myeongye-hweson
    ko: '게시물 화면을 주소(URL)와 날짜가 보이게 저장하고, 작성자 아이디와 함께 관할 경찰서에 고소장을 내거나 경찰청 사이버범죄 신고시스템을 이용합니다 (비용 없음).',
    en: 'Save the post with its address (URL) and date visible, then file a complaint with the author’s ID at the local police station or through the National Police Agency’s cybercrime reporting system (no fee).' },
  gwatae: { // gwataeryo (의견제출 기한, 질서위반행위규제법 제18조)
    ko: '사전통지서의 의견제출 기한 안에 내면 감경 대상 위반은 금액이 줄어듭니다. 부당하다면 같은 기한 안에 사진 등 자료를 붙여 의견을 냅니다.',
    en: 'Pay within the comment deadline on the advance notice (eligible offences are then reduced); if the fine is wrong, send your objection with photos or other evidence within the same deadline.' },
  haego: { // budang-haego : 근로기준법 제28조
    ko: '마감일 전에 사업장 소재지를 관할하는 지방노동위원회에 구제신청서를 냅니다 (우편·방문·누리집, 비용 없음). 하루만 늦어도 각하되니 미리 접수하세요.',
    en: 'Before the last day, file the remedy application with the Regional Labor Relations Commission for the workplace (post, in person or online; free). One day late and it is dismissed, so file early.' },
  hoesaeng: { // chaemu-jojeong
    ko: '주소지를 관할하는 회생법원이나 지방법원 본원에 신청서, 채권자목록, 재산목록, 수입 및 지출 목록, 변제계획안을 냅니다.',
    en: 'File the application, list of creditors, list of assets, income and expense statement and repayment plan with the rehabilitation court or main district court for your address.' },
  pasan: { // pasan
    ko: '주소지를 관할하는 회생법원 또는 지방법원 본원에 파산·면책 신청서를 냅니다 (전자소송도 가능). 무료 상담: 대한법률구조공단 132.',
    en: 'File the bankruptcy and discharge application with the rehabilitation court or main district court for your address (e-filing also possible). Free advice: Korea Legal Aid Corporation, 132.' },
  imchagwon: { // imchagwon-deunggi : 주택임대차보호법 제3조의3
    ko: '집주인이 보증금을 돌려주지 않으면 주택 소재지를 관할하는 지방법원·지원·시·군법원에 임차권등기명령을 신청합니다 (금액은 접수 전 법원 민원실에 확인).',
    en: 'If the landlord does not return the deposit, apply for a lease registration order at the district court, branch court or city/county court where the home is (check the fees with the court’s civil desk first).' },
  jeonse: { // jeonse-sagi (피해자 결정 신청처, 유효기간)
    ko: '피해자 결정은 주택이 있는 시·도에 신청합니다. 결과의 신청 기한(법의 유효기간) 전에 신청하세요.',
    en: 'Apply for victim status to the city or province where the home is, before the deadline shown (the Act’s expiry).' },
  jigeup: { // jigeup-myeongnyeong (어디에, 전자소송)
    ko: '채무자의 주소지 등을 관할하는 지방법원이나 시·군법원에 내거나, 전자소송 사이트에서 신청하고 인지대와 송달료를 바로 냅니다.',
    en: 'File at the district court or city/county court for the debtor’s address, or online on the e-court site, paying the stamp duty and service fees at once.' },
  naeyong: { // naeyong-jeungmyeong
    ko: '같은 문서를 3부 만들어 우체국 창구에 냅니다 (상대방 1부, 우체국 보관 1부, 내 1부). 문안이 어려우면 대한법률구조공단(132)에 상의하세요.',
    en: 'Print three copies and take them to a post office counter (one for the other side, one kept by the post office, one for you). For help with the wording: Korea Legal Aid Corporation, 132.' },
  saechulbal: { // saechulbal-gigeum
    ko: '새출발기금 누리집(새출발기금.kr)에서 본인 인증 뒤 채무를 조회해 신청합니다. 기한이 가까우니 먼저 새출발기금.kr이나 1660-1378에서 현재 신청기한을 확인하세요.',
    en: 'Sign in on the Fresh Start Fund site (새출발기금.kr), check your debts and apply. The deadline is close: first confirm it on the site or at 1660-1378.' },
  sago: { sans: 'Montant du barème d’assurance seulement ; aucune démarche du lecteur sourcée sur la page.' },
  sinbok: CCRS, sinsok: CCRS, workout: CCRS,
  sosong: { // minsa-sosong : 민사소송법 제110조 ; 전자소송
    ko: '소장은 전자소송으로 내면 인지대가 줄어듭니다. 이긴 뒤에는 「소송비용액 확정신청」으로 금액을 정해야 비용을 받습니다.',
    en: 'Filing the claim online lowers the stamp duty. After you win, apply to fix the costs (소송비용액 확정신청) before you can collect them.' },
  sosongbiyong: { sans: 'Accueil : le résultat oriente vers la page de la voie choisie (bouton sous le résultat).' },
  yego: { sans: 'Montant seulement ; aucune démarche de réclamation sourcée sur la page.' },
  yuye: { sans: 'Date de fin seulement ; le sursis court sans démarche du lecteur.' },
};

/** Sujets décrits (tests/trame-2026-11-26c.test.ts : chaque spec part de params.exemple). */
export const KINDS = () => Object.keys(MINIS);

/** Une spec par sujet et langue, toujours le même objet (trame 2026-11-27 : un objet neuf à chaque rendu relançait l'effet). */
const DEJA = new Map<string, MiniSpec>();
export function getSpec(kind: string, lang: string): MiniSpec {
  const f = MINIS[kind];
  if (!f) throw new Error(`Mini-simulateur inconnu : ${kind} (créer src/lib/minis/${kind}.ts)`);
  const k = `${kind}|${lang}`;
  if (!DEJA.has(k)) {
    const l: Lang = lang === 'en' ? 'en' : 'ko';
    const spec = f(l);
    const e = ENSUITE[kind];
    const suite = e && !('sans' in e) ? { ensuite: spec.ensuite ?? { texte: e[l] } } : { sansEnsuite: e?.sans };
    DEJA.set(k, { ...spec, ...suite, run: (v) => citationsHorsResultat(spec.run(v)) });
  }
  return DEJA.get(k)!;
}
