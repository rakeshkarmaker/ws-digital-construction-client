import { useAppForm } from '@/components/shared/forms/form-context'
import { Button } from '@/components/ui/button'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useSignIn } from '@/hooks/use-auth'
import { AuthScreen } from '@/components/features/auth/auth-screen'
import { Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { useState } from 'react'

export const Route = createFileRoute('/__auth/signin')({
    component: RouteComponent,
})

function RouteComponent() {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)

    const signinSchema = z.object({
        email: z.string().trim().pipe(z.email('Enter your email address')),
        password: z.string().trim().min(1, 'Enter your password'),
    })

    const signIn = useSignIn()

    const form = useAppForm({
        defaultValues: { email: '', password: '' },
        validators: { onChange: signinSchema },
        onSubmit: async ({ value }) => {
            const email = value.email.trim().toLowerCase()
            try {
                const session = await signIn.mutateAsync({ email, password: value.password.trim() })
                if (!session) {
                    await navigate({ to: '/verification', search: { user: email, type: 'signup' } })
                    return
                }
                toast.success('Signed in successfully')
                await navigate({ to: '/', replace: true })
            } catch (error) {
                toast.error(error instanceof Error ? error.message : 'Could not sign in.')
            }
        },
    })

    return (
        <AuthScreen title="Welcome back" description="Sign in to view your construction projects.">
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

                <form.AppField name="password">
                    {(field) => (
                        <field.FormInput
                            type={showPassword ? 'text' : 'password'}
                            label="Password"
                            iconRight={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword((shown) => !shown)}
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </Button>
                            }
                            placeholder="Enter your password"
                            autoComplete="current-password"
                        />
                    )}
                </form.AppField>

                <div className="flex justify-end py-2">
                    <Link to="/forgot-password" className="text-xs font-semibold text-foreground hover:underline">
                        Forgot password?
                    </Link>
                </div>

                <form.AppForm>
                    <form.FormSubmit label="Sign in" className="h-12 w-full rounded-lg text-base font-medium shadow-sm" />
                </form.AppForm>
            </form>
        </AuthScreen>
    )
}
