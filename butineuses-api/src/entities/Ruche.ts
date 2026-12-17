import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Visite } from "./Visite";
import { Recolte } from "./Recolte";
import { Emplacement } from "./Emplacement";
import { choixSQL, modeles } from "../valeurs";

@Entity("ruche")
@Check("ck_ruche_modele", choixSQL("modele", modeles))
export class Ruche {
  @PrimaryGeneratedColumn()
  num_ruche!: number;

  @Column("varchar", { length: 15 })
  modele!: string;

  @Column("date")
  date_installation!: string;

  @Column("smallint", { nullable: true })
  annee_reine!: number | null;

  @OneToMany(() => Visite, item => item.ruche)
  visites!: Relation<Visite[]>;

  @OneToMany(() => Recolte, item => item.ruche)
  recoltes!: Relation<Recolte[]>;

  @OneToMany(() => Emplacement, item => item.ruche)
  emplacements!: Relation<Emplacement[]>;
}
