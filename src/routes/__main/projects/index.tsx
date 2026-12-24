import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useProjectQueries } from '@/api/projects'
import { ProjectsUI } from '@/components/features/dashboard/projects-ui'
import type { FilterState } from '@/components/shared/searching'
import { applyFilters, applySearch, paginate } from '@/lib/apply-filters'
import type { ProjectSummary } from '@/types/project'
import type { ProjectStatusTab } from '@/types/dashboard'

const PROJECTS_PER_PAGE = 4

export const Route = createFileRoute('/__main/projects/')({
    component: ProjectsIndexRoute,
})

function ProjectsIndexRoute() {
    const [filters, setFilters] = useState<FilterState[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [statusTab, setStatusTab] = useState<ProjectStatusTab>('all')
    const [page, setPage] = useState(1)
    const query = useQuery(useProjectQueries().list)
    const projects = query.data ?? []
    const filteredProjects = useMemo(() => {
        const byStatus = projects.filter((project) => {
            if (statusTab === 'active') return project.status !== 'Completed'
            if (statusTab === 'completed') return project.status === 'Completed'
            return true
        })
        const byFilter = applyFilters(byStatus, filters, (project, field) => project[field as keyof ProjectSummary])
        return applySearch(byFilter, searchQuery, ['name', 'location', 'category'])
    }, [projects, filters, searchQuery, statusTab])

    const visibleProjects = useMemo(() => paginate(filteredProjects, page, PROJECTS_PER_PAGE), [filteredProjects, page])

    const handleFiltersChange = (nextFilters: FilterState[]) => {
        setFilters(nextFilters)
        setPage(1)
    }

    const handleSearchChange = (query: string) => {
        setSearchQuery(query)
        setPage(1)
    }

    const handleStatusTabChange = (nextTab: ProjectStatusTab) => {
        setStatusTab(nextTab)
        setPage(1)
    }

    return (
        <ProjectsUI
            projects={projects}
            filteredProjects={filteredProjects}
            visibleProjects={visibleProjects}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            statusTab={statusTab}
            onStatusTabChange={handleStatusTabChange}
            page={page}
            pageSize={PROJECTS_PER_PAGE}
            onPageChange={setPage}
            isLoading={query.isPending}
            isError={query.isError}
            onRetry={() => void query.refetch()}
        />
    )
}
