import { db } from "../data-source";
import { Variete } from "../entities/Variete";
import { Rucher } from "../entities/Rucher";
import { Recolte } from "../entities/Recolte";
import { Marche } from "../entities/Marche";

export function productionParVariete() {
  return db.getRepository(Variete).createQueryBuilder("v")
    .select("v.code_variete", "code_variete").addSelect("v.libelle", "libelle")
    .addSelect("COALESCE(SUM(r.poids_kg), 0)", "total_kg")
    .leftJoin("v.recoltes", "r").groupBy("v.code_variete").addGroupBy("v.libelle")
    .orderBy("v.code_variete", "ASC");
}

export function productionParRucher() {
  return db.getRepository(Rucher).createQueryBuilder("a")
    .select("a.code_rucher", "code_rucher").addSelect("a.nom_rucher", "nom_rucher")
    .addSelect("COALESCE(SUM(r.poids_kg), 0)", "total_kg")
    .leftJoin("a.emplacements", "e")
    .leftJoin(Recolte, "r", "r.num_ruche = e.num_ruche AND r.date_recolte >= e.date_debut " +
      "AND (e.date_fin IS NULL OR r.date_recolte < e.date_fin)")
    .groupBy("a.code_rucher").addGroupBy("a.nom_rucher").orderBy("a.code_rucher", "ASC");
}

export function ventesParMarche() {
  return db.getRepository(Marche).createQueryBuilder("m")
    .select("m.num_marche", "num_marche").addSelect("m.commune_marche", "commune_marche")
    .addSelect("COALESCE(SUM(v.quantite), 0)", "nombre_pots")
    .addSelect("COALESCE(SUM(v.quantite * v.prix_unitaire), 0)", "chiffre_affaires")
    .leftJoin("m.ventes", "v").groupBy("m.num_marche").addGroupBy("m.commune_marche")
    .orderBy("m.num_marche", "ASC");
}
