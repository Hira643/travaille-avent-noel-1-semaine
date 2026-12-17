import { Router } from "express";
import { productionParRucher, productionParVariete, ventesParMarche } from "../services/statistiques";

export const stats = Router();
stats.get("/production-par-variete", async (_req, res) => {
  res.json(await productionParVariete().getRawMany());
});
stats.get("/production-par-rucher", async (_req, res) => {
  res.json(await productionParRucher().getRawMany());
});
stats.get("/ventes-par-marche", async (_req, res) => {
  res.json(await ventesParMarche().getRawMany());
});
