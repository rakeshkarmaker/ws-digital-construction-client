import { createFileRoute } from '@tanstack/react-router'
import { ProgressPhotos } from '@/components/features/dashboard/progress-photos'

export const Route = createFileRoute('/__main/projects/$projectId/photos')({ component: ResourcePage })

function ResourcePage() {
    const { projectId } = Route.useParams()
    return <ProgressPhotos key={projectId} projectId={projectId} />
}
