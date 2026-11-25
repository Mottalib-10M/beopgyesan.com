import { describe, it, expect } from 'vitest';
import * as M from './index';
import { P } from './params';

describe('인지대 (민사소송 등 인지법 제2·3·7·16조)', () => {
  it('tranches du 제2조', () => {
    expect(M.inji(5_000_000, 'soaek')).toBe(25_000);            // 500만 × 50/10,000
    expect(M.inji(10_000_000, 'dandok')).toBe(50_000);          // 1천만 × 45/10,000 + 5,000
    expect(M.inji(100_000_000, 'dandok')).toBe(455_000);        // 1억 × 40/10,000 + 55,000
    expect(M.inji(1_000_000_000, 'hapui')).toBe(4_055_000);     // 10억 × 35/10,000 + 555,000
  });
  it('minimum 1 000 wons et centaines tronquées (제2조 ②)', () => {
    expect(M.inji(100_000, 'soaek')).toBe(1_000);
    expect(M.inji(1_234_567, 'soaek')).toBe(6_100);             // 6,172.8 → 6,100
  });
  it('항소 ×1,5, 상고 ×2, 지급명령 ×1/10, 전자소송 ×9/10', () => {
    expect(M.inji(10_000_000, 'hangso')).toBe(75_000);
    expect(M.inji(10_000_000, 'sango')).toBe(100_000);
    expect(M.inji(28_000_000, 'jigeup')).toBe(13_100);          // (28,000,000 × 0.0045 + 5,000) ÷ 10 = 13,100
    expect(M.inji(10_000_000, 'dandok', true)).toBe(45_000);
    expect(M.inji(1_000_000, 'jigeup')).toBe(1_000);            // 500 → minimum 1,000
  });
  it('montants fixes : 가압류, 채권압류·추심, 임차권등기명령', () => {
    expect(M.inji(50_000_000, 'gaapryu')).toBe(P.court.inji.fixed.gaapryu);
    expect(M.inji(0, 'imchagwon')).toBe(2_000);
  });
});

describe('송달료', () => {
  it('지급명령 : (채권자 + 채무자) × 6 회분 × 5,640원', () => {
    expect(M.songdal('jigeup', 2)).toBe(2 * 6 * P.court.songdal.unit);
    expect(P.court.songdal.unit).toBe(5_640);
  });
  it('채권압류 : 3 parties × 2 회분', () => { expect(M.songdal('apryu', 3)).toBe(3 * 2 * 5_640); });
});

describe('소액 / 단독 / 합의', () => {
  it('bornes', () => {
    expect(M.instance(30_000_000)).toBe('soaek');
    expect(M.instance(30_000_001)).toBe('dandok');
    expect(M.instance(500_000_000)).toBe('dandok');
    expect(M.instance(500_000_001)).toBe('hapui');
  });
});

describe('변호사보수 산입 한도 (별표)', () => {
  it.each([[1_000_000, 300_000], [3_000_000, 300_000], [20_000_000, 2_000_000], [50_000_000, 4_400_000], [100_000_000, 7_400_000], [150_000_000, 9_400_000], [200_000_000, 10_400_000], [500_000_000, 13_400_000], [600_000_000, 13_900_000]])('소가 %i → %i', (s, c) => {
    expect(Math.round(M.lawyerFeeCap(s))).toBe(c);
  });
});

describe('내용증명', () => {
  it('1 page, 1 destinataire = 4 200 wons (exemple de 우정사업본부)', () => { expect(M.contenuCertifie(1).total).toBe(4_200); });
  it('3 pages', () => { expect(M.contenuCertifie(3).total).toBe(4_200 + 2 * 650); });
});

describe('dates du 민법', () => {
  it('3 mois après le 10 janvier = 10 avril ; 1 mois après le 31 janvier = 28 février', () => {
    expect(M.ajouterMois('2026-01-10', 3)).toBe('2026-04-10');
    expect(M.ajouterMois('2026-01-31', 1)).toBe('2026-02-28');
  });
});

describe('peines et prescription', () => {
  it('사기 (2025-12-23) : 20 ans → prescription 10 ans', () => { expect(M.prescriptionDe('fraud')).toBe(10); });
  it('명예훼손 허위 5 ans → 7 ans ; 사실 2 ans → 5 ans ; 모욕 → 5 ans', () => {
    expect(M.prescriptionDe('defamFalse')).toBe(7);
    expect(M.prescriptionDe('defamFact')).toBe(5);
    expect(M.prescriptionDe('insult')).toBe(5);
  });
  it('특경법 50억 이상 (무기) → 15 ans', () => { expect(M.prescriptionDe('fraud50')).toBe(15); });
  it('모욕 = 친고죄 : plainte dans les 6 mois', () => {
    const e = M.echeances('insult', '2026-03-01', '2026-03-05');
    expect(e.finPlainte).toBe('2026-09-05');
    expect(e.finPrescription).toBe('2031-02-28');
  });
});

