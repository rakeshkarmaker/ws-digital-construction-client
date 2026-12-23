export type ClientUser = {
    id: string
    name: string
    email: string
    image: string
}

export interface AuthSession {
    user: ClientUser
    expiresAt: string
}
