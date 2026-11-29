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
 * - repli : « Affiner le calcul : N autres données », puis « Elles changent le résultat. Pour l’instant : » et une ligne « libellé : valeur » par champ, valeur en gras ;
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
 *
 * 2026-11-27 (reproches communs des testeurs du 26/11, reports/trame-2026-11-27/ETAT-D1.md) :
 * - `out.reponse` : la réponse (oui / non, éligible) en gros, le seuil ou le montant (`head`) en ligne secondaire ; un
 *   verdict tu (`out.verdict`, exemple) tait aussi l'alerte, les lignes et l'étape suivante (défauts 23, 46) ;
 * - ligne « Étape suivante » (`out.ensuite` ou `spec.ensuite`) sous le résultat ;
 * - un clic vaut saisie ; Oui / Non et listes de 5 options au plus en boutons, non enfoncés tant que le lecteur n'a pas
 *   choisi (« Exemple : Non » dessous) ; aide (`help`) affichée sous les boutons ;
 * - champ `decisif` (et date d'exemple) hors du repli ; la mention d'exemple ne cite pas la phrase fixe quand les
 *   valeurs viennent de l'adresse ; un bloc `<Exemple>` de la page se replie à la première saisie (`annoncerSaisie`) ;
 * - « Details » / « Sources » en boutons avec chevron ; pas de « ?: » ; année sans séparateur (`groupeDe`) ; gros
 *   chiffre sans mot coupé (`tailleTitre`) ; spec mémoïsée (rendus en boucle, défauts 34, 37).
 *
 * 2026-11-27 (AVANT-APRES-3, validé par l'éditeur) :
 * - le bouton de la valeur d'exemple est enfoncé dès l'arrivée (`data-par-exemple`), plus de ligne « Exemple : Non » ; un
 *   clic sur lui vaut réponse ; un verdict d'exemple se montre quand un tel bouton le dit, toujours sous la mention ;
 * - `out.ton` : pastille (« Oui », « Attention », « Non ») et couleur de la réponse en gros ; sans ton, neutre ;
 * - mention selon l'origine des valeurs : « Vos réponses, reprises de la page précédente : … », ou « Votre réponse : … .
 *   Encore un exemple : … » ; une valeur du lecteur cache la phrase d'exemple de la page.
 */
import { useEffect, useMemo, useState } from 'react';
import { passerAuJourDuLecteur } from '../../lib/today';
import { localeDe, nombreBrut } from '../../lib/format';
import NumberField from '../ui/NumberField';
import SelectField from '../ui/SelectField';
import { getSpec } from '../../lib/mini-specs';
import MentionExemple from './MentionExemple';
import { avecValeur, champsExemple, deuxPoints, libelleDp, libellesTrame, ligneOrigines, resultatExemple } from '../../lib/libelles-trame';
import { formatNumber } from '../../lib/format';
import { annoncerSaisie, boutonExemple, choixPresse, dansRepli, enBoutons, groupeDe, optionsDe, originesValeurs, supposeAffiche, tailleTitre, TONS, useMiniEtat, valeurDuLecteur } from '../../lib/mini-etat';
import type { MiniInput, Ton } from '../../lib/mini-types';

interface Props { kind: string; lang?: string; href?: string; title?: string; idPrefix?: string; defaults?: Record<string, number>; saisiParLeLecteur?: boolean;
  /** Champs donnés par la page (État ou pays de la page) : l'outil part de `defaults[id]` (sinon `def`) ; le lecteur peut en changer. */
  locked?: string[];
  /** Ce que suppose l'exemple sur cette page ; remplace `spec.exemple`. */
  exemple?: string }

/** Une valeur en mots longue (« Not eligible: 150 hours needed ») passe sous son libellé au lieu d'être coincée à droite. */
export const valeurEnMots = (x: string) => x.length > 12 && /\p{L}{3}/u.test(x);

export default function MiniSim({ kind, lang = 'en', href, title, idPrefix = 'm', defaults = {}, saisiParLeLecteur = false, locked = [], exemple }: Props) {
  // Mémoïsée : un objet neuf à chaque rendu relançait l'effet de useMiniEtat (rendus en boucle, défauts 34, 37).
  // beopgyesan.com : « 오늘 » du build au 1er rendu (même HTML), puis celui du lecteur ; une copie de la spec, une seule fois,
  // fait recalculer le résultat (dates de 임금체불, 부당해고) sans écart d'hydratation (React #418).
  const [jour, setJour] = useState(0);
  useEffect(() => { if (passerAuJourDuLecteur()) setJour(1); }, []);
  const spec = useMemo(() => (jour ? { ...getSpec(kind, lang) } : getSpec(kind, lang)), [kind, lang, jour]);
  const { v, touched, set, setRapide, out, visibles, fixes, avances, attente, retour, debloquer, oublier, memoire, adresse, parAdresse, reprises } = useMiniEtat(spec, { defaults, locked, saisiParLeLecteur });
  const saisi = !resultatExemple(touched);
  // Une valeur du lecteur (saisie, mémoire, adresse) cache la phrase d'exemple de la page (AVANT-APRES-3 §3).
  useEffect(() => { if (saisi || Object.keys(parAdresse).length) annoncerSaisie(kind); }, [saisi, parAdresse, kind]);
  const fid = (id: string) => `${idPrefix}-${kind}-${id}`;
  const lib = libellesTrame(lang);
  const dp = deuxPoints(lang);
  const champ = (i: MiniInput) => (enBoutons(i)
    ? <fieldset key={i.id} data-boutons className="min-w-0"><legend className="mb-1 block text-sm font-medium text-navy-700">{i.label}</legend>
        <div className="flex flex-wrap gap-2">{i.options!.map((o) => { const oui = choixPresse(i, v, o.value), ex = oui && !valeurDuLecteur(i, touched, parAdresse); return (
          <button key={o.value} type="button" data-choix={o.value} aria-pressed={oui} data-par-exemple={ex ? '' : undefined} onClick={() => set(i.id)(Number(o.value))}
            className={`rounded-lg border px-3 py-2 text-sm font-medium ${oui ? 'border-accent-600 bg-accent-600 text-white' : 'border-navy-300 bg-white text-navy-800 hover:border-accent-500'}`}>{o.label}</button>); })}</div>
        {i.help && <p className="mt-1 text-xs text-navy-500">{i.help}</p>}</fieldset>
    : i.options
    ? <SelectField key={i.id} id={fid(i.id)} label={i.label} value={String(v[i.id])} onChange={(x) => set(i.id)(Number(x))} options={optionsDe(i)!} help={i.help} />
    : <NumberField key={i.id} id={fid(i.id)} label={i.label} value={v[i.id]} onChange={set(i.id)} unit={i.unit} max={i.max} decimals={i.decimals} help={i.help} lang={lang} groupe={groupeDe(i)} />);
  const lien: [string, string] | undefined = out?.go ?? (href && spec.cta ? [`${spec.cta} →`, href] : undefined);
  const enExemple = champsExemple(visibles).length > 0 && resultatExemple(touched);
  /** Verdict tu tant que c'est l'exemple : rien d'autre ne le contredit (alerte, lignes, étape suivante, défaut 23). Sauf
   *  si un bouton enfoncé par l'exemple dit avec quoi il est calculé : montré sous la mention (AVANT-APRES-3 §1). */
  const masque = !!out?.verdict && enExemple && !boutonExemple(visibles, touched, parAdresse);
  const origines = originesValeurs(visibles, touched, reprises, parAdresse);
  const ensuite = out?.ensuite ?? spec.ensuite;
  const bouton = 'font-medium text-accent-700 underline underline-offset-2 hover:text-accent-800';
  return (
    <div data-chrome data-mini={kind} className="not-prose rechner-mini my-4 rounded-xl bg-white p-3 sm:p-4">
      <p className="text-base font-semibold text-navy-900">{title ?? spec.title}</p>
      <div className="mt-3 grid gap-5 sm:grid-cols-2 [&>*]:min-w-0">
        {/* Colonnes collantes (écran assez haut) : pas de grand vide sous la plus courte (MASTERFACTORY §17.2). */}
        <form className="self-start [@media(min-width:640px)_and_(min-height:700px)]:sticky [@media(min-width:640px)_and_(min-height:700px)]:top-6 space-y-3" onSubmit={(e) => e.preventDefault()}>
          {fixes.map((i) => (
            <p key={i.id} data-fixe className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg bg-accent-50 px-3 py-2 text-sm text-navy-700">
              <span>{avecValeur(lib.surCettePage, valeurAffichee(i, v[i.id], lang))}</span>
              {<button type="button" data-changer className={bouton} onClick={() => debloquer(i.id)}>{lib.changer}</button>}
              {retour(i.id) !== undefined && <button type="button" data-retour className={bouton} onClick={() => { set(i.id)(retour(i.id)!); debloquer(i.id); }}>{avecValeur(lib.retourA, valeurAffichee(i, retour(i.id)!, lang))}</button>}
            </p>
          ))}
          {visibles.filter((i) => !dansRepli(i)).map(champ)}
          {avances.length > 0 && (
            <details data-repli className="group rounded-lg border border-navy-200 px-3 py-2">
              <summary className="flex cursor-pointer list-none flex-col text-sm [&::-webkit-details-marker]:hidden">
                <span data-bouton-repli className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-md border border-accent-300 bg-white px-3 py-1.5 font-medium text-accent-700 hover:border-accent-500">{lib.plusDeReglages(avances.length)}<Chevron /></span>
                <span data-actuellement className="mt-1 block text-xs font-normal text-navy-600">
                  <span className="block">{lib.actuellement(avances.length)}{dp}</span>
                  {avances.map((i) => <span key={i.id} data-suppose className="block pl-2">{libelleDp(i.label, lang)} <span className="font-semibold text-navy-900">{valeurAffichee(i, v[i.id], lang)}</span></span>)}
                </span></summary>
              <div className="mt-3 space-y-3">{avances.map(champ)}</div>
            </details>
          )}
        </form>
        <div aria-live="polite" data-resultat className="self-start [@media(min-width:640px)_and_(min-height:700px)]:sticky [@media(min-width:640px)_and_(min-height:700px)]:top-6 rounded-lg bg-accent-50 p-4">
          {attente || !out ? (
            <div data-attente className="rounded-lg border border-dashed border-navy-300 bg-white px-4 py-5 text-center text-sm text-navy-600">
              <p className="font-semibold text-navy-900">{attente?.choisir}</p>
              <p className="mt-1">{lib.invite}</p>
              {attente?.rapides?.length && !enBoutons(attente) ? <p className="mt-3 flex flex-wrap justify-center gap-2">{attente.rapides.slice(0, 6).map((r) => (
                <button key={r} type="button" data-rapide={r} className="rounded-full border border-navy-300 bg-white px-3 py-1 text-xs font-medium text-accent-700 hover:border-accent-500" onClick={() => setRapide(attente.id)(Number(r))}>{attente.options?.find((o) => o.value === r)?.label ?? r}</button>))}</p> : null}
            </div>
          ) : (<>
            {!out.vide && (origines?.siens.length
              ? <p data-exemple={origines.exemples.length ? '' : undefined} data-reprises={origines.exemples.length ? undefined : ''} className="mb-2 text-xs leading-snug text-navy-600">
                  {ligneOrigines(lang, origines.siens.map((i) => `${libelleDp(i.label, lang)} ${valeurAffichee(i, v[i.id], lang)}`), origines.exemples.map((i) => `${libelleDp(i.label, lang)} ${valeurAffichee(i, v[i.id], lang)}`))
                    .map(([t, x]) => <span key={t}><strong className="font-semibold">{t}</strong> {x} </span>)}</p>
              : <MentionExemple lang={lang} touched={touched} champs={visibles} suppose={supposeAffiche(exemple, spec.exemple, v, adresse || memoire)} />)}
            {out.reponse && !masque ? (<>
              {out.ton && <Pastille ton={out.ton} lang={lang} />}
              <p data-reponse data-ton={out.ton} style={out.ton ? { color: TONS[out.ton].texte } : undefined} className={`mt-1 font-bold leading-tight text-navy-900 [overflow-wrap:break-word] ${tailleTitre(out.reponse)}`}>{out.reponse}</p>
              <p data-seuil className="mt-1 text-sm text-navy-700">{libelleDp(out.head[0], lang)} <span className="tabular-nums font-semibold text-navy-900">{out.head[1]}</span></p>
            </>) : (<>
              {/* Verdict tu d'une réponse : le seuil (« Nötig ») seul, sans valeur, n'a pas de sens (point 50). */}
              {!(masque && out.reponse) && <p className="text-sm font-medium text-navy-600">{out.head[0]}</p>}
              {masque
                ? <p data-verdict-attente className="mt-1 text-base font-semibold text-navy-900">{lib.verdictAttente}</p>
                : <p className={`tabular-nums mt-1 font-bold leading-tight text-accent-600 [overflow-wrap:break-word] ${tailleTitre(out.head[1])}`}>{out.head[1]}</p>}
            </>)}
            {out.alert && !masque && <p data-alerte role="note" className="mt-2 border-l-4 border-amber-500 pl-2 text-sm font-semibold text-navy-900">{out.alert}</p>}
            {!masque && <Lignes rows={out.rows} fort />}
            {out.note && !masque && <p className="mt-2 text-xs text-navy-700">{out.note}</p>}
            {ensuite && !masque && (
              <p data-ensuite className="mt-3 rounded-lg border border-accent-200 bg-white px-3 py-2 text-sm text-navy-900">
                <span className="font-semibold">{libelleDp(lib.ensuite, lang)}</span> {ensuite.texte}
                {ensuite.lien && <> <a href={ensuite.lien[1]} className={bouton}>{ensuite.lien[0]}</a></>}
              </p>
            )}
            {out.details && (
              <details data-details className="group mt-3 border-t border-navy-200 pt-3 text-sm">
                <summary className={REPLI}>{lib.details}<Chevron /></summary>
                {typeof out.details === 'string' ? <p className="mt-2 text-navy-700">{out.details}</p> : <Lignes rows={out.details} />}
              </details>
            )}
            {out.sources && (
              <details data-sources className="group mt-2 text-xs">
                <summary className={REPLI}>{lib.sources}<Chevron /></summary>
                <p className="mt-1 text-navy-600">{out.sources}</p>
              </details>
            )}
            {/* Mémoire posée avec le résultat qu'elle produit (défauts du 2026-11-26, point 11). */}
            {memoire && <p data-memoire className="mt-3 text-xs text-navy-600">{lib.memoire} <button type="button" className={bouton} onClick={oublier}>{lib.oublier}</button></p>}
          </>)}
        </div>
      </div>
      {lien && <a data-lien-reponse={out?.go ? '' : undefined} href={lien[1]} className="mt-4 inline-block text-sm font-medium text-accent-700 hover:underline">{lien[0]}</a>}
    </div>
  );
}

/** Pastille du ton (AVANT-APRES-3 §2) : le mot dit le ton, la couleur ne le dit pas seule. Aussi pour `<Head ton>` (kit). */
export const Pastille = ({ ton, lang }: { ton: Ton; lang?: string }) => (
  <span data-pastille={ton} className="inline-block rounded px-1.5 py-px text-xs font-bold uppercase tracking-wide" style={{ color: TONS[ton].texte, background: TONS[ton].fond }}>{libellesTrame(lang).tons[ton]}</span>
);

/** Titre d'un repli du résultat (« Details », « Sources ») qui a l'air d'un bouton : bordure, chevron (défaut 39). */
export const REPLI = 'inline-flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-md border border-accent-300 bg-white px-3 py-1.5 text-sm font-medium text-accent-700 hover:border-accent-500 [&::-webkit-details-marker]:hidden';
export const Chevron = () => <svg className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** `fort` (D5) : la 1re ligne sous le gros chiffre (l'autre partie de la somme, « La caisse paie ») en valeur. */
function Lignes({ rows, fort }: { rows: Array<[string, string]>; fort?: boolean }) {
  if (!rows.length) return null;
  return (
    <table className="mt-3 w-full text-sm"><tbody className="divide-y divide-navy-200">
      {rows.map(([l, x], n) => { const f = fort && n === 0; return (valeurEnMots(x)
        ? <tr key={l} data-fort={f ? '' : undefined} className={f ? 'font-semibold' : undefined}><td colSpan={2} className={`py-1.5 hyphens-auto [overflow-wrap:anywhere] ${f ? 'text-navy-900' : 'text-navy-600'}`}>{l}<span className={`block text-navy-900 ${f ? '' : 'font-medium'}`}>{x}</span></td></tr>
        : <tr key={l} data-fort={f ? '' : undefined} className={f ? 'font-semibold' : undefined}><td className={`py-1.5 pr-3 hyphens-auto [overflow-wrap:anywhere] ${f ? 'text-navy-900' : 'text-navy-600'}`}>{l}</td><td className="tabular-nums py-1.5 text-right text-navy-900 [overflow-wrap:break-word]">{x}</td></tr>); })}
    </tbody></table>
  );
}

/** Valeur d'un champ telle que le lecteur la lit : libellé de l'option choisie, ou nombre et unité (langue de la page). */
export function valeurAffichee(i: MiniInput, x: number, lang?: string): string {
  if (i.options) return i.options.find((o) => o.value === String(x))?.label ?? String(x);
  const n = groupeDe(i) ? formatNumber(x, Number.isInteger(x) ? 0 : (i.decimals ?? 0), lang) : nombreBrut(x, lang);
  if (!i.unit) return n;
  // Anglais (en-US, en-GB, en-AU…) : symbole monétaire devant (« $6,000 », « £54.85 ») et « 6% »
  // collé ; ailleurs, unité après le nombre avec une espace insécable (« 6 000 € », « 6 % »).
  if (localeDe(lang).startsWith('en')) {
    if (/^(?:[A-Z]{1,2})?[$£€¥₹]$|^R$/.test(i.unit)) return `${i.unit}${n}`;
    if (i.unit === '%') return `${n}%`;
  }
  return `${n}\u00a0${i.unit}`;
}
