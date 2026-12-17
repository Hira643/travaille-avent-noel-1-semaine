import express, { type ErrorRequestHandler } from "express";
import { EntityNotFoundError, QueryFailedError } from "typeorm";
import { apiculteurs } from "./routes/apiculteurs";
import { ruchers } from "./routes/ruchers";
import { ruches } from "./routes/ruches";
import { varietes } from "./routes/varietes";
import { recoltes } from "./routes/recoltes";
import { marches } from "./routes/marches";
import { stats } from "./routes/stats";
import { ErreurHttp } from "./services/validation";

export const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  if (["POST", "PUT"].includes(req.method) &&
      (!req.body || typeof req.body !== "object" || Array.isArray(req.body))) {
    throw new ErreurHttp(400, "Un objet JSON est attendu dans le corps de la requête.");
  }
  next();
});
app.use("/apiculteurs", apiculteurs);
app.use("/ruchers", ruchers);
app.use("/ruches", ruches);
app.use("/varietes", varietes);
app.use("/recoltes", recoltes);
app.use("/marches", marches);
app.use("/stats", stats);
app.use((_req, res) => { res.status(404).json({ erreur: "Route introuvable." }); });

const erreurs: ErrorRequestHandler = (err, req, res, _next) => {
  let statut = 500;
  let message = "Erreur interne du serveur.";
  if (err instanceof ErreurHttp) {
    statut = err.statut;
    message = err.message;
  } else if (err instanceof EntityNotFoundError) {
    statut = 404;
    message = `Ressource introuvable (${typeof err.entityClass === "function" ? err.entityClass.name : "référence"}).`;
  } else if (err.type === "entity.parse.failed") {
    statut = 400;
    message = "Le corps de la requête contient du JSON invalide.";
  } else if (err instanceof QueryFailedError) {
    const code = err.driverError.code;
    if (code === "23505") {
      statut = 409;
      message = req.path.endsWith("/visites") ? "Cette visite existe déjà pour cet apiculteur, cette ruche et cette date." :
        "Un enregistrement avec cette clé existe déjà.";
    } else if (code === "23503" || code === "23001") {
      statut = req.method === "DELETE" ? 409 : 404;
      message = req.method === "DELETE" ? "Cet apiculteur est encore lié à un rucher ou à une visite." :
        "La ressource référencée est introuvable.";
    } else if (["23514", "23502", "22001", "22003"].includes(code)) {
      statut = 400;
      message = "Une valeur ne respecte pas les contraintes de la table.";
    }
  }
  if (statut === 500) console.error(err);
  res.status(statut).json({ erreur: message });
};
app.use(erreurs);
