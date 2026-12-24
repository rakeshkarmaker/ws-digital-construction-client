import type { ClientUser, AuthSession } from '@/types/user'

type Access = { accessToken: string; expiresIn: number }
type SignInResult = Partial<Access> & { status?: string; message?: string }
type AccountProfile = { name: string; email: string; photo: string | null }
type Profile = AccountProfile & { id: string }
type VerificationPurpose = 'EMAIL_VERIFICATION' | 'PASSWORD_RESET'

class AuthRequestError extends Error {
    constructor(
        readonly status: number,
        message: string,
    ) {
        super(message)
    }
}

let current: { token: string; expiresAt: number; checkedAt: number; session: AuthSession } | undefined
let restoring: Promise<AuthSession | null> | undefined
let resetToken: string | undefined

function withSessionLock<T>(action: () => Promise<T>): Promise<T> {
    // Refresh tokens are single-use, including when two tabs reload together.
    return navigator.locks ? navigator.locks.request('wade-client-session', action) : action()
}

async function request<T>(path: string, method: string, body?: unknown, token?: string, mode: 'json' | 'blob' = 'json'): Promise<T> {
    const base = (import.meta.env.VITE_APP_SERVER ?? '').replace(/\/+$/, '')
    let response: Response
    try {
        response = await fetch(base + path, {
            method,
            credentials: path.startsWith('/auth/client/') ? 'include' : 'omit',
            headers: {
                ...(method === 'POST' && path.startsWith('/auth/client/') ? { 'X-Wade-Client': '1' } : {}),
                ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
                ...(token ? { Authorization: 'Bearer ' + token } : {}),
            },
            body: body === undefined ? undefined : JSON.stringify(body),
            cache: 'no-store',
        })
    } catch {
        throw new Error('Could not reach the server. Try again.')
    }
    if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        const message = Array.isArray(error.message) ? error.message.join('. ') : error.message
        throw new AuthRequestError(
            response.status,
            response.status < 500 && typeof message === 'string' ? message : 'The request failed. Try again.',
        )
    }
    if (response.status === 204) return undefined as T
    return mode === 'blob' ? ((await response.blob()) as T) : response.json()
}

function mapProfile(profile: Profile): ClientUser {
    return {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        image: profile.photo ?? '',
    }
}

async function establish({ accessToken, expiresIn }: Access): Promise<AuthSession> {
    const user = mapProfile(await request<Profile>('/auth/client/me', 'GET', undefined, accessToken))
    const expiresAt = Date.now() + expiresIn * 1000
    const session = { user, expiresAt: new Date(expiresAt).toISOString() }
    current = { token: accessToken, expiresAt, checkedAt: Date.now(), session }
    return session
}

function isSignedOut(error: unknown) {
    return error instanceof AuthRequestError && [401, 403].includes(error.status)
}

async function requireSession() {
    await authApi.getSession()
    if (!current) throw new Error('Your session ended. Sign in again.')
    return current
}

export async function authenticatedGet<T>(path: string, mode: 'json' | 'blob' = 'json'): Promise<T> {
    const active = await requireSession()
    return request<T>(path, 'GET', undefined, active.token, mode)
}

export const authApi = {
    signIn: (email: string, password: string) =>
        withSessionLock(async () => {
            const result = await request<SignInResult>('/auth/client/login', 'POST', { email, password })
            if (result.status === 'UNVERIFIED') return null
            if (!result.accessToken || result.expiresIn === undefined) {
                throw new Error(result.message || 'This account cannot sign in.')
            }
            return establish({ accessToken: result.accessToken, expiresIn: result.expiresIn })
        }),

    getSession(revalidate = false): Promise<AuthSession | null> {
        if (restoring) return restoring
        const active = current && current.expiresAt > Date.now() + 10_000 ? current : undefined
        if (active && (!revalidate || Date.now() - active.checkedAt < 15_000)) return Promise.resolve(active.session)

        restoring = (async () => {
            try {
                if (!active) {
                    return await withSessionLock(async () => establish(await request<Access>('/auth/client/refresh', 'POST')))
                }
                const profile = await request<Profile>('/auth/client/me', 'GET', undefined, active.token)
                if (current !== active) return current?.session ?? null
                active.checkedAt = Date.now()
                active.session = { ...active.session, user: mapProfile(profile) }
                return active.session
            } catch (error) {
                current = undefined
                if (isSignedOut(error)) return null
                throw error
            }
        })().finally(() => {
            restoring = undefined
        })
        return restoring
    },

    async signOut() {
        await authApi.getSession()
        await withSessionLock(async () => {
            try {
                if (current) await request('/auth/client/logout', 'POST', undefined, current.token)
            } catch (error) {
                if (!isSignedOut(error)) throw error
            }
            current = undefined
        })
    },

    forgotPassword(email: string) {
        resetToken = undefined
        return request<{ message: string }>('/auth/forgot-password', 'POST', { email })
    },

    async verifyOtp(email: string, otp: string, purpose: VerificationPurpose) {
        const result = await request<{ resetToken?: string }>('/auth/verify-otp', 'POST', { email, otp, purpose })
        if (purpose === 'PASSWORD_RESET' && !result.resetToken) throw new Error('Could not start password reset. Request a new code.')
        resetToken = result.resetToken
    },

    hasResetToken: () => Boolean(resetToken),

    async resetPassword(newPassword: string) {
        if (!resetToken) throw new Error('Request a new reset code.')
        await request('/auth/reset-password', 'POST', { token: resetToken, newPassword })
        resetToken = undefined
        current = undefined
    },

    async updateProfile(name: string) {
        const active = await requireSession()
        const profile = await request<AccountProfile>('/auth/me', 'PATCH', { name }, active.token)
        const user = { ...active.session.user, name: profile.name, email: profile.email, image: profile.photo ?? '' }
        active.session = { ...active.session, user }
        active.checkedAt = Date.now()
    },

    async changePassword(currentPassword: string, newPassword: string) {
        const active = await requireSession()
        await request('/auth/change-password', 'POST', { currentPassword, newPassword }, active.token)
        current = undefined
    },
}
