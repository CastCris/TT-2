import { AppDataSource } from "./data-source"
import { User } from "./entities/User"
//
import * as express from "express"
import { Database } from "./config/database"

AppDataSource.initialize().then(async () => {

    console.log("Inserting a new user into the database...")
    const user = new User()
    user.firstName = "Timber"
    user.lastName = "Saw"
    user.age = 25
    await AppDataSource.manager.save(user)
    console.log("Saved a new user with id: " + user.id)

    console.log("Loading users from the database...")
    const users = await AppDataSource.manager.find(User)
    console.log("Loaded users: ", users)

    console.log("Here you can setup and run express / fastify / any other framework.")
    // Express
    const app  : express.Application  = express();
    const port : number = 3000;
    //*
    app.get("/", (req, res) => {
        res.send("Hello World!");
    });

    app.listen(port, () => {
        console.log("AAA\n");
    });
   // */
}).catch(error => console.log(error))
