import { Router } from "express";
import { db } from "../data-source";
import { Rucher } from "../entities/Rucher";
import { Ruche } from "../entities/Ruche";
import { Apiculteur } from "../entities/Apiculteur";
import { choix, entier, texte } from "../services/validation";
import { typesEmplacement } from "../valeurs";

export const ruchers = Router();
const repo = db.getRepository(Rucher);

ruchers.get("/", async (_req, res) => {
  res.json(await repo.find({ relations: { responsable: true }, order: { code_rucher: "ASC" } }));
});

ruchers.post("/", async (req, res) => {
  const b = req.body;
  const donnees = {
    code_rucher: texte(b.code_rucher, "code_rucher", 10),
    nom_rucher: texte(b.nom_rucher, "nom_rucher", 50),
    commune: texte(b.commune, "commune", 50),
    type_emplacement: choix(b.type_emplacement, "type_emplacement", typesEmplacement),
    num_adherent: entier(b.num_adherent, "num_adherent"),
  };
  await db.getRepository(Apiculteur).findOneByOrFail({ num_adherent: donnees.num_adherent });
  await repo.insert(donnees);
  res.status(201).json(donnees);
});

ruchers.get("/:code/ruches", async (req, res) => {
  const code = texte(req.params.code, "code_rucher", 10);
  await repo.findOneByOrFail({ code_rucher: code });
  res.json(await db.getRepository(Ruche).createQueryBuilder("r")
    .innerJoin("r.emplacements", "e")
    .where("e.code_rucher = :code", { code })
    .andWhere("e.date_debut <= CURRENT_DATE AND (e.date_fin IS NULL OR CURRENT_DATE < e.date_fin)")
    .orderBy("r.num_ruche", "ASC").getMany());
});
