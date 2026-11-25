/**
 * Dates en AAAA-MM-JJ, calculées en UTC (aucun décalage de fuseau). Délais du 민법 : le premier jour ne compte pas
 * (제157조) et un délai en mois finit la veille du jour correspondant au jour de départ (제160조), donc le même
 * quantième que l'événement, n mois plus tard ; un mois sans ce quantième finit le dernier jour du mois.
 * Un délai qui tombe un samedi ou un jour férié est reporté au jour ouvré suivant (제161조) : non calculé ici, dit dans les pages.
 */
const parse = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const fmt = (d: Date) => d.toISOString().slice(0, 10);

export function ajouterJours(iso: string, n: number): string { const d = parse(iso); d.setUTCDate(d.getUTCDate() + n); return fmt(d); }

/** Délai de n mois (ou d'années × 12) compté à partir de l'événement du jour `iso`, selon 민법 제157·160조. */
export function ajouterMois(iso: string, n: number, _delaiCivil = true): string {
  const d = parse(iso);
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, j = d.getUTCDate();
  const dernier = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return fmt(new Date(Date.UTC(y, m, Math.min(j, dernier))));
}

export const ajouterAns = (iso: string, n: number) => ajouterMois(iso, n * 12);

export function joursEntre(a: string, b: string): number { return Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000); }

/** Date ISO depuis trois champs (année, mois, jour), jour ramené au dernier du mois si besoin. */
export function isoDe(annee: number, mois: number, jour: number): string {
  const y = Math.round(annee), m = Math.min(12, Math.max(1, Math.round(mois)));
  const dernier = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const d = Math.min(dernier, Math.max(1, Math.round(jour)));
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
