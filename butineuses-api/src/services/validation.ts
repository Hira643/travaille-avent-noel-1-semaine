export class ErreurHttp extends Error {
  constructor(public statut: number, message: string) { super(message); }
}

export function texte(valeur: unknown, champ: string, longueur?: number): string {
  if (typeof valeur !== "string" || !valeur.trim()) {
    throw new ErreurHttp(400, `${champ} doit être une chaîne non vide.`);
  }
  const resultat = valeur.trim();
  if (longueur && Array.from(resultat).length > longueur) {
    throw new ErreurHttp(400, `${champ} est limité à ${longueur} caractères.`);
  }
  return resultat;
}

export function entier(valeur: unknown, champ: string, max = 2147483647): number {
  if (typeof valeur === "string" && /^\d+$/.test(valeur)) valeur = Number(valeur);
  if (typeof valeur !== "number" || !Number.isInteger(valeur) || valeur <= 0 || valeur > max) {
    throw new ErreurHttp(400, `${champ} doit être un entier entre 1 et ${max}.`);
  }
  return valeur;
}

export function decimal(valeur: unknown, champ: string, chiffresEntiers: number): string {
  const format = new RegExp(`^\\d{1,${chiffresEntiers}}(?:\\.\\d{1,2})?$`);
  if ((typeof valeur !== "string" && typeof valeur !== "number") ||
      !format.test(String(valeur)) || Number(valeur) <= 0) {
    throw new ErreurHttp(400, `${champ} doit être positif, avec au plus ${chiffresEntiers} chiffres avant la virgule et deux décimales.`);
  }
  return String(valeur);
}

export function date(valeur: unknown, champ: string): string {
  if (typeof valeur === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valeur) && !valeur.startsWith("0000")) {
    const instant = new Date(valeur + "T00:00:00Z");
    if (Number.isFinite(instant.getTime()) && instant.toISOString().slice(0, 10) === valeur) return valeur;
  }
  throw new ErreurHttp(400, `${champ} doit être une date valide au format AAAA-MM-JJ.`);
}

export function choix(valeur: unknown, champ: string, valeurs: readonly string[]): string {
  if (typeof valeur !== "string" || !valeurs.includes(valeur)) {
    throw new ErreurHttp(400, `${champ} doit être l’une des valeurs suivantes : ${valeurs.join(", ")}.`);
  }
  return valeur;
}
