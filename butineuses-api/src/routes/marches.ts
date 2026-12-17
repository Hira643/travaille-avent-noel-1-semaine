import { Router } from "express";
import { db } from "../data-source";
import { Marche } from "../entities/Marche";
import { Variete } from "../entities/Variete";
import { FormatPot } from "../entities/FormatPot";
import { Vente } from "../entities/Vente";
import { date, decimal, entier, texte } from "../services/validation";

export const marches = Router();
const repo = db.getRepository(Marche);

marches.get("/", async (_req, res) => {
  res.json(await repo.find({ order: { date_marche: "DESC", num_marche: "ASC" } }));
});

marches.post("/", async (req, res) => {
  res.status(201).json(await repo.save({
    commune_marche: texte(req.body.commune_marche, "commune_marche", 50),
    date_marche: date(req.body.date_marche, "date_marche"),
  }));
});

marches.post("/:id/ventes", async (req, res) => {
  const b = req.body;
  const vente = {
    num_marche: entier(req.params.id, "num_marche"),
    code_variete: texte(b.code_variete, "code_variete", 5),
    code_format: texte(b.code_format, "code_format", 5),
    quantite: entier(b.quantite, "quantite"),
    prix_unitaire: decimal(b.prix_unitaire, "prix_unitaire", 3),
  };
  await repo.findOneByOrFail({ num_marche: vente.num_marche });
  await db.getRepository(FormatPot).findOneByOrFail({ code_format: vente.code_format });
  await db.getRepository(Variete).findOneByOrFail({ code_variete: vente.code_variete });
  await db.getRepository(Vente).insert(vente);
  res.status(201).json(vente);
});
