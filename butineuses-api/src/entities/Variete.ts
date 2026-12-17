import { Check, Column, Entity, OneToMany, PrimaryColumn, type Relation } from "typeorm";
import { Recolte } from "./Recolte";
import { Vente } from "./Vente";
import { choixSQL, couleurs } from "../valeurs";

@Entity("variete")
@Check("ck_variete_couleur", choixSQL("couleur", couleurs))
export class Variete {
  @PrimaryColumn("varchar", { length: 5 })
  code_variete!: string;

  @Column("varchar", { length: 30 })
  libelle!: string;

  @Column("varchar", { length: 10, nullable: true })
  couleur!: string | null;

  @OneToMany(() => Recolte, item => item.variete)
  recoltes!: Relation<Recolte[]>;

  @OneToMany(() => Vente, item => item.variete)
  ventes!: Relation<Vente[]>;
}
