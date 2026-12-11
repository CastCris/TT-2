import { Entity, PrimaryGeneratedColumn, Column } from "typeorm"

@Entity()
export class Quiz
{
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    title: string

    @Column()
    content: string

    @Column()
    img_path: string

    @Column()
    img_alt: string
}
