import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { buildDashboardOverview } from '@/api/dashboard'
import { useProjectQueries } from '@/api/projects'
import { DashboardUI } from '@/components/features/dashboard'

export const Route = createFileRoute('/__main/')({ component: RouteComponent })

function RouteComponent() {
    const query = useQuery(useProjectQueries().list)
    if (query.isError) throw query.error
    return <DashboardUI overview={buildDashboardOverview(query.data ?? [])} isLoading={query.isPending} />
}
