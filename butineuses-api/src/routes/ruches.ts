import { Router } from "express";
import { db } from "../data-source";
import { Apiculteur } from "../entities/Apiculteur";
import { Emplacement } from "../entities/Emplacement";
import { Ruche } from "../entities/Ruche";
import { Rucher } from "../entities/Rucher";
import { Visite } from "../entities/Visite";
import { deplacer } from "../services/deplacements";
import { choix, date, entier, texte } from "../services/validation";
import { modeles } from "../valeurs";

export const ruches = Router();
const repo = db.getRepository(Ruche);

ruches.post("/", async (req, res) => {
  const b = req.body;
  const code_rucher = texte(b.code_rucher, "code_rucher", 10);
  const donnees = {
    modele: choix(b.modele, "modele", modeles),
    date_installation: date(b.date_installation, "date_installation"),
    annee_reine: b.annee_reine == null ? null : entier(b.annee_reine, "annee_reine", 32767),
  };
  const ruche = await db.transaction(async manager => {
    await manager.findOneByOrFail(Rucher, { code_rucher });
    const nouvelle = await manager.save(Ruche, donnees);
    await manager.insert(Emplacement, {
      num_ruche: nouvelle.num_ruche, code_rucher, date_debut: donnees.date_installation, date_fin: null,
    });
    return nouvelle;
  });
  res.status(201).json(ruche);
});

ruches.get("/:id", async (req, res) => {
  res.json(await repo.findOneByOrFail({ num_ruche: entier(req.params.id, "num_ruche") }));
});

ruches.post("/:id/visites", async (req, res) => {
  const num_ruche = entier(req.params.id, "num_ruche");
  const b = req.body;
  const visite = {
    num_ruche, num_adherent: entier(b.num_adherent, "num_adherent"),
    date_visite: date(b.date_visite, "date_visite"),
    observations: b.observations == null ? null : texte(b.observations, "observations"),
  };
  await repo.findOneByOrFail({ num_ruche });
  await db.getRepository(Apiculteur).findOneByOrFail({ num_adherent: visite.num_adherent });
  await db.getRepository(Visite).insert(visite);
  res.status(201).json(visite);
});

ruches.get("/:id/visites", async (req, res) => {
  const num_ruche = entier(req.params.id, "num_ruche");
  await repo.findOneByOrFail({ num_ruche });
  res.json(await db.getRepository(Visite).find({
    where: { num_ruche }, order: { date_visite: "DESC", num_adherent: "ASC" },
  }));
});

ruches.post("/:id/deplacements", async (req, res) => {
  const emplacement = await deplacer(entier(req.params.id, "num_ruche"),
    texte(req.body.code_rucher, "code_rucher", 10), date(req.body.date_debut, "date_debut"));
  res.status(201).json(emplacement);
});

ruches.get("/:id/emplacements", async (req, res) => {
  const num_ruche = entier(req.params.id, "num_ruche");
  await repo.findOneByOrFail({ num_ruche });
  res.json(await db.getRepository(Emplacement).find({
    where: { num_ruche }, order: { date_debut: "DESC" },
  }));
});
