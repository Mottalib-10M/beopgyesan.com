/** Jour du build à Séoul (AAAA-MM-JJ). Les pages statiques le citent ; les composants le corrigent après hydratation (RECETTE §17.5). */
export const BUILD_TODAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
