import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Ruche } from "./Ruche";
import { Variete } from "./Variete";

@Entity("recolte")
@Check("ck_recolte_poids", "poids_kg > 0")
export class Recolte {
  @PrimaryGeneratedColumn()
  num_recolte!: number;

  @Column("date")
  date_recolte!: string;

  @Column("decimal", { precision: 6, scale: 2 })
  poids_kg!: string;

  @Column("integer")
  num_ruche!: number;

  @Column("varchar", { length: 5 })
  code_variete!: string;

  @ManyToOne(() => Ruche, item => item.recoltes, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "num_ruche" })
  ruche!: Relation<Ruche>;

  @ManyToOne(() => Variete, item => item.recoltes, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "code_variete" })
  variete!: Relation<Variete>;
}
