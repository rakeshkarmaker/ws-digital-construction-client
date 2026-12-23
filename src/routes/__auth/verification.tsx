import { useAppForm } from '@/components/shared/forms/form-context'
import { Button } from '@/components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { authApi } from '@/api/auth'
import { AuthScreen } from '@/components/features/auth/auth-screen'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

const searchSchema = z.object({
    user: z.email(),
    type: z.enum(['signup', 'reset']),
})

export const Route = createFileRoute('/__auth/verification')({
    validateSearch: searchSchema,
    component: RouteComponent,
})

function RouteComponent() {
    const navigate = useNavigate()
    const { user, type } = Route.useSearch()
    const [countdown, setCountdown] = useState(60)

    useEffect(() => {
        if (countdown === 0) return
        const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
        return () => clearTimeout(timer)
    }, [countdown])

    const verifyOtpSchema = z.object({
        otp: z.string().regex(/^\d{6}$/, 'Enter your 6 digit code'),
    })

    const verify = useMutation({
        mutationFn: (otp: string) => authApi.verifyOtp(user, otp, type === 'reset' ? 'PASSWORD_RESET' : 'EMAIL_VERIFICATION'),
        onSuccess: () => {
            if (type === 'reset') {
                void navigate({ to: '/reset-password', replace: true })
            } else {
                toast.success('Email verified. Sign in to continue.')
                void navigate({ to: '/signin', replace: true })
            }
        },
        onError: (error: Error) => toast.error(error.message),
    })

    const resend = useMutation({
        mutationFn: () => authApi.forgotPassword(user),
        onSuccess: ({ message }) => {
            toast.success(message)
            setCountdown(60)
        },
        onError: () => toast.error('Failed to resend code. Please try again.'),
    })

    const form = useAppForm({
        defaultValues: { otp: '' },
        validators: { onChange: verifyOtpSchema },
        onSubmit: async ({ value }) => {
            await verify.mutateAsync(value.otp).catch(() => undefined)
        },
    })

    return (
        <AuthScreen
            title={type === 'reset' ? 'Verify your email' : 'Confirm your email'}
            description={
                <>
                    Enter the six-digit code sent to <span className="font-medium text-foreground">{user}</span> to continue.
                </>
            }
            footer={
                <p className="text-center">
                    Wrong email?{' '}
                    <Link
                        to={type === 'reset' ? '/forgot-password' : '/signin'}
                        className="font-semibold text-foreground underline-offset-4 hover:underline"
                    >
                        Edit address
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
                <div className="flex justify-center py-2">
                    <form.AppField name="otp">{(field) => <field.FormInputOtp />}</form.AppField>
                </div>

                <form.AppForm>
                    <form.FormSubmit label="Verify" className="mt-2 h-12 w-full rounded-lg text-base font-medium shadow-sm" />
                </form.AppForm>
            </form>

            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                {type === 'signup' && (
                    <Link to="/signin" className="font-semibold text-foreground underline-offset-4 hover:underline">
                        Sign in again to request a new code
                    </Link>
                )}
                {type === 'reset' && countdown > 0 && <p>You can request another code in {countdown} sec.</p>}
                {type === 'reset' && countdown === 0 && (
                    <Button
                        type="button"
                        variant="link"
                        onClick={() => resend.mutate()}
                        disabled={resend.isPending || verify.isPending}
                        className="h-auto p-0 font-semibold text-foreground"
                    >
                        {resend.isPending ? 'Sending code…' : 'Resend code'}
                    </Button>
                )}
            </div>
        </AuthScreen>
    )
}
