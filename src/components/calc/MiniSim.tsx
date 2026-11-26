/**
 * Mini-simulateur de page (RECETTE §9.3) : un ou deux champs, le chiffre du sujet de la page mis en
 * avant, deux à quatre lignes de détail et un lien vers le calculateur complet. Le calcul vient du
 * moteur du site, décrit dans `lib/mini-specs.ts` (une entrée par sujet). Premier rendu = valeurs
 * par défaut du build (§17.5) ; `data-chrome` : le texte du widget ne compte ni dans les mots ni
 * dans la comparaison entre pages.
 *
 * Testeurs naïfs du 2026-11-08 (RECETTE §15.8) :
 * - le composant retient les champs modifiés par le lecteur (`touched`, passé à `spec.run`) ; tant
 *   qu'il n'en a modifié aucun, le résultat porte « Exemple, pas encore votre résultat » (MentionExemple) ;
 *   `saisiParLeLecteur` : valeurs venues d'un lien partagé, donc déjà les siennes, sans mention ;
 * - `title` : deux calculateurs empilés sur une page reçoivent chacun leur titre (« Étape 1 : … ») ;
 *   `idPrefix` garde des id uniques quand le même `kind` paraît deux fois ; `defaults` : valeurs de la page ;
 * - champs `avance` : rangés dans un repli « Plus de détails sur votre cas », dont le titre montre la valeur
 *   actuelle de chacun : le lecteur voit ce qui pèse sur son résultat sans ouvrir.
 *
 * 2026-11-09 (testeurs naïfs de 11 sites, RECETTE §15.8 ; toutes les nouveautés sont facultatives) :
 * - mention d'exemple : dit ce que l'exemple suppose (`exemple` de la spec, ou prop `exemple` de la page) ;
 *   aucune mention quand il n'y a aucun champ à changer ;
 * - repli : « Ce que nous avons supposé », une ligne « libellé : valeur » par champ, valeur en gras ;
 * - `out.alert` : ligne d'alerte sous le gros chiffre ; `out.go` : lien qui dépend de la réponse (remplace le cta) ;
 * - `locked` : champs fixés par la page (« … in Texas ») : ni redemandés ni modifiables, nommés sous les champs
 *   (« Set by this page: State: Texas ») ; leur valeur vient de `defaults`, sinon de `def` ;
 * - `showIf` d'un champ : caché quand il ne change rien ; une valeur en mots longue passe sous son libellé.
 *
 * 2026-11-25 (demande de l'éditeur : corrige la trame ; état partagé avec MiniSimAutonome dans lib/mini-etat.ts) :
 * - choix vide par défaut (`choisir` d'un champ : « Choose your state ») : invite à la place du résultat, `rapides`
 *   en boutons ; mémoire entre pages (`remember`), dite et effaçable (« Forget it ») ;
 * - `locked` : la page DONNE la valeur (« Showing Texas on this page. ») mais le lecteur peut en changer (« Change »)
 *   ou revenir à son choix retenu (« Back to Florida ») ; plus de « Set by this page » ;
 * - mention d'exemple selon les champs (listes / chiffres / les deux), en ligne grise ;
 * - `out.details` et `out.sources` : repliés sous le résultat (« Details », « Sources »), fermés, présents dans le HTML ;
 * - nombres au format de la langue de la PAGE (`lang`), pas d'une langue unique du site.
 *
 * 2026-11-26 (demande de l'éditeur : corriger la factory à la source, audit) :
 * - `out.verdict` : tant que les valeurs sont celles de l'exemple, le gros chiffre (un verdict : oui/non, éligible, la
 *   procédure) laisse place à « Enter your own details to see the answer. » (§17.1) ;
 * - choix décisif (`choisir`) de 5 options au plus : des boutons, aucun réglé d'avance (pas une liste) ;
 * - bouton rapide retenu sans créer de « Show your choice » sur la page d'un autre État (lib/mini-etat.ts) ;
 * - repli des réglages : un titre qui a l'air d'un bouton (bordure, chevron, verbe « Change »).
 */
import { localeDe } from '../../lib/format';
import NumberField from '../ui/NumberField';
import SelectField from '../ui/SelectField';
import { getSpec } from '../../lib/mini-specs';
import MentionExemple from './MentionExemple';
import { avecValeur, champsExemple, deuxPoints, exempleSuppose, libellesTrame, resultatExemple } from '../../lib/libelles-trame';
import { formatNumber } from '../../lib/format';
import { enBoutons, optionsDe, useMiniEtat } from '../../lib/mini-etat';
import type { MiniInput } from '../../lib/mini-types';

