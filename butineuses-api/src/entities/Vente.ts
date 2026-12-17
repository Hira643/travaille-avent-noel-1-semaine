import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from "typeorm";
import { Marche } from "./Marche";
import { Variete } from "./Variete";
import { FormatPot } from "./FormatPot";

@Entity("vente")
@Check("ck_vente_quantite", "quantite > 0")
@Check("ck_vente_prix", "prix_unitaire > 0")
export class Vente {
  @PrimaryColumn("integer")
  num_marche!: number;

  @PrimaryColumn("varchar", { length: 5 })
  code_variete!: string;

  @PrimaryColumn("varchar", { length: 5 })
  code_format!: string;

  @Column("integer")
  quantite!: number;

  @Column("decimal", { precision: 5, scale: 2 })
  prix_unitaire!: string;

  @ManyToOne(() => Marche, item => item.ventes, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "num_marche" })
  marche!: Relation<Marche>;

  @ManyToOne(() => Variete, item => item.ventes, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "code_variete" })
  variete!: Relation<Variete>;

  @ManyToOne(() => FormatPot, item => item.ventes, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "code_format" })
  format!: Relation<FormatPot>;
}
