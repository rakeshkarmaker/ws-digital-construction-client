import { useAppForm } from '@/components/shared/forms/form-context'
import { Button } from '@/components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { authApi } from '@/api/auth'
import { AuthScreen } from '@/components/features/auth/auth-screen'
import { Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { useState } from 'react'

export const Route = createFileRoute('/__auth/reset-password')({
    beforeLoad: () => {
        if (!authApi.hasResetToken()) throw redirect({ to: '/forgot-password', replace: true })
    },
    component: RouteComponent,
})

function RouteComponent() {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const resetSchema = z
        .object({
            password: z.string().trim().min(8, 'Password must be at least 8 characters').max(32, 'Password must be at most 32 characters'),
            confirmPassword: z.string().trim().min(1, 'Please confirm your password'),
        })
        .refine((data) => data.password === data.confirmPassword, {
            message: "Passwords don't match",
            path: ['confirmPassword'],
        })

    const reset = useMutation({
        mutationFn: authApi.resetPassword,
        onSuccess: () => {
            toast.success('Password reset successfully!')
            void navigate({ to: '/signin', replace: true })
        },
        onError: (error: Error) => toast.error(error.message),
    })

    const form = useAppForm({
        defaultValues: { password: '', confirmPassword: '' },
        validators: { onChange: resetSchema },
        onSubmit: async ({ value }) => {
            await reset.mutateAsync(value.password.trim()).catch(() => undefined)
        },
    })

    return (
        <AuthScreen title="Create a new password" description="Choose a strong password with 8 to 32 characters to secure your account.">
            <form
                className="flex flex-col gap-5"
                autoComplete="off"
                onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit()
                }}
            >
                <form.AppField name="password">
                    {(field) => (
                        <field.FormInput
                            type={showPassword ? 'text' : 'password'}
                            label="New Password"
                            iconRight={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={showPassword ? 'Hide new password' : 'Show new password'}
                                    onClick={() => setShowPassword((shown) => !shown)}
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </Button>
                            }
                            placeholder="Enter your new password"
                            autoComplete="new-password"
                        />
                    )}
                </form.AppField>

                <form.AppField name="confirmPassword">
                    {(field) => (
                        <field.FormInput
                            type={showConfirmPassword ? 'text' : 'password'}
                            label="Confirm Password"
                            iconRight={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                                    onClick={() => setShowConfirmPassword((shown) => !shown)}
                                >
                                    {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </Button>
                            }
                            placeholder="Confirm your new password"
                            autoComplete="new-password"
                        />
                    )}
                </form.AppField>

                <form.AppForm>
                    <form.FormSubmit label="Reset Password" className="mt-2 h-12 w-full rounded-lg text-base font-medium shadow-sm" />
                </form.AppForm>
            </form>

            <Button asChild variant="outline" className="mt-2 h-12 w-full rounded-lg">
                <Link to="/signin">Back to Sign In</Link>
            </Button>
        </AuthScreen>
    )
}