interface Props { kind: string; lang?: string; href?: string; title?: string; idPrefix?: string; defaults?: Record<string, number>; saisiParLeLecteur?: boolean;
  /** Champs donnés par la page (État ou pays de la page) : l'outil part de `defaults[id]` (sinon `def`) ; le lecteur peut en changer. */
  locked?: string[];
  /** Ce que suppose l'exemple sur cette page ; remplace `spec.exemple`. */
  exemple?: string }

/** Une valeur en mots longue (« Not eligible: 150 hours needed ») passe sous son libellé au lieu d'être coincée à droite. */
export const valeurEnMots = (x: string) => x.length > 12 && /\p{L}{3}/u.test(x);

export default function MiniSim({ kind, lang = 'en', href, title, idPrefix = 'm', defaults = {}, saisiParLeLecteur = false, locked = [], exemple }: Props) {
  const spec = getSpec(kind, lang);
  const { v, touched, set, setRapide, out, visibles, fixes, avances, attente, retour, debloquer, oublier, memoire } = useMiniEtat(spec, { defaults, locked, saisiParLeLecteur });
  const fid = (id: string) => `${idPrefix}-${kind}-${id}`;
  const lib = libellesTrame(lang);
  const dp = deuxPoints(lang);
  const champ = (i: MiniInput) => (enBoutons(i)
    ? <fieldset key={i.id} data-boutons className="min-w-0"><legend className="mb-1 block text-sm font-medium text-navy-700">{i.label}</legend>
        <div className="flex flex-wrap gap-2">{i.options!.map((o) => { const oui = String(v[i.id]) === o.value; return (
          <button key={o.value} type="button" aria-pressed={oui} onClick={() => set(i.id)(Number(o.value))}
            className={`rounded-lg border px-3 py-2 text-sm font-medium ${oui ? 'border-accent-600 bg-accent-600 text-white' : 'border-navy-300 bg-white text-navy-800 hover:border-accent-500'}`}>{o.label}</button>); })}</div></fieldset>
    : i.options
    ? <SelectField key={i.id} id={fid(i.id)} label={i.label} value={String(v[i.id])} onChange={(x) => set(i.id)(Number(x))} options={optionsDe(i)!} help={i.help} />
    : <NumberField key={i.id} id={fid(i.id)} label={i.label} value={v[i.id]} onChange={set(i.id)} unit={i.unit} max={i.max} decimals={i.decimals} help={i.help} lang={lang} />);
  const lien: [string, string] | undefined = out?.go ?? (href && spec.cta ? [`${spec.cta} →`, href] : undefined);
  const enExemple = champsExemple(visibles).length > 0 && resultatExemple(touched);
  const bouton = 'font-medium text-accent-700 underline underline-offset-2 hover:text-accent-800';
  return (
    <div data-chrome data-mini={kind} className="not-prose rechner-mini my-4 rounded-xl bg-white p-3 sm:p-4">
      <p className="text-base font-semibold text-navy-900">{title ?? spec.title}</p>
      <div className="mt-3 grid gap-5 sm:grid-cols-2 [&>*]:min-w-0">
        <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
          {fixes.map((i) => (
            <p key={i.id} data-fixe className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg bg-accent-50 px-3 py-2 text-sm text-navy-700">
              <span>{avecValeur(lib.surCettePage, valeurAffichee(i, v[i.id], lang))}</span>
              {<button type="button" data-changer className={bouton} onClick={() => debloquer(i.id)}>{lib.changer}</button>}
              {retour(i.id) !== undefined && <button type="button" data-retour className={bouton} onClick={() => { set(i.id)(retour(i.id)!); debloquer(i.id); }}>{avecValeur(lib.retourA, valeurAffichee(i, retour(i.id)!, lang))}</button>}
            </p>
          ))}
          {visibles.filter((i) => !i.avance).map(champ)}
          {avances.length > 0 && (
            <details data-repli className="group rounded-lg border border-navy-200 px-3 py-2">
              <summary className="flex cursor-pointer list-none flex-col text-sm [&::-webkit-details-marker]:hidden">
                <span data-bouton-repli className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-md border border-accent-300 bg-white px-3 py-1.5 font-medium text-accent-700 hover:border-accent-500">{lib.plusDeReglages}<Chevron /></span>
                <span data-actuellement className="mt-1 block text-xs font-normal text-navy-600">
                  <span className="block">{lib.actuellement}{dp}</span>
                  {avances.map((i) => <span key={i.id} data-suppose className="block pl-2">{i.label}{dp} <span className="font-semibold text-navy-900">{valeurAffichee(i, v[i.id], lang)}</span></span>)}
                </span></summary>
              <div className="mt-3 space-y-3">{avances.map(champ)}</div>
            </details>
          )}
          {memoire && <p data-memoire className="text-xs text-navy-600">{lib.memoire} <button type="button" className={bouton} onClick={oublier}>{lib.oublier}</button></p>}
        </form>
        <div aria-live="polite" data-resultat className="rounded-lg bg-accent-50 p-4">
          {attente || !out ? (
            <div data-attente className="rounded-lg border border-dashed border-navy-300 bg-white px-4 py-5 text-center text-sm text-navy-600">
              <p className="font-semibold text-navy-900">{attente?.choisir}</p>
              <p className="mt-1">{lib.invite}</p>
              {attente?.rapides?.length && !enBoutons(attente) ? <p className="mt-3 flex flex-wrap justify-center gap-2">{attente.rapides.map((r) => (
                <button key={r} type="button" data-rapide className="rounded-full border border-navy-300 bg-white px-3 py-1 text-xs font-medium text-accent-700 hover:border-accent-500" onClick={() => setRapide(attente.id)(Number(r))}>{attente.options?.find((o) => o.value === r)?.label ?? r}</button>))}</p> : null}
            </div>
          ) : (<>
            {!out.vide && <MentionExemple lang={lang} touched={touched} champs={visibles} suppose={exemple ?? exempleSuppose(spec.exemple, v)} />}
            <p className="text-sm font-medium text-navy-600">{out.head[0]}</p>
            {out.verdict && enExemple
              ? <p data-verdict-attente className="mt-1 text-base font-semibold text-navy-900">{lib.verdictAttente}</p>
              : <p className="tabular-nums mt-1 text-[2.1rem] font-bold leading-tight text-accent-600 [overflow-wrap:anywhere]">{out.head[1]}</p>}
            {out.alert && <p data-alerte role="note" className="mt-2 border-l-4 border-amber-500 pl-2 text-sm font-semibold text-navy-900">{out.alert}</p>}
            <Lignes rows={out.rows} />
            {out.note && <p className="mt-2 text-xs text-navy-700">{out.note}</p>}
            {out.details && (
              <details data-details className="mt-3 border-t border-navy-200 pt-2 text-sm">
                <summary className="cursor-pointer font-medium text-accent-700">{lib.details}</summary>
                {typeof out.details === 'string' ? <p className="mt-2 text-navy-700">{out.details}</p> : <Lignes rows={out.details} />}
              </details>
            )}
            {out.sources && (
              <details data-sources className="mt-2 text-xs">
                <summary className="cursor-pointer font-medium text-accent-700">{lib.sources}</summary>
                <p className="mt-1 text-navy-600">{out.sources}</p>
              </details>
            )}
          </>)}
        </div>
      </div>
      {lien && <a data-lien-reponse={out?.go ? '' : undefined} href={lien[1]} className="mt-4 inline-block text-sm font-medium text-accent-700 hover:underline">{lien[0]}</a>}
    </div>
  );
}

