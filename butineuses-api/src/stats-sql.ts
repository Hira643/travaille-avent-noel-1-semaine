import { db } from "./data-source";
import { productionParRucher, productionParVariete, ventesParMarche } from "./services/statistiques";

async function afficherSQL() {
  await db.initialize();
  try {
    for (const requete of [productionParVariete, productionParRucher, ventesParMarche]) {
      console.log(requete().getSql() + ";");
    }
  } finally { await db.destroy(); }
}
afficherSQL().catch(err => { console.error(err); process.exitCode = 1; });
