// Le calcul de MoyenneLive, repris à l'identique de l'app (src/average.ts),
// avec l'élève fictif de son mode démo.

/** [code, nom, coefficient] */
export const MATIERES = [
  ['MATHS', 'Mathématiques', 4],
  ['FRANC', 'Français', 4],
  ['PHYCH', 'Physique-Chimie', 3],
  ['HGEO', 'Histoire-Géographie', 3],
  ['ANGL', 'Anglais LV1', 2],
  ['ESP', 'Espagnol LV2', 2],
  ['SVT', 'SVT', 2],
  ['ENSSC', 'Enseignement scientifique', 2],
  ['EPS', 'EPS', 1],
];

/** Coefficients des sous-matières (français écrit et oral). */
const SOUS = { ECR: 2, ORA: 1 };

/** [matière, date, note, barème, coefficient, sous-matière] */
export const NOTES = [
  ['MATHS', '2026-09-18', 16.5, 20, 1],
  ['HGEO', '2026-09-22', 11, 20, 1],
  ['FRANC', '2026-09-25', 12, 20, 2, 'ECR'],
  ['ANGL', '2026-09-29', 17, 20, 1],
  ['PHYCH', '2026-09-30', 14, 20, 1],
  ['SVT', '2026-10-01', 8, 20, 1],
  ['MATHS', '2026-10-02', 13, 20, 2],
  ['ESP', '2026-10-06', 11, 20, 1],
  ['FRANC', '2026-10-09', 15, 20, 1, 'ORA'],
  ['EPS', '2026-10-10', 16, 20, 1],
  ['HGEO', '2026-10-13', 9.5, 20, 2],
  ['ENSSC', '2026-10-15', 13, 20, 1],
  ['MATHS', '2026-10-16', 9, 10, 0.5],
  ['ANGL', '2026-10-20', 15.5, 20, 1],
  ['PHYCH', '2026-10-21', 8.5, 20, 2],
  ['SVT', '2026-10-22', 11, 20, 1],
  ['FRANC', '2026-10-23', 10.5, 20, 2, 'ECR'],
  ['HGEO', '2026-11-03', 12, 20, 1],
  ['ESP', '2026-11-04', 12.5, 20, 1],
  ['MATHS', '2026-11-06', 15.5, 20, 2],
];

/** Résultats de la classe fictive. */
export const CLASSE = { min: 7.4, moyenne: 11.85, max: 16.9 };

const arrondi = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function ponderee(paires) {
  let somme = 0;
  let poids = 0;
  for (const [valeur, coef] of paires) {
    if (coef <= 0) continue;
    somme += valeur * coef;
    poids += coef;
  }
  return poids > 0 ? somme / poids : null;
}

function brute(code, notes) {
  const siennes = notes.filter((n) => n[0] === code);
  const moyenne = (liste) => ponderee(liste.map((n) => [(n[2] / n[3]) * 20, n[4]]));
  if (!siennes.some((n) => n[5])) return moyenne(siennes);
  const groupes = new Map();
  for (const n of siennes) {
    const cle = n[5] ?? '';
    groupes.set(cle, [...(groupes.get(cle) ?? []), n]);
  }
  return ponderee([...groupes].map(([cle, liste]) => [moyenne(liste), SOUS[cle] ?? 1]));
}

export function moyenneMatiere(code, notes = NOTES) {
  const m = brute(code, notes);
  return m == null ? null : arrondi(m);
}

/** Calculée sur les moyennes exactes des matières, arrondie une seule fois, à la fin. */
export function moyenneGenerale(notes = NOTES) {
  const m = ponderee(MATIERES.map(([code, , coef]) => [brute(code, notes), coef]).filter(([v]) => v != null));
  return m == null ? null : arrondi(m);
}

/** Moyenne générale après chaque jour de notes. */
export function historique(notes = NOTES) {
  const dates = [...new Set(notes.map((n) => n[1]))].sort();
  return dates.map((date) => ({ date, valeur: moyenneGenerale(notes.filter((n) => n[1] <= date)) }));
}

export function couleur(v) {
  if (v < 10) return '#E5484D';
  if (v < 12) return '#F76B15';
  if (v < 14) return '#FFC53D';
  return '#30A46C';
}

export const deuxDecimales = (v) => v.toFixed(2).replace('.', ',');
export const court = (v) => String(v).replace('.', ',');
export function ecart(d) {
  const s = deuxDecimales(Math.abs(d));
  return d > 0 ? `+${s}` : d < 0 ? `−${s}` : `±${s}`;
}
