/**
 * Mini-simulateur AUTONOME (RECETTE §9.3) pour les sites qui n'ont pas les champs de la trame
 * (`ui/NumberField`, palette navy/accent). Même contrat que MiniSim : il lit `lib/mini-specs.ts`.
 * Il embarque ses champs (comportement du NumberField de la trame : texte brut pendant la frappe,
 * mise en forme au blur, plafond appliqué au nombre et signalé, sélection au focus) et se colore
 * avec les variables de la charte du site, avec des valeurs de repli lisibles.
 * Réglages : `locale` (séparateurs), `unitColor`/couleurs héritées via --color-text, --color-text-muted,
 * --color-border, --color-surface, --color-primary-dark.
 * 2026-11-09 : mêmes nouveautés que MiniSim (mention qui dit ce que l'exemple suppose, « Ce que nous avons supposé »
 * une ligne par champ, `out.alert`, `out.go`, `locked`, `showIf`, `exemple`).
 * 2026-11-25 : même état que MiniSim (lib/mini-etat.ts : choix vide, mémoire entre pages, valeur donnée par la page
 * qu'on peut changer), mêmes libellés simples, replis « Details » / « Sources » ; `locale` suit la langue de la page.
 * 2026-11-26 : mêmes changements que MiniSim (`out.verdict`, choix décisif en boutons, bouton rapide sans « Show your
 * choice » ailleurs, repli des réglages qui a l'air d'un bouton).
 * 2026-11-27 : mêmes changements que MiniSim (`out.reponse` en gros, étape suivante, un clic vaut saisie, Oui / Non en
 * boutons, `decisif`, `groupeDe`, marge de l'unité, replis en boutons, pas de « ?: », spec mémoïsée).
 * 2026-11-27 (AVANT-APRES-3) : mêmes changements que MiniSim (bouton d'exemple enfoncé, `out.ton` et sa pastille, mention
 * selon l'origine des valeurs).
 */
import { type ChangeEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { getSpec } from '../../lib/mini-specs';
import { avecValeur, champsExemple, deuxPoints, libelleDp, libellesTrame, ligneOrigines, mentionExemple, resultatExemple } from '../../lib/libelles-trame';
import { localeDe, nombreBrut, parseLocaleNumber } from '../../lib/format';
import { annoncerSaisie, boutonExemple, choixPresse, dansRepli, enBoutons, groupeDe, optionsDe, originesValeurs, supposeAffiche, tailleTitre, TONS, useMiniEtat, valeurDuLecteur } from '../../lib/mini-etat';
import type { MiniInput } from '../../lib/mini-types';

const C = {
  text: 'var(--color-text, #1f2937)', muted: 'var(--color-text-muted, #4b5563)', border: 'var(--color-border, #d1d5db)',
  surface: 'var(--color-surface, #f8fafc)', link: 'var(--color-primary-dark, var(--color-primary-700, var(--color-primary, #1d4ed8)))', warn: '#92400e',
};

function Field({ id, label, value, onChange, unit, max = 1e9, decimals = 0, locale, groupe = true, help }: { id: string; label: string; value: number; onChange: (v: number) => void; unit?: string; max?: number; decimals?: number; locale: string; groupe?: boolean; help?: string }) {
  const [focused, setFocused] = useState(false); const [raw, setRaw] = useState(''); const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null); const selectPending = useRef(false); const guard = useRef(false);
  useLayoutEffect(() => { if (selectPending.current) { selectPending.current = false; input.current?.select(); } });
  const fmt = (n: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: decimals, useGrouping: groupe }).format(n);
  const display = focused ? raw : (value === 0 ? '' : fmt(value));
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium" style={{ color: C.text }}>{label}</label>
      <div className="relative">
        <input ref={input} id={id} type="text" inputMode="decimal" data-max={max} value={display} placeholder="0"
          onMouseUp={(e) => { if (guard.current) { guard.current = false; e.preventDefault(); } }}
          onChange={(e: ChangeEvent<HTMLInputElement>) => { const f = e.target.value.replace(/[^0-9.,\s-]/g, ''); setRaw(f); const n = parseLocaleNumber(f, locale); setOver(n > max); onChange(Math.min(n, max)); }}
          onFocus={() => { setRaw(value === 0 ? '' : nombreBrut(value, locale)); setFocused(true); selectPending.current = true; guard.current = true; }}
          onBlur={() => { guard.current = false; setFocused(false); if (value > max) onChange(max); }}
          aria-describedby={over ? `${id}-help` : undefined}
          className="tabular-nums h-12 w-full rounded-lg border bg-white px-4 text-right text-lg focus:outline-none focus:ring-2"
          style={{ borderColor: C.border, color: C.text, ...(unit ? { paddingRight: margeUnite(unit) } : {}) }} />
        {unit && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: C.muted }} aria-hidden="true">{unit}</span>}
      </div>
      {over ? <p id={`${id}-help`} role="status" className="mt-1 text-xs font-medium" style={{ color: C.warn }}>≤ {fmt(max)}{unit ? ` ${unit}` : ''}</p>
        : help && <p className="mt-1 text-xs" style={{ color: C.muted }}>{help}</p>}
    </div>
  );
}

