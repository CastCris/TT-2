import { Entity, PrimaryGeneratedColumn, Column } from "typeorm"

@Entity()
export class Question
{
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    name: string

    @Column()
    opt_1: string

    @Column()
    opt_2: string

    @Column()
    opt_3: string

    @Column()
    hint: string

    @Column()
    error: string

    @Column()
    opt_correct: number

    @Column()
    quiz_id: number
}
