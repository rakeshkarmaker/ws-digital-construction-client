import { useAppForm } from '@/components/shared/forms/form-context'
import { useMutation } from '@tanstack/react-query'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { authApi } from '@/api/auth'
import { AuthScreen } from '@/components/features/auth/auth-screen'
import { toast } from 'sonner'
import { z } from 'zod'

export const Route = createFileRoute('/__auth/forgot-password')({
    component: RouteComponent,
})

function RouteComponent() {
    const navigate = useNavigate()

    const forgotSchema = z.object({
        email: z.string().trim().pipe(z.email('Enter your email address')),
    })

    const forgot = useMutation({
        mutationFn: async (payload: { email: string }) => {
            return authApi.forgotPassword(payload.email)
        },
        onSuccess: ({ message }, { email }) => {
            toast.success(message)
            void navigate({ to: '/verification', search: { user: email, type: 'reset' } })
        },
        onError: (error: Error) => toast.error(error.message),
    })

    const form = useAppForm({
        defaultValues: { email: '' },
        validators: { onChange: forgotSchema },
        onSubmit: async ({ value }) => {
            await forgot.mutateAsync({ email: value.email.trim().toLowerCase() }).catch(() => undefined)
        },
    })

    return (
        <AuthScreen
            title="Forgot password?"
            description="Enter the email address associated with your account and we’ll send you a reset code."
            footer={
                <p className="text-center">
                    Remember your password?{' '}
                    <Link to="/signin" className="font-semibold text-foreground underline-offset-4 hover:underline">
                        Sign in
                    </Link>
                </p>
            }
        >
            <form
                className="flex flex-col gap-5"
                autoComplete="off"
                onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit()
                }}
            >
                <form.AppField name="email">
                    {(field) => <field.FormInput type="email" label="Email address" placeholder="name@company.com" autoComplete="email" />}
                </form.AppField>

                <form.AppForm>
                    <form.FormSubmit label="Send reset code" className="mt-2 h-12 w-full rounded-lg text-base font-medium shadow-sm" />
                </form.AppForm>
            </form>
        </AuthScreen>
    )
}
