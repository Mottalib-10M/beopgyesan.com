import { makeRouter, type RouteDef } from './routes-core';
import { PAGES } from '../lib/guides';
export const LOCALES = ['ko', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ko';
const R = (id: string, ko: string, en: string, noindex = false): RouteDef<Locale> => ({ id, paths: { ko: `/ko/${ko}/`, en: `/en/${en}/` }, ...(noindex ? { noindex } : {}) });
/** Pages de service. Les pages outils viennent de `src/content/outils/` (lib/guides.ts). */
const CORE: RouteDef<Locale>[] = [
  { id: 'home', paths: { ko: '/ko/', en: '/en/' } },
  R('method', 'method', 'method'),
  R('about', 'about', 'about', true),
  R('widget', 'widget', 'widget', true),
  R('contact', 'contact', 'contact', true),
  R('editorial', 'editorial-policy', 'editorial-policy', true),
  R('privacy', 'privacy', 'privacy', true),
  R('terms', 'legal-notice', 'legal-notice', true),
  R('cookies', 'cookies', 'cookies', true),
];
export const ROUTES: RouteDef<Locale>[] = [
  CORE[0],
  ...PAGES.map((p) => R(p.id, p.ko.slug, p.en.slug)),
  ...CORE.slice(1),
];
export const { NOINDEX_PATHS, route, altPaths } = makeRouter(LOCALES, ROUTES);
