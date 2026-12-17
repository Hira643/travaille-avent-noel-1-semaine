import { Router } from "express";
import { db } from "../data-source";
import { Apiculteur } from "../entities/Apiculteur";
import { date, entier, ErreurHttp, texte } from "../services/validation";

export const apiculteurs = Router();
const repo = db.getRepository(Apiculteur);

function coordonnees(body: Record<string, unknown>) {
  return {
    nom: texte(body.nom, "nom", 50),
    prenom: texte(body.prenom, "prenom", 50),
    telephone: body.telephone == null ? null : texte(body.telephone, "telephone", 15),
    date_adhesion: date(body.date_adhesion, "date_adhesion"),
  };
}

apiculteurs.get("/", async (_req, res) => {
  res.json(await repo.find({ relations: { ruchers: true }, order: { num_adherent: "ASC" } }));
});

apiculteurs.get("/:id", async (req, res) => {
  const num_adherent = entier(req.params.id, "num_adherent");
  res.json(await repo.findOneOrFail({ where: { num_adherent }, relations: { ruchers: true } }));
});

apiculteurs.post("/", async (req, res) => {
  res.status(201).json(await repo.save(coordonnees(req.body)));
});

apiculteurs.put("/:id", async (req, res) => {
  const num_adherent = entier(req.params.id, "num_adherent");
  const donnees = coordonnees(req.body);
  const resultat = await repo.update({ num_adherent }, donnees);
  if (!resultat.affected) throw new ErreurHttp(404, "Apiculteur introuvable.");
  res.json({ num_adherent, ...donnees });
});

apiculteurs.delete("/:id", async (req, res) => {
  const resultat = await repo.delete(entier(req.params.id, "num_adherent"));
  if (!resultat.affected) throw new ErreurHttp(404, "Apiculteur introuvable.");
  res.sendStatus(204);
});
