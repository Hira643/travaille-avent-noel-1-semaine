import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from "typeorm";
import { Apiculteur } from "./Apiculteur";
import { Ruche } from "./Ruche";

@Entity("visite")
export class Visite {
  @PrimaryColumn("integer")
  num_adherent!: number;

  @PrimaryColumn("integer")
  num_ruche!: number;

  @PrimaryColumn("date")
  date_visite!: string;

  @Column("text", { nullable: true })
  observations!: string | null;

  @ManyToOne(() => Apiculteur, item => item.visites, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "num_adherent" })
  apiculteur!: Relation<Apiculteur>;

  @ManyToOne(() => Ruche, item => item.visites, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "num_ruche" })
  ruche!: Relation<Ruche>;
}
