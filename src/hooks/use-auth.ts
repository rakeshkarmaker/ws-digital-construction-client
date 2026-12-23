import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/api/auth'

export function useSignIn() {
    return useMutation({
        mutationFn: ({ email, password }: { email: string; password: string }) => authApi.signIn(email, password),
    })
}

export function useSignOut() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: () => authApi.signOut(),
        onSuccess: () => queryClient.removeQueries(),
    })
}
