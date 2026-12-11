/*
 * Arquivo revisado e melhorado pelo Claude para evitar possíveis erros lógicos não detectados
 * ao longo do desenvolvimento
 */
import { Repository } from "typeorm"
import { AppDataSource } from "../data-source"
import { Question, Quiz } from "../entities/entities"

export class Database {
    public static repoQuiz: Repository<Quiz>;
    public static repoQuestion: Repository<Question>;

    static async init() : Promise<void> {
        console.log("Creating repos...");
        this.repoQuiz     = AppDataSource.getRepository(Quiz);
        this.repoQuestion = AppDataSource.getRepository(Question);

        // Não insere de novo se o banco já tem dados (evita quiz/perguntas duplicados)
        if (await this.repoQuiz.count() > 0) {
            console.log("Quiz already seeded, skipping...")
            return
        }

        // Tudo ou nada: se algo falhar no meio, nada fica salvo pela metade
        await AppDataSource.transaction(async (manager) => {
        console.log("Inserting quiz...")

        const quiz = new Quiz()
        quiz.title = "Necessidade ou desejo?"
        quiz.content = " \
            Necessidades são aquilo de que você precisa para viver e estudar: alimentação, transporte para a escola, material escolar, remédios. Desejos são coisas que deixam a vida mais gostosa, mas que podem esperar: um tênis de marca, um fone novo, um lanche fora de casa.<br>\
            A mesma coisa pode ser necessidade para uma pessoa e desejo para outra. Um celular simples pode ser necessário para estudar; trocar de celular só porque saiu um modelo novo é um desejo.<br>\
            Antes de comprar, faça duas perguntas: \"Eu preciso disso agora?\" e \"O que acontece se eu esperar?\". Esperar 48 horas antes de uma compra por impulso ajuda a decidir melhor e a guardar dinheiro para o que importa. \
            "
        quiz.img_path = "./imgs/img_quiz1.png";
        quiz.img_alt  = "Decisões monetárias";
        await manager.save(quiz)
    
        console.log("Inserting questions...")
        const question1: Question = new Question()
        question1.name        = "Qual destes itens é uma necessidade para o Lucas?"
        question1.opt_1       = "Uma capa nova para o celular"
        question1.opt_2       = "O caderno para as aulas"
        question1.opt_3       = "Um lanche na cantina"
        question1.opt_correct = 2
        question1.hint        = "Acertou! O caderno é essencial para os estudos."
        question1.error       = "Ainda não. Esse item pode esperar; o caderno é essencial para os estudos."
        question1.quiz_id     = quiz.id
        await manager.save(question1)

        const question2 = new Question()
        question2.name        = "Qual atitude ajuda a separar necessidade de desejo antes de comprar?"
        question2.opt_1       = "Comprar logo para não perder a promoção"
        question2.opt_2       = "Esperar 48 horas e perguntar se precisa mesmo"
        question2.opt_3       = "Comprar o que os amigos têm"
        question2.opt_correct = 2
        question2.hint        = "Isso! Esperar ajuda a evitar compras por impulso."
        question2.error       = "Ainda não. Dar um tempo antes de comprar ajuda a decidir melhor."
        question2.quiz_id     = quiz.id
        await manager.save(question2)

        const question3 = new Question()
        question3.name        = "Bianca tem R$ 50,00 de mesada. Ela precisa pagar R$ 20,00 de condução nesta semana e quer um lanche de R$ 35,00. O que faz mais sentido?"
        question3.opt_1       = "Comprar o lanche e ver depois como paga a condução"
        question3.opt_2       = "Pagar a condução e usar o que sobra com o lanche ou guardar"
        question3.opt_3       = "Pedir dinheiro emprestado para fazer os dois"
        question3.opt_correct = 2
        question3.hint        = "Muito bem! Primeiro a necessidade, depois o desejo."
        question3.error       = "Ainda não. A condução é uma necessidade e vem antes do lanche."
        question3.quiz_id     = quiz.id
        await manager.save(question3)
        })
    }

    // N-ésima pergunta (1, 2, 3...) de um quiz. Não depende do id da pergunta no banco,
    // então continua certo quando existir mais de um quiz.
    static async getQuestionAt(quizId: number, position: number): Promise<Question | null> {
        const [question] = await this.repoQuestion.find({
            where: { quiz_id: quizId },
            order: { id: "ASC" },
            skip: position - 1,
            take: 1,
        })
        return question ?? null
    }
}
