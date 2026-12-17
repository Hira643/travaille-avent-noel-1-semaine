import { Router } from "express";
import { db } from "../data-source";
import { Recolte } from "../entities/Recolte";
import { Ruche } from "../entities/Ruche";
import { Variete } from "../entities/Variete";
import { date, decimal, entier, ErreurHttp, texte } from "../services/validation";

export const recoltes = Router();
const repo = db.getRepository(Recolte);

recoltes.post("/", async (req, res) => {
  const b = req.body;
  const donnees = {
    num_ruche: entier(b.num_ruche, "num_ruche"),
    code_variete: texte(b.code_variete, "code_variete", 5),
    date_recolte: date(b.date_recolte, "date_recolte"),
    poids_kg: decimal(b.poids_kg, "poids_kg", 4),
  };
  const ruche = await db.getRepository(Ruche).findOneByOrFail({ num_ruche: donnees.num_ruche });
  if (donnees.date_recolte < ruche.date_installation) {
    throw new ErreurHttp(400, "La récolte précède l’installation de la ruche.");
  }
  await db.getRepository(Variete).findOneByOrFail({ code_variete: donnees.code_variete });
  res.status(201).json(await repo.save(donnees));
});

recoltes.get("/", async (req, res) => {
  const { varieteId, du, au } = req.query;
  const q = repo.createQueryBuilder("r");
  const debut = du === undefined || du === "" ? undefined : date(du, "du");
  const fin = au === undefined || au === "" ? undefined : date(au, "au");
  if (debut && fin && debut > fin) throw new ErreurHttp(400, "La date du doit précéder ou égaler la date au.");
  if (debut) q.andWhere("r.date_recolte >= :debut", { debut });
  if (fin) q.andWhere("r.date_recolte <= :fin", { fin });
  if (varieteId !== undefined && varieteId !== "") {
    q.andWhere("r.code_variete = :code", { code: texte(varieteId, "varieteId", 5) });
  }
  res.json(await q.orderBy("r.date_recolte", "DESC").addOrderBy("r.num_recolte", "DESC").getMany());
});
