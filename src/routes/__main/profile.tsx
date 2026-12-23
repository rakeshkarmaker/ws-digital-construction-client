import { authApi } from '@/api/auth'
import { ProfileUI } from '@/components/features/account'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'

export const Route = createFileRoute('/__main/profile')({
    component: ProfileRoute,
})

function ProfileRoute() {
    const { user } = Route.useRouteContext()
    const router = useRouter()

    const handleSave = async (name: string) => {
        try {
            await authApi.updateProfile(name)
            await router.invalidate()
            toast.success('Profile updated')
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Could not update profile.')
        }
    }

    return <ProfileUI user={user} onSave={handleSave} />
}
