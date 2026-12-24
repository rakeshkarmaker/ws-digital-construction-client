import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { Building2, Search, MapPin } from 'lucide-react'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { FilterBuilder } from '@/components/shared/searching'
import type { FilterOption, FilterState } from '@/components/shared/searching'
import { PaginationComp } from '@/components/ui/pagination'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import type { ProjectStatusTab } from '@/types/dashboard'
import { PROJECT_STATUSES, type ProjectSummary } from '@/types/project'

export interface ProjectsUIProps {
    projects: ProjectSummary[]
    filteredProjects: ProjectSummary[]
    visibleProjects: ProjectSummary[]
    filters: FilterState[]
    onFiltersChange: (filters: FilterState[]) => void
    searchQuery: string
    onSearchChange: (query: string) => void
    statusTab: ProjectStatusTab
    onStatusTabChange: (tab: ProjectStatusTab) => void
    page: number
    pageSize: number
    onPageChange: (page: number) => void
    isLoading?: boolean
    isError: boolean
    onRetry: () => void
}

export function ProjectsUI({
    projects,
    filteredProjects,
    visibleProjects,
    filters,
    onFiltersChange,
    searchQuery,
    onSearchChange,
    statusTab,
    onStatusTabChange,
    page,
    pageSize,
    onPageChange,
    isLoading = false,
    isError,
    onRetry,
}: ProjectsUIProps) {
    const filterOptions = useMemo<FilterOption[]>(
        () => [
            {
                id: 'status',
                label: 'Status',
                type: 'select',
                options: PROJECT_STATUSES.map((status) => ({ label: status, value: status })),
            },
            {
                id: 'category',
                label: 'Project type',
                type: 'select',
                options: [...new Set(projects.flatMap((project) => (project.category ? [project.category] : [])))].map((category) => ({
                    label: category,
                    value: category,
                })),
            },
            { id: 'location', label: 'Location', type: 'text' },
        ],
        [projects],
    )
    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-7 overflow-hidden pb-10">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">All Projects</h1>
                    <p className="mt-2 text-muted-foreground">View your company’s projects and their latest updates.</p>
                </div>
            </header>

            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                    <div className="relative max-w-sm flex-[1_1_12rem]">
                        <Input
                            value={searchQuery}
                            onChange={(event) => onSearchChange(event.target.value)}
                            placeholder="Search projects"
                            className="h-10 rounded-xl border-border/70 bg-card pl-4 pr-11"
                            aria-label="Search projects"
                        />
                        <Search className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                    </div>
                    <FilterBuilder options={filterOptions} filters={filters} onFiltersChange={onFiltersChange} disabled={isLoading} />
                </div>
                <Tabs className="shrink-0" value={statusTab} onValueChange={(value) => onStatusTabChange(value as ProjectStatusTab)}>
                    <TabsList className="h-10 w-full justify-start bg-transparent p-0 sm:w-fit sm:justify-end">
                        <TabsTrigger value="all" className="rounded-lg px-3">
                            All <span className="ml-1 text-xs text-muted-foreground">{projects.length}</span>
                        </TabsTrigger>
                        <TabsTrigger value="active" className="rounded-lg px-3">
                            Active{' '}
                            <span className="ml-1 text-xs text-muted-foreground">
                                {projects.filter((project) => project.status !== 'Completed').length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="completed" className="rounded-lg px-3">
                            Completed{' '}
                            <span className="ml-1 text-xs text-muted-foreground">
                                {projects.filter((project) => project.status === 'Completed').length}
                            </span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {isError && (
                <div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-border p-4 text-sm">
                    <span>Unable to load projects.</span>
                    <Button variant="outline" onClick={onRetry}>
                        Retry
                    </Button>
                </div>
            )}
            {!isError && (
                <Skeleton loading={isLoading}>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
                        {visibleProjects.map((project) => (
                            <StaggerItem key={project.id}>
                                <ProjectCard project={project} />
                            </StaggerItem>
                        ))}
                        {!isLoading && filteredProjects.length === 0 && (
                            <p className="col-span-full py-16 text-center text-muted-foreground">
                                {projects.length ? 'No projects match your search or filters.' : 'No projects yet.'}
                            </p>
                        )}
                    </div>
                </Skeleton>
            )}

            {!isLoading && !isError && filteredProjects.length > 0 && (
                <footer className="flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        Showing {Math.min((page - 1) * pageSize + 1, filteredProjects.length)}–
                        {Math.min(page * pageSize, filteredProjects.length)} of {filteredProjects.length} projects
                    </p>
                    <PaginationComp page={page} limit={pageSize} total={filteredProjects.length} onPageChange={onPageChange} />
                </footer>
            )}
        </StaggerContainer>
    )
}

function ProjectCard({ project }: { project: ProjectSummary }) {
    const status = project.status
    const badgeStyle = status === 'Completed' ? 'border-success/20 bg-success/10 text-success' : 'border-info/20 bg-info/10 text-info'
    return (
        <Link
            to="/projects/$projectId"
            params={{ projectId: project.id }}
            className="group block overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <div className="relative h-56 overflow-hidden bg-muted">
                {project.image ? (
                    <img
                        src={project.image}
                        alt=""
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                    />
                ) : (
                    <div className="grid size-full place-items-center text-muted-foreground">
                        <Building2 className="size-12" aria-hidden="true" />
                    </div>
                )}
                <Badge variant="outline" className={`absolute right-4 top-4 ${badgeStyle}`}>
                    {status}
                </Badge>
            </div>
            <div className="p-4">
                <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold tracking-[0.12em] text-primary">{project.companyName}</span>
                    <span className="text-xs text-muted-foreground">{project.category}</span>
                </div>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">{project.name}</h2>
                {project.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{project.description}</p>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <MapPin className="size-3.5" />
                        {project.location ?? 'Location unspecified'}
                    </span>
                    <time dateTime={project.updatedAt}>{new Date(project.updatedAt).toLocaleDateString()}</time>
                </div>
            </div>
        </Link>
    )
}
