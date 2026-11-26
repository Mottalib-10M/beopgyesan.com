/**
 * Briques d'un calculateur pleine page : cadre (formulaire + carte du résultat), chiffre clé, lignes du détail.
 *
 * Rappel du résultat sur téléphone (testeurs naïfs du 2026-11-14, vorlagenrechner.de, ztlorari.it, btpnetto.it et
 * 36 autres sites, MASTERFACTORY §17.9) : JAMAIS de barre fixée ou collante en bas d'écran. Elle recouvrait un champ
 * ou son libellé et coupait le verdict. À la place, une ligne normale EN TÊTE de l'outil, qui rappelle le chiffre clé
 * et descend à la carte au toucher :
 *  - affichée seulement si la carte du résultat commence sous le premier écran (décidé une fois au chargement : rien
 *    n'apparaît ni ne disparaît pendant le défilement, donc rien ne saute ni n'est recouvert) ;
 *  - masquée sur ordinateur (lg:hidden), où la carte est à côté des champs ;
 *  - rendue côté client seulement : aucun texte en double dans le HTML du build.
 * `scripts/check-code.py` refuse `fixed`/`sticky` + `bottom-0` dans src/.
 *
 * 2026-11-26 (demande de l'éditeur : corriger la factory à la source, audit point 1) :
 *  - `exemple` : Shell pose LUI-MÊME la mention d'exemple, en tête de la carte du résultat, tant que le lecteur n'a
 *    rien changé (`touched` vide) ; le site ne la place plus (avant : posée où il voulait, ou oubliée) ;
 *  - tant que c'est l'exemple, pas de ligne de rappel (elle montrait le chiffre de l'exemple comme le sien) et un
 *    `<Head verdict>` (oui/non, éligible, procédure) affiche « Enter your own details to see the answer. » ;
 *  - une ligne fixe dit que le résultat suit la frappe (pas de bouton Calculer, §17.2) ;
 *  - ligne de rappel : le chiffre passe à la ligne au lieu de chevaucher son libellé.
 *  Contrôle : tests/trame-2026-11-26.test.ts (chaque carte du build porte la mention ou une attente).
 */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { valeurEnMots } from './MiniSim';
import MentionExemple from './MentionExemple';
import { champsExemple, libellesTrame, resultatExemple } from '../../lib/libelles-trame';

type Cle = { label: string; value: string };
/** Le chiffre clé du résultat, remonté par <Head> vers la ligne de rappel de <Shell>. */
const ChiffreCle = createContext<((k: Cle) => void) | null>(null);
/** La carte montre-t-elle l'exemple (rien changé par le lecteur) ; langue de la page. */
const EnExemple = createContext({ enExemple: false, lang: 'en' });

/** Mention d'exemple de Shell : `touched` du calculateur, ce que l'exemple suppose, champs visibles (listes / chiffres). */
export interface ExempleShell { touched: Record<string, boolean>; suppose?: string; champs?: Array<{ options?: unknown; choisir?: string }> }

export function Shell({ form, result, id, after, lang = 'en', exemple }: { form: ReactNode; result: ReactNode; id: string; after?: ReactNode; lang?: string; exemple?: ExempleShell }) {
  const card = useRef<HTMLDivElement>(null);
  const [dessous, setDessous] = useState(false);
  const [cle, setCle] = useState<Cle | null>(null);
  useEffect(() => {
    const el = card.current;
    if (el) setDessous(el.getBoundingClientRect().top > window.innerHeight - 120);
  }, []);
  const enExemple = !!exemple && (!exemple.champs || champsExemple(exemple.champs).length > 0) && resultatExemple(exemple.touched);
  return (
    <div className="not-prose rounded-xl border border-navy-200 bg-white p-4 sm:p-6" data-chrome data-calc={id}>
      {dessous && cle && !enExemple && (
        <button type="button" aria-hidden="true" tabIndex={-1} data-rappel-resultat onClick={() => card.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className="mb-4 flex w-full items-baseline justify-between gap-3 rounded-lg border border-accent-200 bg-accent-50 px-3 py-2 text-left lg:hidden">
          <span className="min-w-0 text-sm font-medium text-navy-700">{cle.label}</span>
          <span className="tabular-nums shrink-0 max-w-[60%] text-right text-lg font-bold text-navy-900 [overflow-wrap:break-word]">{cle.value}</span>
        </button>
      )}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start lg:gap-6">
        <form onSubmit={(e) => e.preventDefault()} className="space-y-5"><p data-en-direct className="text-xs text-navy-600">{libellesTrame(lang).enDirect}</p>{form}</form>
        {/* lg:sticky en HAUT de la colonne de droite (ordinateur) : admis, il ne recouvre rien. */}
        <div ref={card} aria-live="polite" data-resultat className="mt-6 rounded-xl border border-accent-200 bg-accent-50/60 p-4 sm:p-5 lg:sticky lg:top-20 lg:mt-0">
          {exemple && <MentionExemple lang={lang} touched={exemple.touched} suppose={exemple.suppose} champs={exemple.champs} />}
          <EnExemple.Provider value={{ enExemple, lang }}><ChiffreCle.Provider value={setCle}>{result}</ChiffreCle.Provider></EnExemple.Provider>
        </div>
      </div>
      {after}
    </div>
  );
}

/** Chiffre principal de la carte. `rappel` : texte court de la ligne de rappel quand `value` est une phrase.
 *  `verdict` : la valeur est un verdict (oui/non, éligible, la procédure) : tue tant que la carte montre l'exemple. */
export function Head({ label, value, sub, rappel, verdict = false }: { label: string; value: string; sub?: string; rappel?: string; verdict?: boolean }) {
  const report = useContext(ChiffreCle);
  const { enExemple, lang } = useContext(EnExemple);
  useEffect(() => { report?.({ label, value: rappel ?? value }); }, [report, label, value, rappel]);
  const phrase = value.length > 24; // verdict en phrase : plus petit qu'un nombre, pour tenir en trois lignes
  return (
    <>
      <p className="text-sm font-medium text-navy-700">{label}</p>
      {verdict && enExemple
        ? <p data-verdict-attente className="mt-1 text-lg font-semibold text-navy-900">{libellesTrame(lang).verdictAttente}</p>
        : <p className={`tabular-nums mt-1 font-bold text-navy-900 ${phrase ? 'text-2xl leading-snug' : 'text-4xl'}`}>{value}</p>}
      {sub && !(verdict && enExemple) && <p className="mt-1 text-sm text-navy-700">{sub}</p>}
    </>
  );
}

/** Lignes « libellé — valeur » du détail. Une valeur longue passe sous son libellé, alignée à gauche (§17.9). */
export function Rows({ rows }: { rows: Array<[string, string] | [string, string, boolean]> }) {
  return (
    <table className="mt-4 w-full text-sm"><tbody className="divide-y divide-navy-200">
      {rows.map(([l, v, strong]) => (valeurEnMots(v)
        ? <tr key={l} className={strong ? 'font-semibold' : ''}><td colSpan={2} className="py-1.5"><span className="block text-navy-700">{l}</span><span className="block text-navy-900">{v}</span></td></tr>
        : <tr key={l} className={strong ? 'font-semibold' : ''}><td className="py-1.5 pr-3 text-navy-700">{l}</td><td className="tabular-nums py-1.5 text-right text-navy-900">{v}</td></tr>
      ))}
    </tbody></table>
  );
}

export const Note = ({ children }: { children: ReactNode }) => <p className="mt-3 text-sm text-navy-700">{children}</p>;
