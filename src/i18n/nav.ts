import { route, type Locale } from './routes';
import { PAGES, pageById, GROUPS } from '../lib/guides';
import type { Group } from '../lib/guide-types';
export interface NavLink { href: string; label: string } export interface NavCategory { label: string; sub?: string; links: NavLink[] }
const CORE: Record<Locale, Record<string, string>> = {
  ko: { home: '법원 비용 계산기', method: '계산 방식과 출처', about: '사이트 소개', widget: '계산기 퍼가기', contact: '문의', editorial: '편집 원칙', privacy: '개인정보 처리방침', terms: '법적 고지', cookies: '쿠키' },
  en: { home: 'Court cost calculator', method: 'Method and sources', about: 'About', widget: 'Embed the calculator', contact: 'Contact', editorial: 'Editorial policy', privacy: 'Privacy', terms: 'Legal notice', cookies: 'Cookies' },
};
const GROUP_LABEL: Record<Locale, Record<Group, string>> = {
  ko: { dette: '빚을 갚기 어려워요', proces: '법원 서류·소송·압류', penal: '고소하거나 고소당했어요', route: '교통 벌금·사고', travail: '해고됐거나 월급을 못 받았어요' },
  en: { dette: 'I can’t pay my debts', proces: 'Getting or keeping my money', penal: 'A criminal complaint', route: 'Traffic fines and accidents', travail: 'Fired or not paid' },
};
// Menu par situation (trame 2026-11-25) : une ligne sous chaque rubrique dit ce qu'on y trouve.
const GROUP_SUB: Record<Locale, Record<Group, string>> = {
  ko: { dette: '파산, 채무조정, 신용회복', proces: '서류를 받았을 때, 지급명령, 소송비용, 통장 압류, 전세보증금', penal: '명예훼손, 모욕, 사기, 고소 절차', route: '과태료, 범칙금, 음주운전, 합의금', travail: '부당해고, 임금체불, 해고예고수당' },
  en: { dette: 'Bankruptcy, debt adjustment, credit recovery', proces: 'Payment orders, court fees, seizure, deposits', penal: 'Defamation, insults, fraud, filing a complaint', route: 'Camera fines, police tickets, drink-driving, settlements', travail: 'Unfair dismissal, unpaid wages, notice pay' },
};
export const label = (id: string, lang: Locale) => CORE[lang][id] ?? pageById(id)?.[lang].nav ?? id;
const link = (id: string, lang: Locale): NavLink => ({ href: route(id, lang), label: label(id, lang) });
const inGroup = (g: Group, lang: Locale) => PAGES.filter((p) => p.group === g).sort((a, b) => a.order - b.order).map((p) => link(p.id, lang));
export const navCategories = (lang: Locale): NavCategory[] => GROUPS.map((g) => ({ label: GROUP_LABEL[lang][g], sub: GROUP_SUB[lang][g], links: inGroup(g, lang) })).filter((c) => c.links.length);
export const navDirect = (_lang: Locale): NavLink[] => [];
export const footerColumns = (lang: Locale): NavCategory[] => [...navCategories(lang), { label: lang === 'ko' ? '사이트' : 'Site', links: ['home', 'method', 'about', 'contact', 'editorial', 'widget', 'terms', 'privacy', 'cookies'].map((i) => link(i, lang)) }];
export const popularLinks = (_lang: Locale): NavLink[] => [];
export const groupLabel = (g: Group, lang: Locale) => GROUP_LABEL[lang][g];
