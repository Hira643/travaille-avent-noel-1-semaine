import { db } from "./data-source";
import { Variete } from "./entities/Variete";
import { FormatPot } from "./entities/FormatPot";

async function charger() {
  await db.initialize();
  try {
    await db.transaction(async manager => {
      await manager.createQueryBuilder().insert().into(Variete).values([
        { code_variete: "ACA", libelle: "Acacia", couleur: "clair" },
        { code_variete: "CHA", libelle: "Châtaignier", couleur: "foncé" },
        { code_variete: "TIL", libelle: "Tilleul", couleur: "ambré" },
      ]).orIgnore().execute();
      await manager.createQueryBuilder().insert().into(FormatPot).values([
        { code_format: "P250", contenance_g: 250 },
        { code_format: "P500", contenance_g: 500 },
      ]).orIgnore().execute();
    });
    console.log("Variétés de miel et formats de pots disponibles.");
  } finally { await db.destroy(); }
}
charger().catch(err => { console.error(err); process.exitCode = 1; });
