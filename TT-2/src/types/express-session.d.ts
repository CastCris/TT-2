import "express-session"

declare module "express-session" {
    interface SessionData {
        quiz?: number
        level?: number
        hits?: boolean[]
        answered?: boolean
    }
}
