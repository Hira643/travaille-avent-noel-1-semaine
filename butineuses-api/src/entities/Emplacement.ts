import { Check, Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from "typeorm";
import { Ruche } from "./Ruche";
import { Rucher } from "./Rucher";

@Entity("emplacement")
@Index("uq_emplacement_ouvert", ["num_ruche"], { unique: true, where: "date_fin IS NULL" })
@Check("ck_emplacement_dates", "date_fin >= date_debut")
export class Emplacement {
  @PrimaryColumn("integer")
  num_ruche!: number;

  @PrimaryColumn("varchar", { length: 10 })
  code_rucher!: string;

  @PrimaryColumn("date")
  date_debut!: string;

  @Column("date", { nullable: true })
  date_fin!: string | null;

  @ManyToOne(() => Ruche, item => item.emplacements, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "num_ruche" })
  ruche!: Relation<Ruche>;

  @ManyToOne(() => Rucher, item => item.emplacements, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "code_rucher" })
  rucher!: Relation<Rucher>;
}
