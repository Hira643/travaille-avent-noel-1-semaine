import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Rucher } from "./Rucher";
import { Visite } from "./Visite";

@Entity("apiculteur")
export class Apiculteur {
  @PrimaryGeneratedColumn()
  num_adherent!: number;

  @Column("varchar", { length: 50 })
  nom!: string;

  @Column("varchar", { length: 50 })
  prenom!: string;

  @Column("varchar", { length: 15, nullable: true })
  telephone!: string | null;

  @Column("date")
  date_adhesion!: string;

  @OneToMany(() => Rucher, item => item.responsable)
  ruchers!: Relation<Rucher[]>;

  @OneToMany(() => Visite, item => item.apiculteur)
  visites!: Relation<Visite[]>;
}
