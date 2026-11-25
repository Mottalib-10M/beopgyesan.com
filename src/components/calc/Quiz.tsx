/**
 * Quiz / examen blanc de la trame (testeurs naïfs du 2026-11-14, behaviortechexam.com, 4 tours ; MASTERFACTORY §17.9).
 * Ce que les testeurs ont exigé, et que ce composant fait d'office :
 *  1. la consigne de départ est AU-DESSUS de la question 1 tant que rien n'est répondu (pas sous les réponses) ;
 *  2. sans réponse, le bouton d'avance est clair et s'appelle « Passer pour l'instant » ; il devient
 *     « Question suivante », foncé, une fois une réponse cochée (un gros bouton foncé avant toute réponse passait
 *     pour le moyen de démarrer) ;
 *  3. examen chronométré : « Terminer et voir mon score » TOUJOURS visible, avec confirmation s'il reste des questions ;
 *  4. avant la première réponse, une phrase calme (« 79 min · le chrono attend votre première réponse »), jamais un
 *     compte à rebours « Temps restant 79:00 » qui fait peur ;
 *  5. « Nouvelles questions » est un lien texte SOUS les boutons, jamais collé à « Question suivante » ;
 *  6. le panneau de score dit « Votre score s'affiche dès votre première réponse » au lieu d'un « 0 / N » pris pour
 *     un second test.
 * Libellés fr et en ; autre langue → `labels` (sinon anglais). Le premier rendu ne dépend que des props (§17.5).
 */
import { useEffect, useRef, useState } from 'react';

export interface QuestionQuiz { q: string; options: string[]; answer: number; explain?: string }
export interface LibellesQuiz {
  consigne: string; consigneChrono: string; passer: string; suivante: string; precedente: string; terminer: string;
  confirmer: (restantes: number) => string; attente: (min: number) => string; tempsRestant: string;
  nouvelles: string; scoreAttente: string; bonnes: string; repondues: string; juste: string; faux: (lettre: string) => string;
  question: (i: number, n: number) => string; finCorrections: string;
}
export const LIBELLES_QUIZ: Record<'fr' | 'en', LibellesQuiz> = {
  fr: {
    consigne: 'Touchez une réponse pour commencer : chacune est corrigée aussitôt.',
    consigneChrono: 'Touchez une réponse pour commencer : le chrono part à ce moment-là. Passez une question si besoin, et touchez « Terminer et voir mon score » quand vous voulez vos corrections.',
    passer: 'Passer pour l’instant', suivante: 'Question suivante', precedente: 'Précédente', terminer: 'Terminer et voir mon score',
    confirmer: (r) => `${r} question${r > 1 ? 's' : ''} sans réponse. Terminer quand même ?`,
    attente: (m) => `${m} min pour répondre · le chrono attend votre première réponse`, tempsRestant: 'Temps restant',
    nouvelles: 'Recommencer avec d’autres questions', scoreAttente: 'Votre score s’affiche dès votre première réponse',
    bonnes: 'bonnes réponses sur les questions répondues', repondues: 'questions répondues', juste: 'Juste.',
    faux: (l) => `Non : la bonne réponse est ${l}.`, question: (i, n) => `Question ${i} sur ${n}`,
    finCorrections: 'Réponse enregistrée. Les corrections viennent quand vous terminez.',
  },
  en: {
    consigne: 'Tap an answer to start: each one is corrected at once.',
    consigneChrono: 'Tap an answer to start: the clock starts then. Skip any question, and tap “End test and see my score” whenever you want your corrections.',
    passer: 'Skip for now', suivante: 'Next question', precedente: 'Back', terminer: 'End test and see my score',
    confirmer: (r) => `${r} question${r > 1 ? 's are' : ' is'} not answered yet. End the test anyway?`,
    attente: (m) => `${m} min to answer · the clock waits for your first answer`, tempsRestant: 'Time left',
    nouvelles: 'Start again with other questions', scoreAttente: 'Your score shows here once you answer',
    bonnes: 'correct out of answered', repondues: 'answered', juste: 'Right.',
    faux: (l) => `Not quite: the answer is ${l}.`, question: (i, n) => `Question ${i} of ${n}`,
    finCorrections: 'Answer saved. The corrections come when you end the test.',
  },
};
const LETTRES = 'ABCDEFGH';

interface Props {
  questions: QuestionQuiz[]; lang: string;
  /** Examen chronométré : corrections à la fin seulement. Absent = entraînement corrigé à chaque réponse. */
  minutes?: number;
  /** Tirage d'autres questions : affiché en lien texte sous les boutons. */
  onNouvelles?: () => void;
  labels?: Partial<LibellesQuiz>;
}

