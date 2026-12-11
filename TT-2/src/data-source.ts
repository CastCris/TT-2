import "reflect-metadata"
import { DataSource } from "typeorm"
import { Question, Quiz } from "./entities/entities"

export const AppDataSource = new DataSource({
    type: "better-sqlite3",
    database: "database.sqlite",
    synchronize: true,
    dropSchema: true,
    logging: false,
    entities: [Question, Quiz],
    migrations: [],
    subscribers: [],

    invalidWhereValuesBehavior: {
        null: "ignore",
        undefined: "ignore",
    },
})
