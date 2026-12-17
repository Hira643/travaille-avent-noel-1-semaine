import "reflect-metadata";
import "dotenv/config";
import { DataSource } from "typeorm";
import { Apiculteur } from "./entities/Apiculteur";
import { Rucher } from "./entities/Rucher";
import { Ruche } from "./entities/Ruche";
import { Variete } from "./entities/Variete";
import { Visite } from "./entities/Visite";
import { Emplacement } from "./entities/Emplacement";
import { Recolte } from "./entities/Recolte";
import { Marche } from "./entities/Marche";
import { FormatPot } from "./entities/FormatPot";
import { Vente } from "./entities/Vente";

function variable(nom: string): string {
  const valeur = process.env[nom];
  if (!valeur) throw new Error(`Variable ${nom} manquante. Vérifiez le fichier .env.`);
  return valeur;
}

export const db = new DataSource({
  type: "postgres",
  host: variable("DB_HOST"),
  port: Number(variable("DB_PORT")),
  username: variable("DB_USER"),
  password: variable("DB_PASSWORD"),
  database: variable("DB_NAME"),
  synchronize: process.env.DB_SYNCHRONIZE === "true",
  entities: [Apiculteur, Rucher, Ruche, Variete, Visite, Emplacement, Recolte, Marche, FormatPot, Vente],
  migrations: [__dirname + "/migrations/*.{ts,js}"],
});
