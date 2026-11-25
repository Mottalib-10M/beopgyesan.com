/**
 * Frais de justice (민사소송 등 인지법, 송달료규칙) et barème des honoraires d'avocat remboursables
 * (변호사보수의 소송비용 산입에 관한 규칙). Toutes les valeurs viennent de params (`P.court`).
 */
import { P } from './params';

const C = P.court;

/** Procédures couvertes. Le nombre de « 회분 » de 송달료 par partie est lu dans `P.court.songdal.counts`. */
export type Proc = keyof typeof C.songdal.counts;
export const PROCS = Object.keys(C.songdal.counts) as Proc[];

/** Arrondi légal du 인지액 (인지법 제2조 ②) : moins de 1 000 wons → 1 000 ; sinon les centaines en dessous de 100 tombent. */
export function arrondiInji(x: number): number {
  if (x <= 0) return 0;
  if (x < C.inji.minimum) return C.inji.minimum;
  // 50 000 000 × 0,0045 = 224 999,999… en flottant : on arrondit au millième avant de tronquer.
  return Math.floor(Math.round(x * 1000) / 1000 / C.inji.truncate) * C.inji.truncate;
}

/** 인지액 du 소장 de 1re instance pour un 소가 donné (인지법 제2조 ①), avant arrondi. */
export function injiBrut(soga: number): number {
  if (soga <= 0) return 0;
  const b = C.inji.brackets.find((x) => x.upTo === null || soga < x.upTo)!;
  return soga * b.rate + b.add;
}

/** Tribunal de 1re instance selon le 소가 : 소액 (≤ plafond 소액사건), 단독, 합의부. */
export function instance(soga: number): 'soaek' | 'dandok' | 'hapui' {
  if (soga <= C.smallClaimsMax) return 'soaek';
  if (soga <= C.singleJudgeMax) return 'dandok';
  return 'hapui';
}

/** 인지액 d'un acte : 1re instance, appel (×1,5), pourvoi (×2), 지급명령 (×1/10), 조정 (×1/5)… ; e-소송 : × efile. */
export function inji(soga: number, proc: Proc, efile = false): number {
  const fixe = (C.inji.fixed as Record<string, number>)[proc];
  if (fixe) return fixe;
  const mult = (C.inji.multipliers as Record<string, number>)[proc] ?? 1;
  // 제16조 : 9/10 appliqué au montant brut, puis arrondi légal (l'ordre n'est pas fixé par la loi ; écart ≤ 100 wons).
  const brut = injiBrut(soga) * mult * (efile ? C.inji.efile : 1);
  return arrondiInji(brut);
}

/** 송달료 à avancer : 단가 × 회분 × nombre de parties (채권압류 : créancier, débiteur et 제3채무자 = 3). */
export function songdal(proc: Proc, parties: number): number {
  return C.songdal.unit * C.songdal.counts[proc] * Math.max(1, Math.round(parties));
}

export interface CourtCost { inji: number; songdal: number; total: number; rounds: number; unit: number }
export function courtCost(soga: number, proc: Proc, parties = 2, efile = false): CourtCost {
  const i = inji(soga, proc, efile), s = songdal(proc, parties);
  return { inji: i, songdal: s, total: i + s, rounds: C.songdal.counts[proc], unit: C.songdal.unit };
}

/** Plafond des honoraires d'avocat que le perdant rembourse (산입 한도), par tranches cumulées. */
export function lawyerFeeCap(soga: number): number {
  if (soga <= 0) return 0;
  let total = 0, prev = 0;
  for (const t of C.lawyerFee) {
    const top = t.upTo ?? Infinity;
    if (soga > prev) total += (Math.min(soga, top) - prev) * t.rate;
    prev = top;
    if (soga <= top) break;
  }
  return Math.max(total, C.lawyerFeeMin);
}

/** Intérêts simples sur `jours` à un taux annuel (365 jours). */
export function interets(principal: number, tauxAnnuel: number, jours: number): number {
  return Math.max(0, principal) * tauxAnnuel * Math.max(0, jours) / 365;
}

/** 개인파산 + 면책 déposés ensemble par le débiteur : 인지 et 송달료 (10 회분 + n créanciers × 4, puis × 3). */
export function faillite(creanciers: number) {
  const B = C.bankruptcy, n = Math.max(1, Math.round(creanciers));
  const songdalP = (B.songdalBase + n * B.songdalPerCreditorPasan) * C.songdal.unit;
  const songdalM = (B.songdalBase + n * B.songdalPerCreditorMyeonchaek) * C.songdal.unit;
  const inji = B.injiPasan + B.injiMyeonchaek;
  return { inji, songdalP, songdalM, total: inji + songdalP + songdalM };
}

/** 개인회생 : 인지 + 송달료 (10 회분 + n créanciers × 8). */
export function fraisRehab(creanciers: number) {
  const R = C.rehabFiling, n = Math.max(1, Math.round(creanciers));
  const s = (R.songdalBase + n * R.songdalPerCreditor) * C.songdal.unit;
  return { inji: R.inji, songdal: s, total: R.inji + s };
}

/** 내용증명 envoyé au guichet : affranchissement + 등기 + 내용증명 (1re page + pages suivantes) par destinataire. */
export function contenuCertifie(pages: number, destinataires = 1, preuve = false) {
  const Po = C.post, p = Math.max(1, Math.round(pages)), d = Math.max(1, Math.round(destinataires));
  const cert = Po.certFirstPage + (p - 1) * Po.certExtraPage + (d - 1) * Po.certExtraRecipient;
  const envoi = (Po.letter + Po.registered) * d;
  const preuveF = preuve ? (Po.deliveryProof) * d : 0;
  return { cert, envoi, preuve: preuveF, total: cert + envoi + preuveF };
}