export const Chevron = () => <svg className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

function Lignes({ rows }: { rows: Array<[string, string]> }) {
  if (!rows.length) return null;
  return (
    <table className="mt-3 w-full text-sm"><tbody className="divide-y divide-navy-200">
      {rows.map(([l, x]) => (valeurEnMots(x)
        ? <tr key={l}><td colSpan={2} className="py-1.5 text-navy-600 hyphens-auto [overflow-wrap:anywhere]">{l}<span className="block font-medium text-navy-900">{x}</span></td></tr>
        : <tr key={l}><td className="py-1.5 pr-3 text-navy-600 hyphens-auto [overflow-wrap:anywhere]">{l}</td><td className="tabular-nums py-1.5 text-right text-navy-900 [overflow-wrap:break-word]">{x}</td></tr>))}
    </tbody></table>
  );
}

/** Valeur d'un champ telle que le lecteur la lit : libellé de l'option choisie, ou nombre et unité (langue de la page). */
export function valeurAffichee(i: MiniInput, x: number, lang?: string): string {
  if (i.options) return i.options.find((o) => o.value === String(x))?.label ?? String(x);
  const n = formatNumber(x, Number.isInteger(x) ? 0 : (i.decimals ?? 0), lang);
  if (!i.unit) return n;
  // Anglais (en-US, en-GB, en-AU…) : symbole monétaire devant (« $6,000 », « £54.85 ») et « 6% »
  // collé ; ailleurs, unité après le nombre avec une espace insécable (« 6 000 € », « 6 % »).
  if (localeDe(lang).startsWith('en')) {
    if (/^(?:[A-Z]{1,2})?[$£€¥₹]$|^R$/.test(i.unit)) return `${i.unit}${n}`;
    if (i.unit === '%') return `${n}%`;
  }
  return `${n}\u00a0${i.unit}`;
}
