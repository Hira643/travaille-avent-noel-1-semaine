import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Vente } from "./Vente";

@Entity("marche")
export class Marche {
  @PrimaryGeneratedColumn()
  num_marche!: number;

  @Column("varchar", { length: 50 })
  commune_marche!: string;

  @Column("date")
  date_marche!: string;

  @OneToMany(() => Vente, item => item.marche)
  ventes!: Relation<Vente[]>;
}
