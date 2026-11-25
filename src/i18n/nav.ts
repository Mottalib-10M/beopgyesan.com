import { route, type Locale } from './routes';
import { PAGES, pageById, GROUPS } from '../lib/guides';
import type { Group } from '../lib/guide-types';
export interface NavLink { href: string; label: string } export interface NavCategory { label: string; links: NavLink[] }
const CORE: Record<Locale, Record<string, string>> = {
  ko: { home: '법원 비용 계산기', method: '계산 방식과 출처', about: '사이트 소개', widget: '계산기 퍼가기', contact: '문의', editorial: '편집 원칙', privacy: '개인정보 처리방침', terms: '법적 고지', cookies: '쿠키' },
  en: { home: 'Court cost calculator', method: 'Method and sources', about: 'About', widget: 'Embed the calculator', contact: 'Contact', editorial: 'Editorial policy', privacy: 'Privacy', terms: 'Legal notice', cookies: 'Cookies' },
};
const GROUP_LABEL: Record<Locale, Record<Group, string>> = {
  ko: { dette: '빚·채무조정', proces: '소송·압류·전세', penal: '형사·고소', route: '교통·벌금', travail: '해고·임금' },
  en: { dette: 'Debt relief', proces: 'Courts, seizure, deposits', penal: 'Criminal complaints', route: 'Traffic fines', travail: 'Dismissal and wages' },
};
export const label = (id: string, lang: Locale) => CORE[lang][id] ?? pageById(id)?.[lang].nav ?? id;
const link = (id: string, lang: Locale): NavLink => ({ href: route(id, lang), label: label(id, lang) });
const inGroup = (g: Group, lang: Locale) => PAGES.filter((p) => p.group === g).sort((a, b) => a.order - b.order).map((p) => link(p.id, lang));
export const navCategories = (lang: Locale): NavCategory[] => GROUPS.map((g) => ({ label: GROUP_LABEL[lang][g], links: inGroup(g, lang) })).filter((c) => c.links.length);
export const navDirect = (_lang: Locale): NavLink[] => [];
export const footerColumns = (lang: Locale): NavCategory[] => [...navCategories(lang), { label: lang === 'ko' ? '사이트' : 'Site', links: ['home', 'method', 'about', 'contact', 'editorial', 'widget', 'terms', 'privacy', 'cookies'].map((i) => link(i, lang)) }];
export const popularLinks = (_lang: Locale): NavLink[] => [];
export const groupLabel = (g: Group, lang: Locale) => GROUP_LABEL[lang][g];
