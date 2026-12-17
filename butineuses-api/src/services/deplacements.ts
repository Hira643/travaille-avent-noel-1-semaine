import { IsNull } from "typeorm";
import { db } from "../data-source";
import { Emplacement } from "../entities/Emplacement";
import { Ruche } from "../entities/Ruche";
import { Rucher } from "../entities/Rucher";
import { ErreurHttp } from "./validation";

export function deplacer(num_ruche: number, code_rucher: string, date_debut: string) {
  return db.transaction(async manager => {
    // Le verrou sur la ruche sérialise aussi deux demandes simultanées.
    const ruche = await manager.findOneOrFail(Ruche, {
      where: { num_ruche }, lock: { mode: "pessimistic_write" },
    });
    await manager.findOneByOrFail(Rucher, { code_rucher });
    if (date_debut < ruche.date_installation) {
      throw new ErreurHttp(400, "Le déplacement précède l’installation de la ruche.");
    }
    const precedent = await manager.findOneBy(Emplacement, { num_ruche, date_fin: IsNull() });
    if (precedent) {
      if (precedent.code_rucher === code_rucher) throw new ErreurHttp(409, "La ruche est déjà affectée à ce rucher.");
      if (date_debut <= precedent.date_debut) {
        throw new ErreurHttp(409, "Le déplacement doit suivre le début du dernier emplacement.");
      }
      precedent.date_fin = date_debut;
      await manager.save(precedent);
    }
    const emplacement = { num_ruche, code_rucher, date_debut, date_fin: null };
    await manager.insert(Emplacement, emplacement);
    return emplacement;
  });
}
