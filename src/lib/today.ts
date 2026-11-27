/** Jour du build à Séoul (AAAA-MM-JJ). Les pages statiques le citent ; les outils passent au jour du lecteur après
 *  hydratation (`aujourdhui()`, RECETTE §17.5).
 *  2026-11-27 : figé au build par `vite.define` (astro.config.mjs). Calculé au chargement du module, il valait dans le
 *  navigateur le jour du lecteur dès le 1er rendu : HTML du build ≠ 1er rendu quand minuit passe à Séoul (React #418). */
declare const __BUILD_TODAY__: string | undefined;
const seoul = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const BUILD_TODAY: string = typeof __BUILD_TODAY__ === 'string' ? __BUILD_TODAY__ : seoul();

let lecteur: string | null = null;
/** « Aujourd'hui » des calculs : le jour du build jusqu'à l'hydratation, puis celui du lecteur (heure de Séoul). */
export const aujourdhui = () => lecteur ?? BUILD_TODAY;
/** Appelé par MiniSim après hydratation ; vrai si le jour a changé depuis le build (il faut recalculer). */
export function passerAuJourDuLecteur(): boolean {
  lecteur = seoul();
  return lecteur !== BUILD_TODAY;
}
