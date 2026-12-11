/*
 * Arquivo revisado pelo Claude para evitar possíveis erros lógicos não detectados
 * ao longo do desenvolvimento
 */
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
            // Em produção defina SESSION_SECRET (o valor abaixo é só para desenvolvimento)
            secret: process.env.SESSION_SECRET ?? "change-after-procution-to-a-evn-var",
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

    // Helpers
    const MSG_INVALID_QUIZ = "Put a valid quiz id"
    const MSG_NOT_STARTED  = "Você deve iniciar o quiz antes de pedir as questões"

    // "1" -> 1; "abc", "1.5", "-2", "" -> undefined
    const parseId = (value: unknown): number | undefined => {
        const n = Number(value)
        return Number.isInteger(n) && n > 0 ? n : undefined
    }

    const startSession = (req: express.Request, res: express.Response, quizId: number) => {
        req.session.regenerate((err) => {
            if(err){
                return res.status(500).json({
                    message: "Failed to create session"
                });
            }

            req.session.quiz = quizId;
            req.session.level = 1;
            req.session.hits = [];
            req.session.answered = false;
            return res.status(200).json({})
        });
    }

    // API(quiz)
    app.post("/api/quiz/init/:id", async (req, res) => {
        const id = parseId(req.params.id)
        if(id === undefined){
            return res.status(400).json({
                message: MSG_INVALID_QUIZ
            });
        }

        const orm_quiz = await Database.repoQuiz.findOneBy({ id })
        if(orm_quiz == null){
            return res.status(404).json({
                message: MSG_INVALID_QUIZ
            })
        }

        // Já existe esse quiz em andamento: mantém o progresso e responde.
        // (Antes, esse caso nunca respondia e a requisição ficava pendurada.)
        if(req.session.quiz === id && req.session.level){
            return res.status(200).json({})
        }

        return startSession(req, res, id)
    })

    app.post("/api/quiz/reset/:id", async (req, res) => {
        const id = parseId(req.params.id)
        if(id === undefined){
            return res.status(400).json({
                message: MSG_INVALID_QUIZ
            });
        }

        const orm_quiz = await Database.repoQuiz.findOneBy({ id })
        if(orm_quiz == null){
            return res.status(404).json({
                message: MSG_INVALID_QUIZ
            })
        }

        return startSession(req, res, id)
    });

    app.post("/api/quiz/question/get", async (req, res) => {
        const quiz : number | undefined = req.session.quiz
        const level : number | undefined = req.session.level
        if(!quiz || !level){
            return res.status(400).json({
                message: MSG_NOT_STARTED
            })
        }

        const orm_quiz = await Database.repoQuiz.findOneBy({
            id: quiz
        })
        const orm_question = await Database.getQuestionAt(quiz, level)
        if(orm_quiz == null || orm_question == null){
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
        const quiz : number | undefined = req.session.quiz
        const level : number | undefined = req.session.level
        if(!quiz || !level){
            return res.status(400).json({
                message: MSG_NOT_STARTED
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
        const orm_question = await Database.getQuestionAt(quiz, level)
        if(orm_quiz == null || orm_question == null){
            return res.status(400).json({
                message: "Você deve fazer uma questão válida"
            })
        }

        const orm_questionNext = await Database.getQuestionAt(quiz, level + 1)
        if(orm_questionNext == null){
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
        // req.body pode ser undefined (requisição sem JSON): não desestruturar direto
        const opt_mark = Number(req.body?.opt_mark)
        const quiz : number | undefined = req.session.quiz
        const level : number | undefined = req.session.level
        if(!quiz || !level){
            return res.status(400).json({
                message: MSG_NOT_STARTED
            })
        }

        // Cada pergunta só vale uma resposta (antes dava para somar acertos repetindo a requisição)
        if(req.session.answered){
            return res.status(400).json({
                message: "Você já respondeu esta questão"
            })
        }

        if(!Number.isInteger(opt_mark) || opt_mark < 1 || opt_mark > 3){
            return res.status(400).json({
                message: "Você deve escolher uma respota/questão válida"
            })
        }

        const orm_question = await Database.getQuestionAt(quiz, level)
        if(orm_question == null){
            return res.status(400).json({
                message: "Você deve fazer uma questão válida"
            })
        }
        const status = orm_question.opt_correct == opt_mark

        req.session.hits = [...(req.session.hits ?? []), status];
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

    // Rotas /api inexistentes respondem JSON (e não a página HTML de erro do Express)
    app.use("/api", (req, res) => {
        res.status(404).json({ message: "Not found" })
    })

    // Qualquer erro (JSON inválido, falha no banco...) vira uma resposta JSON em vez de derrubar a requisição
    app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
        if(res.headersSent){
            return next(err)
        }
        const status = Number(err?.status ?? err?.statusCode)
        const code = status >= 400 && status < 500 ? status : 500
        if(code === 500){
            console.error(err)
        }
        res.status(code).json({
            message: code === 500 ? "Erro interno do servidor" : "Requisição inválida"
        })
    })

    // Listen port
    const server = app.listen(port, (err?: Error) => {
        if(err){
            console.error("Failed to start server:", err)
            process.exit(1)
        }
        console.log(`Server initialized on port ${port}`)
    });

    // Encerra direito quando o Docker/terminal pede para parar
    const shutdown = () => {
        server.close(async () => {
            await AppDataSource.destroy()
            process.exit(0)
        })
        server.closeAllConnections()
    }
    process.on("SIGTERM", shutdown)
    process.on("SIGINT", shutdown)
}).catch(error => {
    // Falha ao iniciar (banco, seed...): mostra o erro e sai com código de erro
    console.error(error)
    process.exit(1)
})
