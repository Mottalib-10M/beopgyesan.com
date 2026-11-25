/**
 * Accès au site construit (dist/) pour les tests (MASTERFACTORY §17.9, btpnetto.it du 2026-11-14) : sans dist/, ces
 * fonctions rendent du vide et `itDist` saute le cas, au lieu de faire tomber la suite quand les tests passent avant
 * le build (CI, `npx vitest run` seul). `describe.skipIf` ne suffit pas : le corps du describe s'exécute quand même.
 * Tout test qui lit dist/ passe par ici (`scripts/check-code.py`).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { it } from 'vitest';

export const DIST = 'dist';
export const DIST_PRET = existsSync(join(DIST, 'index.html'));
/** Cas qui lit dist/ : sauté (et signalé comme tel) tant que le build n'existe pas. */
export const itDist = it.skipIf(!DIST_PRET);
/** Pages HTML sous `dossier` (par défaut tout dist/) ; [] sans build. */
export function pagesDist(dossier = DIST): string[] {
  if (!DIST_PRET || !existsSync(dossier)) return [];
  return readdirSync(dossier).flatMap((f) => { const p = join(dossier, f); return statSync(p).isDirectory() ? pagesDist(p) : p.endsWith('.html') ? [p] : []; });
}
/** Contenu d'un fichier de dist/ ('' sans build). */
export const lireDist = (chemin: string) => (DIST_PRET && existsSync(chemin) ? readFileSync(chemin, 'utf8') : '');
