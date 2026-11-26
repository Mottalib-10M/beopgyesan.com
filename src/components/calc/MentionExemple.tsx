/**
 * Mention posée sur un résultat calculé avec les valeurs d'exemple (testeurs naïfs du 2026-11-08,
 * RECETTE §15.8) : tant que le lecteur n'a modifié aucun champ, le résultat n'est pas le sien.
 * Elle disparaît dès la première saisie. À poser dans le bloc du résultat de tout calculateur
 * pré-rempli : `<MentionExemple lang={lang} touched={touched} suppose="…" champs={visibles} />`.
 *
 * 2026-11-09 (testeurs naïfs de 11 sites) : « Example, not your result yet » faisait douter du chiffre.
 * - `suppose` : ce que l'exemple suppose, dit par le calculateur (« Example for a 40-year-old with a
 *   £180,000 mortgage ») ; il remplace le titre de la mention.
 * - `modifiables` : nombre de champs que le lecteur peut changer ; à 0, aucune mention.
 * 2026-11-25 (demande de l'éditeur : corrige la trame) : langage simple et selon les champs (`champs`, ceux que le
 * lecteur voit) : listes seules → « Example answers. Pick your own answers above to see your result. » ; chiffres →
 * « Example figures. Type your own figures above… » ; les deux → « Change the answers above… ». Plus de « change any
 * figure » sur un outil sans chiffre ni de « Zahl » pour une question Oui/Non. Une ligne grise, plus un encadré jaune.
 * 2026-11-26 (audit de la factory) : libellés sans position (« Example figures. Change them to see your own result. ») ;
 * un champ parti vide (`choisir`, le pays) ne compte pas. Posée par le composant (MiniSim, Shell avec sa prop
 * `exemple`), toujours en tête de la carte du résultat : le site ne la place plus lui-même.
 */
import { champsExemple, libellesTrame, mentionExemple, resultatExemple } from '../../lib/libelles-trame';

interface Props { lang?: string; touched?: Record<string, boolean>; className?: string; suppose?: string; modifiables?: number;
  /** Champs que le lecteur peut changer ; sans eux, la mention suppose des chiffres. */
  champs?: Array<{ options?: unknown; choisir?: string }>; style?: Record<string, string> }

export default function MentionExemple({ lang, touched, className = '', suppose, modifiables, champs, style }: Props) {
  const n = champs ? champsExemple(champs).length : modifiables;
  if (n === 0 || !resultatExemple(touched)) return null;
  const { titre, aide } = champs ? mentionExemple(lang, champs, suppose) : { titre: suppose?.trim() || libellesTrame(lang).exemple, aide: libellesTrame(lang).exempleAide };
  return (
    <p data-exemple className={`mb-2 text-xs leading-snug text-navy-600 ${className}`} style={style}>
      <strong className="font-semibold">{titre.replace(/[.。]$/, '')}</strong>{/^(zh|ja)/.test(lang ?? '') ? '。' : '. '}{aide}
    </p>
  );
}
