import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useProjectQueries } from '@/api/projects'
import { ProjectDocumentationUI } from '@/components/features/dashboard/project-documentation-ui'

export const Route = createFileRoute('/__main/projects/$projectId/documentation')({ component: Documentation })

function Documentation() {
    const { projectId } = Route.useParams()
    const query = useQuery(useProjectQueries().documentation(projectId))
    return (
        <ProjectDocumentationUI
            key={projectId}
            entries={query.data ?? []}
            loading={query.isPending}
            error={query.error?.message}
            retry={() => void query.refetch()}
        />
    )
}
