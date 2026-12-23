import { useAppForm } from '@/components/shared/forms/form-context'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { ClientUser } from '@/types/user'
import { Mail, UserRound } from 'lucide-react'
import { z } from 'zod'

const profileSchema = z.object({
    name: z.string().trim().min(1, 'Enter your name').max(255, 'Use at most 255 characters'),
    email: z.email(),
})

export function ProfileUI({ user, onSave }: { user: ClientUser; onSave?: (name: string) => Promise<void> }) {
    const form = useAppForm({
        defaultValues: { name: user.name, email: user.email },
        validators: { onChange: profileSchema },
        onSubmit: async ({ value }) => onSave?.(value.name),
    })

    const initials = user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')

    return (
        <div className="flex w-full flex-col gap-6">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Profile</h1>
            <div className="w-full max-w-2xl rounded-xl border border-border/80 bg-card p-5 sm:p-6">
                <div className="mx-auto mb-4 w-fit">
                    <Avatar className="size-14">
                        <AvatarImage src={user.image || undefined} alt={user.name} />
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                </div>

                <form
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        form.handleSubmit()
                    }}
                >
                    <form.AppField name="name">
                        {(field) => (
                            <field.FormInput
                                label="Name"
                                readOnly={!onSave}
                                placeholder="Enter your name"
                                icon={<UserRound className="size-4" />}
                            />
                        )}
                    </form.AppField>
                    <form.AppField name="email">
                        {(field) => <field.FormInput type="email" label="Email" readOnly icon={<Mail className="size-4" />} />}
                    </form.AppField>
                    <form.AppForm>{onSave && <form.FormSubmit label="Save" className="h-10 w-full sm:w-56" />}</form.AppForm>
                </form>
            </div>
        </div>
    )
}
