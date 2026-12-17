import { Router } from "express";
import { db } from "../data-source";
import { Variete } from "../entities/Variete";

export const varietes = Router();
varietes.get("/", async (_req, res) => {
  res.json(await db.getRepository(Variete).find({ order: { code_variete: "ASC" } }));
});