export default function Quiz({ questions, lang, minutes, onNouvelles, labels }: Props) {
  const t: LibellesQuiz = { ...(lang.startsWith('fr') ? LIBELLES_QUIZ.fr : LIBELLES_QUIZ.en), ...labels };
  const chrono = minutes != null;
  const n = questions.length;
  const [rep, setRep] = useState<Array<number | null>>(() => questions.map(() => null));
  const [cur, setCur] = useState(0);
  const [fini, setFini] = useState(false);
  const [reste, setReste] = useState<number | null>(null);
  const debut = useRef<number | null>(null);
  useEffect(() => { setRep(questions.map(() => null)); setCur(0); setFini(false); setReste(null); debut.current = null; }, [questions]);
  useEffect(() => {
    if (!chrono || fini) return;
    const id = window.setInterval(() => {
      if (debut.current == null) return;
      const r = minutes! * 60 - Math.floor((Date.now() - debut.current) / 1000);
      setReste(Math.max(0, r)); if (r <= 0) setFini(true);
    }, 1000);
    return () => window.clearInterval(id);
  }, [chrono, fini, minutes]);

  const q = questions[cur]; const a = rep[cur];
  const nRep = rep.filter((x) => x !== null).length;
  const justes = questions.reduce((s, qq, i) => s + (rep[i] === qq.answer ? 1 : 0), 0);
  const corrige = !chrono || fini;
  const choisir = (i: number) => {
    if (fini || (!chrono && a !== null)) return;
    if (debut.current == null) debut.current = Date.now();
    setRep((o) => o.map((v, j) => (j === cur ? i : v)));
  };
  const terminer = () => { const r = n - nRep; if (r > 0 && !window.confirm(t.confirmer(r))) return; setFini(true); };
  const s = reste ?? (minutes ?? 0) * 60;
  const horloge = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if (!q) return null;

  return (
    <div data-chrome className="not-prose grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="rounded-lg border border-navy-300 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-200 px-4 py-2.5 text-sm text-navy-700">
          <span className="tabular-nums font-medium">{t.question(cur + 1, n)}</span>
          {chrono && !fini && (debut.current == null ? <span data-chrono>{t.attente(minutes!)}</span> : <span data-chrono className="tabular-nums font-semibold">{t.tempsRestant} {horloge}</span>)}
        </div>
        <div className="p-4 sm:p-5">
          {nRep === 0 && cur === 0 && !fini && <p data-consigne className="mb-3 rounded-md bg-accent-50 px-3 py-2 text-sm text-navy-800">{chrono ? t.consigneChrono : t.consigne}</p>}
          <fieldset>
            <legend className="text-lg font-semibold leading-snug text-navy-900">{q.q}</legend>
            <div className="mt-4 grid gap-2">
              {q.options.map((o, i) => {
                const coche = a === i, bon = i === q.answer, ouvert = corrige && a !== null;
                const cls = !ouvert ? (coche ? 'border-accent-700 bg-accent-50' : 'border-navy-300 bg-white hover:border-accent-500') : bon ? 'border-green-700 bg-green-50' : coche ? 'border-red-700 bg-red-50' : 'border-navy-200 bg-white text-navy-600';
                return <button key={i} type="button" onClick={() => choisir(i)} aria-pressed={coche} className={`flex min-h-12 items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-base text-navy-900 ${cls}`}><span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">{LETTRES[i]}</span><span>{o}</span></button>;
              })}
            </div>
            {a !== null && corrige && <p aria-live="polite" className="mt-4 border-l-4 border-accent-700 bg-accent-50 px-4 py-3 text-sm text-navy-800"><strong>{a === q.answer ? t.juste : t.faux(LETTRES[q.answer])}</strong> {q.explain}</p>}
            {a !== null && !corrige && <p className="mt-3 text-sm text-navy-700">{t.finCorrections}</p>}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {cur > 0 && <button type="button" onClick={() => setCur(cur - 1)} className="h-12 rounded-lg border border-navy-300 px-3 font-medium text-navy-800">{t.precedente}</button>}
              {cur < n - 1 && (a === null
                ? <button type="button" data-passer onClick={() => setCur(cur + 1)} className="h-12 rounded-lg border border-navy-300 bg-white px-3 font-medium text-navy-700">{t.passer}</button>
                : <button type="button" data-suivante onClick={() => setCur(cur + 1)} className="h-12 rounded-lg bg-accent-700 px-3 font-semibold text-white">{t.suivante}</button>)}
              {chrono && !fini && <button type="button" data-terminer onClick={terminer} className="col-span-2 h-12 rounded-lg border border-accent-700 px-3 font-semibold text-accent-800">{t.terminer}</button>}
            </div>
            {onNouvelles && <button type="button" data-nouvelles onClick={onNouvelles} className="mt-3 block text-sm font-medium text-navy-700 underline underline-offset-2">{t.nouvelles}</button>}
          </fieldset>
        </div>
      </div>
      <div data-resultat aria-live="polite" className="h-fit rounded-lg border-t-4 border-accent-700 bg-navy-50 p-4">
        {nRep === 0 ? <p className="text-lg font-semibold text-navy-900">{t.scoreAttente}</p> : (<>
          <p className="tabular-nums text-4xl font-bold text-navy-900">{corrige ? justes : nRep}<span className="text-xl font-semibold text-navy-700"> / {corrige ? nRep : n}</span></p>
          <p className="text-sm text-navy-700">{corrige ? t.bonnes : t.repondues}</p>
        </>)}
      </div>
    </div>
  );
}
