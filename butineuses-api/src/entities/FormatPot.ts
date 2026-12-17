import { Column, Entity, OneToMany, PrimaryColumn, type Relation } from "typeorm";
import { Vente } from "./Vente";

@Entity("format_pot")
export class FormatPot {
  @PrimaryColumn("varchar", { length: 5 })
  code_format!: string;

  @Column("integer")
  contenance_g!: number;

  @OneToMany(() => Vente, item => item.format)
  ventes!: Relation<Vente[]>;
}
