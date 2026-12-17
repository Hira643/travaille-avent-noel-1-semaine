// Hypothèses du jeu d’exercice, à aligner sur les listes du cours si disponibles.
export const typesEmplacement = ["rural", "urbain", "forestier"] as const;
export const modeles = ["Dadant", "Langstroth", "Warré"] as const;
export const couleurs = ["clair", "ambré", "foncé"] as const;

export function choixSQL(colonne: string, valeurs: readonly string[]) {
  return `${colonne} IN (${valeurs.map(v => "'" + v.replace(/'/g, "''") + "'").join(", ")})`;
}
