import { Entity, PrimaryGenerateColumn, Column } from "typeorm"

@Entity()
export class Quiz
{
    @PrimaryGeneratedColumn()
    id: number
}