describe('circulation', () => {
  it('vitesse : tranches', () => {
    expect(M.trancheVitesse(15)).toBe('speed20');
    expect(M.trancheVitesse(21)).toBe('speed40');
    expect(M.trancheVitesse(85)).toBe('speed100');
  });
  it('과태료 −20 % seulement pour les postes du 별표39', () => {
    expect(M.gwataeTotal(40_000, 0, true, true).total).toBe(32_000);
    expect(M.gwataeTotal(70_000, 0, true, false).total).toBe(70_000);
  });
  it('가산금 plafonné à 75 %', () => { expect(M.gwataeTotal(100_000, 200, false).total).toBe(175_000); });
  it('음주운전 0,05 % : 정지 ; 0,08 % : 취소 ; récidive : 취소', () => {
    expect(M.alcool(0.05, false).permis).toBe('suspension');
    expect(M.alcool(0.08, false).permis).toBe('revocation');
    expect(M.alcool(0.05, true).permis).toBe('revocation');
    expect(M.alcool(0.25, false).fineMax).toBe(20_000_000);
    expect(M.alcool(0.02, false).sousSeuil).toBe(true);
  });
});

describe('travail', () => {
  it('40 h → 209 h ; 20 h → 104 h', () => { expect(M.heuresMois(40)).toBe(209); expect(M.heuresMois(20)).toBe(104); });
  it('해고예고수당 : 2 500 000 wons, 40 h → 2 500 000 ÷ 209 × 8 × 30', () => {
    const r = M.preavis(2_500_000, 40, 12);
    expect(Math.round(r.montant)).toBe(Math.round(2_500_000 / 209 * 8 * 30));
    expect(M.preavis(2_500_000, 40, 2).du).toBe(false);
  });
  it('지연이자 : 20 % à partir du 15e jour', () => {
    expect(M.interetsRetard(10_000_000, 14).interets).toBe(0);
    expect(Math.round(M.interetsRetard(10_000_000, 14 + 365).interets)).toBe(2_000_000);
  });
});

describe('accident (표준약관)', () => {
  it('12급, 0 jour, 0 % → 15만 원', () => { expect(M.indemnite(12, 0, 0, 0).net).toBe(150_000); });
});

describe('압류 (민사집행법 제246조, 시행령)', () => {
  it('salaire 200만 → tout protégé ; 400만 → 250만 protégés ; 800만 → 350만', () => {
    expect(M.salaire(2_000_000).saisissable).toBe(0);
    expect(M.salaire(4_000_000).protege).toBe(2_500_000);
    expect(M.salaire(8_000_000).protege).toBe(3_500_000);
  });
  it('avant le 2026-02-01 : 185만', () => { expect(M.salaire(3_000_000, '2026-01-15').protege).toBe(1_850_000); });
});

describe('ajouts', () => {
  it('사기 : 4억 → 347조 ; 5억 → 특경법 2호 ; 50억 → 1호', () => {
    expect(M.fraudeQualif(400_000_000)).toBe('fraud');
    expect(M.fraudeQualif(500_000_000)).toBe('fraud5');
    expect(M.fraudeQualif(5_000_000_000)).toBe('fraud50');
  });
  it('집행유예 2년, définitif le 2026-03-10 → fin 2028-03-09, fonction publique 2030-03-09', () => {
    const s = M.sursis(1.5, '2026-03-10', 2);
    expect(s.possible).toBe(true); expect(s.fin).toBe('2028-03-09'); expect(s.finFonctionPublique).toBe('2030-03-09');
    expect(M.sursis(4, '2026-03-10', 2).possible).toBe(false);
  });
  it('간이대지급금 : retraité 900만 + 500만 → 1 000만 ; en poste 900만 → 700만', () => {
    expect(M.daejigeupSimple(false, 9_000_000, 5_000_000).total).toBe(10_000_000);
    expect(M.daejigeupSimple(true, 9_000_000, 0).total).toBe(7_000_000);
  });
});

describe('logement et dettes', () => {
  it('최우선변제 : Séoul, dépôt 1억 5천, 근저당 2024 → 5 500만 ; 근저당 2022 → barème 2021 : 5 000만', () => {
    expect(M.priorite('seoul', 150_000_000, '2024-01-01').montant).toBe(55_000_000);
    expect(M.priorite('seoul', 150_000_000, '2022-01-01').montant).toBe(50_000_000);
    expect(M.priorite('seoul', 170_000_000, '2024-01-01').eligible).toBe(false);
    expect(M.priorite('seoul', 150_000_000, '2024-01-01', 80_000_000).montant).toBe(40_000_000);
  });
  it('개인회생 생계비 1인 2026 = 1 538 543', () => { expect(Math.round(M.vieRehab(1))).toBe(1_538_543); });
  it('programmes 신복위', () => { expect(M.programme(0)).toBe('fast'); expect(M.programme(60)).toBe('pre'); expect(M.programme(120)).toBe('workout'); });
});
describe('범칙금 étapes', () => { it('+20 % puis +50 %', () => { expect(M.beomchikTotal(60_000, 2).total).toBe(72_000); expect(M.beomchikTotal(60_000, 3).total).toBe(90_000); }); });
describe('arrondi flottant du 인지', () => { it('5 000만 → 230 000', () => { expect(M.inji(50_000_000, 'dandok')).toBe(230_000); expect(M.inji(30_000_000, 'soaek')).toBe(140_000); }); });