interface Props { kind: string; lang?: string; href?: string; locale?: string; title?: string; idPrefix?: string; defaults?: Record<string, number>; saisiParLeLecteur?: boolean;
  /** Champs fixés par la page (voir MiniSim). */ locked?: string[];
  /** Ce que suppose l'exemple sur cette page ; remplace `spec.exemple`. */ exemple?: string }

// Copie du chevron de MiniSim : ce composant n'importe rien de ui/ ni de MiniSim (sites sans les champs de la trame).
const Chevron = () => <svg className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const valeurEnMots = (x: string) => x.length > 12 && /\p{L}{3}/u.test(x);
/** Marge droite selon la longueur de l'unité (« €/month » recouvrait le dernier chiffre ; copie de NumberField). */
const margeUnite = (unit: string) => `${unit.length * 0.5 + 1.25}rem`;
const REPLI_STYLE = 'inline-flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-md border bg-white px-3 py-1.5 text-sm font-medium [&::-webkit-details-marker]:hidden';

export default function MiniSimAutonome({ kind, lang = 'en', href, locale: localeDonnee, title, idPrefix = 'm', defaults = {}, saisiParLeLecteur = false, locked = [], exemple }: Props) {
  const spec = useMemo(() => getSpec(kind, lang), [kind, lang]); // mémoïsée : rendus en boucle sinon (défauts 34, 37)
  const locale = localeDonnee ?? localeDe(lang);
  const { v, touched, set, setRapide, out, visibles, fixes, avances, attente, retour, debloquer, oublier, memoire, adresse, parAdresse, reprises } = useMiniEtat(spec, { defaults, locked, saisiParLeLecteur });
  const saisi = !resultatExemple(touched);
  useEffect(() => { if (saisi || Object.keys(parAdresse).length) annoncerSaisie(kind); }, [saisi, parAdresse, kind]); // valeur du lecteur : phrase d'exemple de la page cachée
  const fid = (id: string) => `${idPrefix}-${kind}-${id}`;
  const lib = libellesTrame(lang);
  const dp = deuxPoints(lang);
  const valeur = (i: MiniInput, x = v[i.id]) => (i.options ? (i.options.find((o) => o.value === String(x))?.label ?? '') : `${new Intl.NumberFormat(locale, { maximumFractionDigits: i.decimals ?? 0, useGrouping: groupeDe(i) }).format(x)}${i.unit ? `\u00a0${i.unit}` : ''}`);
  const suppose = supposeAffiche(exemple, spec.exemple, v, adresse || memoire);
  const lien: [string, string] | undefined = out?.go ?? (href && spec.cta ? [`${spec.cta} →`, href] : undefined);
  const enExemple = champsExemple(visibles).length > 0 && resultatExemple(touched);
  const masque = !!out?.verdict && enExemple && !boutonExemple(visibles, touched, parAdresse); // verdict tu (défaut 23), sauf bouton d'exemple enfoncé
  const origines = originesValeurs(visibles, touched, reprises, parAdresse);
  const ensuite = out?.ensuite ?? spec.ensuite;
  const champ = (i: MiniInput) => (enBoutons(i)
            ? <fieldset key={i.id} data-boutons className="min-w-0"><legend className="mb-1 block text-sm font-medium" style={{ color: C.text }}>{i.label}</legend>
                <div className="flex flex-wrap gap-2">{i.options!.map((o) => { const oui = choixPresse(i, v, o.value), ex = oui && !valeurDuLecteur(i, touched, parAdresse); return (
                  <button key={o.value} type="button" data-choix={o.value} aria-pressed={oui} data-par-exemple={ex ? '' : undefined} onClick={() => set(i.id)(Number(o.value))} className="rounded-lg border px-3 py-2 text-sm font-medium"
                    style={oui ? { background: C.link, borderColor: C.link, color: '#fff' } : { background: '#fff', borderColor: C.border, color: C.text }}>{o.label}</button>); })}</div>
                {i.help && <p className="mt-1 text-xs" style={{ color: C.muted }}>{i.help}</p>}</fieldset>
            : i.options
            ? <div key={i.id}><label htmlFor={fid(i.id)} className="mb-1 block text-sm font-medium" style={{ color: C.text }}>{i.label}</label>
                <div className="relative rounded-lg border bg-white has-[select:focus-visible]:ring-2" style={{ borderColor: C.border, color: C.text }}>
                <span aria-hidden="true" className="flex min-h-[calc(3rem-2px)] items-center py-0.5 pl-3 pr-10 text-[0.9rem] leading-[1.2] [overflow-wrap:anywhere]">{optionsDe(i)!.find((o) => o.value === String(v[i.id]))?.label ?? ''}</span>
                <select id={fid(i.id)} value={String(v[i.id])} onChange={(e) => set(i.id)(Number(e.target.value))} className="absolute -inset-px cursor-pointer appearance-none rounded-lg pl-3 pr-10 opacity-0">
                  {optionsDe(i)!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: C.muted }} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /></svg></div></div>
            : <Field key={i.id} id={fid(i.id)} label={i.label} value={v[i.id]} onChange={set(i.id)} unit={i.unit} max={i.max} decimals={i.decimals} locale={locale} groupe={groupeDe(i)} help={i.help} />);
  return (
    <div data-chrome data-mini={kind} className="not-prose rechner-mini my-8 rounded-xl border bg-white p-4 shadow-sm sm:p-5" style={{ borderColor: C.border }}>
      <p className="text-base font-semibold" style={{ color: C.text }}>{title ?? spec.title}</p>
      <div className="mt-3 grid gap-5 sm:grid-cols-2">
        <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
          {fixes.map((i) => (
            <p key={i.id} data-fixe className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg px-3 py-2 text-sm" style={{ background: C.surface, color: C.text }}>
              <span>{avecValeur(lib.surCettePage, valeur(i))}</span>
              <button type="button" data-changer className="underline" style={{ color: C.link }} onClick={() => debloquer(i.id)}>{lib.changer}</button>
              {retour(i.id) !== undefined && <button type="button" data-retour className="underline" style={{ color: C.link }} onClick={() => { set(i.id)(retour(i.id)!); debloquer(i.id); }}>{avecValeur(lib.retourA, valeur(i, retour(i.id)!))}</button>}
            </p>
          ))}
          {visibles.filter((i) => !dansRepli(i)).map(champ)}
          {avances.length > 0 && (
            <details data-repli className="group rounded-lg border px-3 py-2" style={{ borderColor: C.border }}>
              <summary className="flex cursor-pointer list-none flex-col text-sm [&::-webkit-details-marker]:hidden">
                <span data-bouton-repli className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-md border bg-white px-3 py-1.5 font-medium" style={{ borderColor: C.link, color: C.link }}>{lib.plusDeReglages(avances.length)}<Chevron /></span>
                <span data-actuellement className="mt-1 block text-xs font-normal" style={{ color: C.muted }}>
                  <span className="block">{lib.actuellement(avances.length)}{dp}</span>
                  {avances.map((i) => <span key={i.id} data-suppose className="block pl-2">{libelleDp(i.label, lang)} <span className="font-semibold" style={{ color: C.text }}>{valeur(i)}</span></span>)}
                </span></summary>
              <div className="mt-3 space-y-3">{avances.map(champ)}</div>
            </details>
          )}
        </form>
        <div aria-live="polite" className="rounded-lg p-4" style={{ background: C.surface }}>
          {attente || !out ? (
            <div data-attente className="rounded-lg border border-dashed bg-white px-4 py-5 text-center text-sm" style={{ borderColor: C.border, color: C.muted }}>
              <p className="font-semibold" style={{ color: C.text }}>{attente?.choisir}</p>
              <p className="mt-1">{lib.invite}</p>
              {attente?.rapides?.length && !enBoutons(attente) ? <p className="mt-3 flex flex-wrap justify-center gap-2">{attente.rapides.slice(0, 6).map((r) => (
                <button key={r} type="button" data-rapide={r} className="rounded-full border bg-white px-3 py-1 text-xs font-medium" style={{ borderColor: C.border, color: C.link }} onClick={() => setRapide(attente.id)(Number(r))}>{attente.options?.find((o) => o.value === r)?.label ?? r}</button>))}</p> : null}
            </div>
          ) : (<>
          {!out.vide && (origines?.siens.length
            ? <p data-exemple={origines.exemples.length ? '' : undefined} data-reprises={origines.exemples.length ? undefined : ''} className="mb-2 text-xs leading-snug" style={{ color: C.muted }}>
                {ligneOrigines(lang, origines.siens.map((i) => `${libelleDp(i.label, lang)} ${valeur(i)}`), origines.exemples.map((i) => `${libelleDp(i.label, lang)} ${valeur(i)}`))
                  .map(([t, x]) => <span key={t}><strong className="font-semibold">{t}</strong> {x} </span>)}</p>
            : enExemple && (() => { const m = mentionExemple(lang, visibles, suppose); return <p data-exemple className="mb-2 text-xs leading-snug" style={{ color: C.muted }}><strong className="font-semibold">{m.titre.replace(/[.。]$/, '')}</strong>. {m.aide}</p>; })())}
          {out.reponse && !masque ? (<>
            {out.ton && <span data-pastille={out.ton} className="inline-block rounded px-1.5 py-px text-xs font-bold uppercase tracking-wide" style={{ color: TONS[out.ton].texte, background: TONS[out.ton].fond }}>{lib.tons[out.ton]}</span>}
            <p data-reponse data-ton={out.ton} className={`mt-1 font-bold leading-tight [overflow-wrap:break-word] ${tailleTitre(out.reponse)}`} style={{ color: out.ton ? TONS[out.ton].texte : C.text }}>{out.reponse}</p>
            <p data-seuil className="mt-1 text-sm" style={{ color: C.muted }}>{libelleDp(out.head[0], lang)} <span className="tabular-nums font-semibold" style={{ color: C.text }}>{out.head[1]}</span></p>
          </>) : (<>
            {!(masque && out.reponse) && <p className="text-sm font-medium" style={{ color: C.muted }}>{out.head[0]}</p>}{/* seuil seul : point 50 */}
            {masque
              ? <p data-verdict-attente className="mt-1 text-base font-semibold" style={{ color: C.text }}>{lib.verdictAttente}</p>
              : <p className={`tabular-nums mt-1 font-bold [overflow-wrap:break-word] ${tailleTitre(out.head[1])}`} style={{ color: C.text }}>{out.head[1]}</p>}
          </>)}
          {out.alert && !masque && <p data-alerte role="note" className="mt-2 border-l-4 pl-2 text-sm font-semibold" style={{ borderColor: '#f59e0b', color: C.text }}>{out.alert}</p>}
          {!masque && <table className="mt-3 w-full text-sm"><tbody>
            {/* D5 : 1re ligne (l'autre partie de la somme) en valeur, comme MiniSim. */}
            {out.rows.map(([l, x], n) => { const f = n === 0; return (valeurEnMots(x)
              ? <tr key={l} data-fort={f ? '' : undefined} className={f ? 'font-semibold' : undefined} style={{ borderTop: `1px solid ${C.border}` }}><td colSpan={2} className="py-1.5 hyphens-auto [overflow-wrap:anywhere]" style={{ color: f ? C.text : C.muted }}>{l}<span className={`block ${f ? '' : 'font-medium'}`} style={{ color: C.text }}>{x}</span></td></tr>
              : <tr key={l} data-fort={f ? '' : undefined} className={f ? 'font-semibold' : undefined} style={{ borderTop: `1px solid ${C.border}` }}><td className="py-1.5 pr-3 hyphens-auto [overflow-wrap:anywhere]" style={{ color: f ? C.text : C.muted }}>{l}</td><td className="tabular-nums py-1.5 text-right [overflow-wrap:break-word]" style={{ color: C.text }}>{x}</td></tr>); })}
          </tbody></table>}
          {out.note && !masque && <p className="mt-2 text-xs" style={{ color: C.muted }}>{out.note}</p>}
          {ensuite && !masque && <p data-ensuite className="mt-3 rounded-lg border bg-white px-3 py-2 text-sm" style={{ borderColor: C.border, color: C.text }}>
            <span className="font-semibold">{libelleDp(lib.ensuite, lang)}</span> {ensuite.texte}
            {ensuite.lien && <> <a href={ensuite.lien[1]} className="underline" style={{ color: C.link }}>{ensuite.lien[0]}</a></>}</p>}
          {out.details && <details data-details className="group mt-3 pt-3 text-sm" style={{ borderTop: `1px solid ${C.border}` }}><summary className={REPLI_STYLE} style={{ borderColor: C.link, color: C.link }}>{lib.details}<Chevron /></summary>
            {typeof out.details === 'string' ? <p className="mt-2" style={{ color: C.text }}>{out.details}</p> : <table className="mt-2 w-full text-sm"><tbody>{out.details.map(([l, x]) => <tr key={l} style={{ borderTop: `1px solid ${C.border}` }}><td className="py-1.5 pr-3" style={{ color: C.muted }}>{l}</td><td className="py-1.5 text-right" style={{ color: C.text }}>{x}</td></tr>)}</tbody></table>}</details>}
          {out.sources && <details data-sources className="group mt-2 text-xs"><summary className={REPLI_STYLE} style={{ borderColor: C.link, color: C.link }}>{lib.sources}<Chevron /></summary><p className="mt-1" style={{ color: C.muted }}>{out.sources}</p></details>}
          {/* Mémoire posée avec le résultat qu'elle produit (défauts du 2026-11-26, point 11). */}
          {memoire && <p data-memoire className="mt-3 text-xs" style={{ color: C.muted }}>{lib.memoire} <button type="button" className="underline" style={{ color: C.link }} onClick={oublier}>{lib.oublier}</button></p>}
          </>)}
        </div>
      </div>
      {lien && <a data-lien-reponse={out?.go ? '' : undefined} href={lien[1]} className="mt-4 inline-block text-sm font-medium hover:underline" style={{ color: C.link }}>{lien[0]}</a>}
    </div>
  );
}
