import { AppDataSource } from "./data-source"
//
import { Database } from "./config/database"
import * as express from "express"
import * as path from "path"
import * as cookieParser from "cookie-parser"
import * as session from "express-session"
//
import { Question, Quiz } from "./entities/entities"

const cookieOptionsInsecure = {
    path: "/",
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 1000,
}
const isProd = true

AppDataSource.initialize().then(async () => {
    await Database.init()

    // Express
    const app  : express.Application  = express();
    const port : number = 3000;

    // Just for production
    if(isProd){
        app.set("trust proxy", 1);
    }

    app.use(express.json())
    app.use(cookieParser())
    app.use(express.static(path.join(__dirname, "./static")));
    app.use(
        session({
            name: "sid",
            secret: "change-after-procution-to-a-evn-var",
            resave: false,
            saveUninitialized: false,
            cookie: {
                path: "/",
                httpOnly: true,
                maxAge: 60 * 60 * 24 * 1000,
            },
        })
    )

    //
    app.get("/", (req, res) => {
        res.sendFile(path.join(__dirname, "./static/html/index.html"));
    });

    // API(quiz)
    app.post("/api/quiz/init/:id", async (req, res) => {
        const { id } = req.params
        const quiz : number | undefined = req.session.quiz
        const level : number | undefined = req.session.level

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
            req.session.regenerate((err) => {
                if(err){
                    return res.status(500).json({
                        message: "Failed to create session"
                    });
                }

                req.session.quiz = parseInt(id);
                req.session.level = 1;
                req.session.hits = [];
                req.session.answered = false;
                return res.status(200).json({})
            });
        }
    })

    app.post("/api/quiz/reset/:id", async (req, res) => {
        const { id } = req.params
        const quiz : number | undefined = req.session.quiz
        const level : number | undefined = req.session.level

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

        req.session.regenerate((err) => {
            if(err){
                return res.status(500).json({
                    message: "Failed to create session"
                });
            }

            req.session.quiz = parseInt(id);
            req.session.level = 1;
            req.session.hits = [];
            req.session.answered = false;
            return res.status(200).json({})
        });
    });

    app.post("/api/quiz/question/get", async (req, res) => {
        const quiz : number = req.session.quiz
        const level : number | undefined = req.session.level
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
            ],
            img_path: orm_quiz.img_path,
            img_alt: orm_quiz.img_alt,
        });
    })

    app.post("/api/quiz/question/get/next", async (req, res) => {
        const quiz : number = req.session.quiz
        const level : number | undefined = req.session.level
        if(!quiz || !level){
            return res.status(400).json({
                message: "Você deve iniciar o quiz antes de pedir as questões"
            })
        }

        if(!req.session.answered){
            return res.status(400).json({
                message: "Você deve responder à questão primeiro"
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

        req.session.level = level + 1;
        req.session.answered = false;
        return res.status(200).json({
            title: orm_quiz.title,
            context: orm_quiz.content,
            question: orm_questionNext.name,
            opts: [
                orm_questionNext.opt_1,
                orm_questionNext.opt_2,
                orm_questionNext.opt_3
            ],
            img_path: orm_quiz.img_path,
            img_alt: orm_quiz.img_alt,
            finished: 0
        });
    });

    app.post("/api/quiz/question/check", async (req, res) => {
        const { opt_mark } = req.body
        const quiz : number = req.session.quiz
        const level : number | undefined = req.session.level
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

        req.session.hits.push(status);
        req.session.answered = true;
        return res.status(200).json({
            status: status,
            message: status? orm_question.hint: orm_question.error,
        });
    });

    app.post("/api/quiz/user/infos/get", async (req, res) => {
        return res.status(200).json({
            quiz:     req.session.quiz,
            level:    req.session.level,
            hits:     req.session.hits,
            answered: req.session.answered,
        })
    });

    // Listen port
    app.listen(port, () => {
        console.log("Sever initialized\n");
    });
}).catch(error => console.log(error))
