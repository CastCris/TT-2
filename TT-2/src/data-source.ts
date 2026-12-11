/*
 * Arquivo revisado e melhorado pelo Claude para evitar possíveis erros lógicos não detectados
 * ao longo do desenvolvimento
 */
import "reflect-metadata"
import { DataSource } from "typeorm"
import { Question, Quiz } from "./entities/entities"

export const AppDataSource = new DataSource({
    type: "better-sqlite3",
    database: process.env.DB_PATH ?? "database.sqlite",
    synchronize: true,
    // Apaga e recria as tabelas a cada start. Para manter os dados: DB_RESET=false
    dropSchema: process.env.DB_RESET !== "false",
    logging: false,
    entities: [Question, Quiz],
    migrations: [],
    subscribers: [],

})
