/**
 * Défauts de trame récurrents relevés par les testeurs naïfs du 2026-11-14 sur 32 sites (MASTERFACTORY §17.9).
 * Chaque test verrouille une correction du modèle :
 *  1. rappel du résultat sur téléphone : ligne en tête de l'outil, jamais de barre fixée en bas (kit.tsx) ;
 *  2. Quiz : consigne au-dessus de la question 1, « Skip for now » avant réponse, fin toujours visible, pas de
 *     « Time left » avant le départ, « nouvelles questions » en lien sous les boutons, score en attente ;
 *  3. un écart signé garde son signe (formatEcart) ;
 *  9. aucun test ne lit dist/ sans tests/_dist.ts (check-code.py) ;
 * 10. texte long jamais serré à droite dans un tableau ; repli des réglages qui dit « modifiable, valeurs d'exemple ».
 */
import { execFileSync } from 'node:child_process';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Shell, Head, Rows } from '../src/components/calc/kit';
import Quiz from '../src/components/calc/Quiz';
import { formatEcart, formatMoney } from '../src/lib/format';
import { LIBELLES_TRAME } from '../src/lib/libelles-trame';
import { tableHtml } from '../src/lib/tableaux';
import { pagesDist, lireDist } from './_dist';

describe('1. rappel du résultat sans barre en bas d’écran', () => {
  it('Shell ne pose ni fixed ni bottom-0, et ne double pas le chiffre clé dans le HTML du build', () => {
    const h = renderToStaticMarkup(createElement(Shell, { id: 'x', form: null, result: createElement(Head, { label: 'Net', value: '1 234 €' }) }));
    expect(h).not.toMatch(/\bfixed\b|bottom-0/);
    expect(h).not.toContain('data-rappel-resultat');
    expect(h.match(/1 234 €/g)).toHaveLength(1);
  });
});

describe('2. Quiz : premier passage lisible', () => {
  const qs = [{ q: 'Q1 ?', options: ['a', 'b'], answer: 0 }, { q: 'Q2 ?', options: ['c', 'd'], answer: 1 }];
  const chrono = renderToStaticMarkup(createElement(Quiz, { questions: qs, lang: 'en', minutes: 79, onNouvelles: () => {} }));
  it('consigne au-dessus de la question 1', () => {
    expect(chrono.indexOf('data-consigne')).toBeGreaterThan(-1);
    expect(chrono.indexOf('data-consigne')).toBeLessThan(chrono.indexOf('<legend'));
  });
  it('« Skip for now » avant réponse, jamais « Next question »', () => {
    expect(chrono).toContain('Skip for now');
    expect(chrono).not.toContain('Next question');
  });
  it('« End test and see my score » visible dès le départ, avant le lien de nouvelles questions', () => {
    expect(chrono).toContain('End test and see my score');
    expect(chrono.indexOf('data-terminer')).toBeLessThan(chrono.indexOf('data-nouvelles'));
  });
  it('pas de compte à rebours avant la première réponse, score en attente', () => {
    expect(chrono).not.toContain('Time left');
    expect(chrono).toContain('79 min to answer');
    expect(chrono).toContain('Your score shows here once you answer');
    expect(chrono).not.toMatch(/>0<span[^>]*> \/ /);
  });
  it('français par défaut sur une page fr', () => {
    const fr = renderToStaticMarkup(createElement(Quiz, { questions: qs, lang: 'fr' }));
    expect(fr).toContain('Passer pour l’instant');
    expect(fr).not.toContain('Terminer et voir mon score'); // entraînement : pas d'examen à terminer
  });
});

describe('3. un écart garde son signe', () => {
  it('formatEcart : + pour une hausse, signe moins pour une baisse, rien pour zéro', () => {
    // 2026-11-26 : le signe est là, à la place que lui donne la locale (« +$120 » en anglais, « € +120 » en
    // néerlandais) ; une seule règle, celle de la locale (plus de « signe en tête » contre « € +120 »).
    expect(formatEcart(120)).toMatch(/\+/);
    expect(formatEcart(-35)).toMatch(/[-−]/);
    expect(formatEcart(0)).not.toMatch(/[+\-−]/);
    expect(formatEcart(-1.5, 1, false)).toMatch(/[-−]\s?1/);
  });
  it('formatMoney garde aussi le signe d’un montant négatif', () => {
    expect(formatMoney(-35)).toMatch(/[-−]/);
  });
});

describe('9. lecture de dist/ protégée', () => {
  it('sans build, pagesDist et lireDist rendent du vide au lieu de lever une erreur', () => {
    expect(() => pagesDist('dist/inexistant')).not.toThrow();
    expect(lireDist('dist/inexistant/index.html')).toBe('');
  });
  it('check-code.py : 0 défaut sur ce site, et ses cas témoins passent', () => {
    expect(() => execFileSync('python3', ['scripts/check-code.py', '.'], { stdio: 'pipe' })).not.toThrow();
    expect(() => execFileSync('python3', ['scripts/check-code.py', '--test'], { stdio: 'pipe' })).not.toThrow();
  });
});

describe('10. tableaux et repli des réglages', () => {
  it('cellule de texte long marquée data-long (alignée à gauche), chiffre court non', () => {
    const h = tableHtml(['Cas', 'Ce qui s’applique'], [['A', 'Le délai court à partir de la notification écrite'], ['B', '12 €']], { align: ['l', 'r'] });
    expect(h).toMatch(/data-long[^>]*>Le délai/);
    expect(h).not.toMatch(/data-long[^>]*>12 €/);
  });
  it('Rows : une valeur longue passe sous son libellé, sans text-right', () => {
    const h = renderToStaticMarkup(createElement(Rows, { rows: [['Règle', 'Le délai court à partir de la notification écrite']] }));
    expect(h).not.toContain('text-right');
  });
  it('repli des réglages : jamais « already filled in » seul, il dit que ce sont des exemples à changer', () => {
    expect(LIBELLES_TRAME.en.plusDeReglages).toMatch(/^Change .*example values/);
    expect(LIBELLES_TRAME.fr.plusDeReglages).toMatch(/^Modifier .*exemple/);
    for (const l of Object.values(LIBELLES_TRAME)) expect(l.plusDeReglages).not.toMatch(/\(optional, already filled in\)|déjà remplis\)/);
  });
});
