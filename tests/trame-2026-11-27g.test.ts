/**
 * 2026-11-27 (D9, défauts de D8 vus au navigateur sur le site pilote gruendungsrechner.de) :
 *  2. un choix `choisir` repris (adresse ou mémoire) est « Votre réponse », jamais annoncé comme exemple ;
 *  3. le « Non » (option « 0 » d'un champ à options, hors `choisir`) se reprend de l'adresse et de la mémoire ; un champ
 *     vide (chiffre 0, option vide d'un `choisir`) reste « rien ».
 */
import { describe, expect, it } from 'vitest';
import { depuisAdresse, ecrireChoix, lireMemoire, originesValeurs, valeurRetenue } from '../src/lib/mini-etat';
import type { MiniInput } from '../src/lib/mini-types';

const NEIN_JA = [{ value: '0', label: 'Nein' }, { value: '1', label: 'Ja' }];
const ART: MiniInput = { id: 'art', label: 'Art', def: 0, choisir: 'Wählen', options: [{ value: '1', label: 'Gewerbe' }, { value: '2', label: 'Freier Beruf' }] };
const MONAT: MiniInput = { id: 'monat', label: 'Monat', def: 3 };
const ONLINE: MiniInput = { id: 'online', label: 'Online?', def: 1, options: NEIN_JA, remember: 'k-online' };
const BETRAG: MiniInput = { id: 'betrag', label: 'Betrag', def: 500, remember: 'k-betrag' };

describe('2. choix `choisir` repris', () => {
  it('apparaît dans « Votre réponse », les autres valeurs restent l’exemple', () => {
    expect(originesValeurs([ART, MONAT], {}, [], { art: true })).toEqual({ siens: [ART], exemples: [MONAT] });
  });
  it('seule valeur à côté de valeurs reprises : tout est repris, pas d’exemple', () => {
    expect(originesValeurs([ART, MONAT], { monat: true }, ['monat'], { art: true })).toEqual({ siens: [ART, MONAT], exemples: [] });
  });
  it('carte sans valeur d’exemple : aucune ligne (rien n’y est un exemple), comme avant', () => {
    expect(originesValeurs([ART], {}, [], { art: true })).toEqual({ siens: [], exemples: [] });
  });
  it('`choisir` non repris : jamais cité comme exemple', () => {
    expect(originesValeurs([ART, MONAT], {}, [], {})).toEqual({ siens: [], exemples: [MONAT] });
  });
});

describe('3. le « Non » (0) se reprend', () => {
  it('valeurRetenue : 0 d’une option réelle oui ; 0 d’un chiffre ou d’un `choisir` non (champ vide)', () => {
    expect(valeurRetenue(ONLINE, '0')).toBe(0);
    expect(valeurRetenue(ONLINE, '1')).toBe(1);
    expect(valeurRetenue(ONLINE, '')).toBeUndefined();
    expect(valeurRetenue(ONLINE, null)).toBeUndefined();
    expect(valeurRetenue(BETRAG, '0')).toBeUndefined();
    expect(valeurRetenue({ ...ONLINE, choisir: 'Wählen' }, '0')).toBeUndefined();
  });
  it('adresse : ?online=0 est repris, ?betrag=0 non', () => {
    expect(depuisAdresse([ONLINE, BETRAG], '?online=0&betrag=0')).toEqual({ online: 0 });
  });
  it('mémoire : « Nein » retenu et relu ; effacer (null) l’oublie ; un chiffre 0 n’est pas relu', () => {
    const stock = new Map<string, string>();
    globalThis.localStorage = { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, x: string) => { stock.set(k, x); }, removeItem: (k: string) => { stock.delete(k); } } as unknown as Storage;
    ecrireChoix(ONLINE, 0, true);
    expect(lireMemoire([ONLINE])).toEqual({ retenu: { online: 0 }, rapide: { online: true } });
    ecrireChoix(ONLINE, null);
    expect(lireMemoire([ONLINE]).retenu).toEqual({});
    ecrireChoix(BETRAG, 0);
    expect(lireMemoire([BETRAG]).retenu).toEqual({});
  });
});
