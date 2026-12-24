import { createFileRoute } from '@tanstack/react-router'
import { ProjectResources } from '@/components/features/dashboard/project-resources'

export const Route = createFileRoute('/__main/projects/$projectId/scans/$scanId')({ component: ResourcePage })

function ResourcePage() {
    const { projectId, scanId } = Route.useParams()
    return <ProjectResources projectId={projectId} kind="scans" scanId={scanId} />
}
