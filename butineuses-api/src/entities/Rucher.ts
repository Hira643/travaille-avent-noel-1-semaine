import { Check, Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, type Relation } from "typeorm";
import { Apiculteur } from "./Apiculteur";
import { Emplacement } from "./Emplacement";
import { choixSQL, typesEmplacement } from "../valeurs";

@Entity("rucher")
@Check("ck_rucher_type", choixSQL("type_emplacement", typesEmplacement))
export class Rucher {
  @PrimaryColumn("varchar", { length: 10 })
  code_rucher!: string;

  @Column("varchar", { length: 50 })
  nom_rucher!: string;

  @Column("varchar", { length: 50 })
  commune!: string;

  @Column("varchar", { length: 10 })
  type_emplacement!: string;

  @Column("integer")
  num_adherent!: number;

  @ManyToOne(() => Apiculteur, item => item.ruchers, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "num_adherent" })
  responsable!: Relation<Apiculteur>;

  @OneToMany(() => Emplacement, item => item.rucher)
  emplacements!: Relation<Emplacement[]>;
}
