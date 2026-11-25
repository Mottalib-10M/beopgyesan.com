import type { Locale } from './routes';
const ko = {
  updatedOn: '업데이트', editorialPolicy: '편집 원칙', contactLabel: '문의', reviewedBy: '검토',
  skipToContent: '본문으로 건너뛰기', mainNav: '주 메뉴', breadcrumbLabel: '현재 위치', breadcrumbHome: '처음', menuOpen: '메뉴 열기',
  faqTitle: '자주 묻는 질문', relatedCalculators: '함께 보면 좋은 계산기', sourcesTitle: '출처', writtenBy: '작성',
  asOf: '기준 연도', lastUpdated: '법령 확인일', footerValidated: '출처: 국가법령정보센터(law.go.kr)의 법령 원문, 대법원·법원·신용회복위원회·경찰청·고용노동부 공개 자료. 페이지마다 링크와 날짜를 밝힙니다', footerBrowser: '회원가입 없음 · 이름·전화번호를 묻지 않음 · 계산은 브라우저 안에서만 · 무료',
  footerDisclaimer: '라디프 파트너스(Radif Partners)가 운영하는 독립 사이트입니다. 법원·정부기관이 아니며 변호사·법무사 사무소도 아닙니다. 사건을 소개하지 않고 연락처를 넘기지 않으며 수수료를 받지 않습니다. 계산 결과는 법령에 따른 참고용 추정이며 법률 자문이 아닙니다. 실제 금액과 기한은 법원·기관의 안내와 결정이 기준입니다.', footerPopular: '', notFound: '이 페이지는 없습니다.',
  readMore: '더 읽기',
};
const en: typeof ko = {
  updatedOn: 'Updated on', editorialPolicy: 'Editorial policy', contactLabel: 'Contact', reviewedBy: 'Checked by',
  skipToContent: 'Skip to content', mainNav: 'Main navigation', breadcrumbLabel: 'Breadcrumb', breadcrumbHome: 'Home', menuOpen: 'Open menu',
  faqTitle: 'Frequently asked questions', relatedCalculators: 'Related calculators', sourcesTitle: 'Sources', writtenBy: 'Written by',
  asOf: 'Rules for', lastUpdated: 'statutes checked on', footerValidated: 'Sources: statutes on Korea’s National Law Information Center (law.go.kr) and figures published by the courts, the Credit Counseling and Recovery Service, the National Police Agency and the Ministry of Employment and Labor, linked and dated on every page', footerBrowser: 'No account · no name or phone number asked · the calculation stays in your browser · free',
  footerDisclaimer: 'Independent site published by Radif Partners. Not a court or government body and not a law firm: we refer no cases, pass on no contact details and take no commission. Results are estimates under the statutes, not legal advice; the amounts and deadlines that count are those set by the court or agency handling your case.', footerPopular: '', notFound: 'This page does not exist.',
  readMore: 'Read more',
};
export function t(lang: Locale) { return lang === 'en' ? en : ko; }
