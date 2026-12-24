import { createFileRoute } from '@tanstack/react-router'
import { ProjectResources } from '@/components/features/dashboard/project-resources'

export const Route = createFileRoute('/__main/projects/$projectId/scans/')({ component: ResourcePage })

function ResourcePage() {
    const { projectId } = Route.useParams()
    return <ProjectResources projectId={projectId} kind="scans" />
}
