import { AppDataSource } from "./data-source"
//
import { Database } from "./config/database"
import * as express from "express"
import * as path from "path"
import * as cookieParser from "cookie-parser"
//
import { Question, Quiz } from "./entities/entities"

const cookieOptions = {
    path: "/",
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 1000,
}

AppDataSource.initialize().then(async () => {
    await Database.init()

    // Express
    const app  : express.Application  = express();
    const port : number = 3000;


    app.use(express.json())
    app.use(cookieParser())
    app.use(express.static(path.join(__dirname, "./static")));

    //
    app.get("/", (req, res) => {
        res.sendFile(path.join(__dirname, "./static/html/index.html"));
    });

    // API(quiz)
    app.post("/api/quiz/init/:id", async (req, res) => {
        const { id } = req.params
        const quiz : number | undefined = req.cookies.quiz ?? undefined
        const level : number | undefined = req.cookies.level ?? undefined

        if(id == undefined){
            return res.status(200).json({
                message: "Put a valid quiz id"
            });
        }

        const orm_quiz = await Database.repoQuiz.findOneBy({
            id: quiz
        })
        if(orm_quiz == undefined){
            return res.status(200).json({
                message: "Put a valid quiz id"
            })
        }

        if(quiz == undefined){
            res.cookie("quiz", id, cookieOptions)

            res.cookie("level", 1, cookieOptions)
        }

        return res.status(200).json({})
    })

    app.post("/api/quiz/reset/:id", async (req, res) => {
        const { id } = req.params
        const quiz : number | undefined = req.cookies.quiz ?? undefined
        const level : number | undefined = req.cookies.level ?? undefined

        if(id == undefined){
            return res.status(200).json({
                message: "Put a valid quiz id"
            });
        }

        const orm_quiz = await Database.repoQuiz.findOneBy({
            id: quiz
        })
        if(orm_quiz == undefined){
            return res.status(200).json({
                message: "Put a valid quiz id"
            })
        }

        res.cookie("quiz", id, cookieOptions)
        res.cookie("level", 1, cookieOptions)
        return res.status(200).json({})
    });

    app.post("/api/quiz/question/get", async (req, res) => {
        const quiz : number = req.cookies.quiz
        const level : number | undefined = req.cookies.level
        if(!quiz || !level){
            return res.status(400).json({
                message: "Você deve iniciar o quiz antes de pedir as questões"
            })
        }

        const orm_quiz = await Database.repoQuiz.findOneBy({
            id: quiz
        })

        const orm_question = await Database.repoQuestion.findOneBy({
            id: level,
            quiz_id: quiz
        });
        if(orm_question == undefined){
            return res.status(400).json({
                message: "Você deve fazer uma questão válida"
            })
        }

        return res.status(200).json({
            title: orm_quiz.title,
            context: orm_quiz.content,
            question: orm_question.name,
            opts: [
                orm_question.opt_1,
                orm_question.opt_2,
                orm_question.opt_3
            ]
        });
    })

    app.post("/api/quiz/question/get/next", async (req, res) => {
        const quiz : number = parseInt(req.cookies.quiz)
        const level : number | undefined = parseInt(req.cookies.level)
        if(!quiz || !level){
            return res.status(400).json({
                message: "Você deve iniciar o quiz antes de pedir as questões"
            })
        }

        const orm_quiz = await Database.repoQuiz.findOneBy({
            id: quiz
        })
        const orm_question = await Database.repoQuestion.findOneBy({
            id: level,
            quiz_id: quiz
        });
        if(orm_question == undefined){
            return res.status(400).json({
                message: "Você deve fazer uma questão válida"
            })
        }

        console.log(res.cookie);
        const orm_questionNext = await Database.repoQuestion.findOneBy({
            id: level + 1,
            quiz_id: quiz,
        });
        if(orm_questionNext == undefined){
            return res.status(200).json({
                message: "Parabéns! Você completou o quiz!",
                finished: 1
            });
        }

        res.cookie("level", level + 1, cookieOptions);
        return res.status(200).json({
            title: orm_quiz.title,
            context: orm_quiz.content,
            question: orm_questionNext.name,
            opts: [
                orm_questionNext.opt_1,
                orm_questionNext.opt_2,
                orm_questionNext.opt_3
            ],
            finished: 0
        });
    });

    app.post("/api/quiz/question/check", async (req, res) => {
        const { opt_mark } = req.body
        const quiz : number = req.cookies.quiz
        const level : number | undefined = req.cookies.level
        if(!quiz || !level || opt_mark < 1 || opt_mark > 3){
            return res.status(400).json({
                message: "Você deve escolher uma respota/questão válida"
            })
        }

        const orm_question = await Database.repoQuestion.findOneBy({
                id: level,
                quiz_id: quiz
        });
        const status = orm_question.opt_correct == opt_mark
        return res.status(200).json({
            status: status,
            message: status? orm_question.hint: orm_question.error,
        });
    });

    // Listen port
    app.listen(port, () => {
        console.log("Sever initialized\n");
    });
}).catch(error => console.log(error))
