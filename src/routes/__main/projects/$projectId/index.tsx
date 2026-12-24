import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Building2, CalendarDays, Clock3, FileText, Images, MapPin, ScanLine } from 'lucide-react'
import { useProjectQueries } from '@/api/projects'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export const Route = createFileRoute('/__main/projects/$projectId/')({ component: ProjectDetailsRoute })

const resources = [
    { to: '/projects/$projectId/scans', title: '3D Scans', icon: ScanLine },
    { to: '/projects/$projectId/photos', title: 'Progress Photos', icon: Images },
    { to: '/projects/$projectId/documentation', title: 'Documentation', icon: FileText },
    { to: '/projects/$projectId/documents', title: 'Documents & Files', icon: FileText },
] as const

function ProjectDetailsRoute() {
    const { projectId } = Route.useParams()
    const query = useQuery(useProjectQueries().detail(projectId))
    const project = query.data

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-6 overflow-hidden pb-10">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Project Details</h1>
            </header>
            {query.isError && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-4">
                    <p className="text-sm">{query.error.message}</p>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => void query.refetch()}>
                            Retry
                        </Button>
                        <Button asChild variant="ghost">
                            <Link to="/projects">Back to projects</Link>
                        </Button>
                    </div>
                </div>
            )}
            <Skeleton loading={query.isPending}>
                {project && (
                    <>
                        <StaggerItem>
                            <Card className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm">
                                <CardContent className="grid gap-6 p-4 md:grid-cols-[minmax(240px,0.75fr)_minmax(0,1.25fr)] md:p-6">
                                    {project.image ? (
                                        <img src={project.image} alt="" className="h-64 w-full rounded-xl object-cover md:h-full" />
                                    ) : (
                                        <div className="grid min-h-48 place-items-center rounded-xl bg-muted text-muted-foreground">
                                            <Building2 className="size-14" aria-hidden="true" />
                                        </div>
                                    )}
                                    <div className="flex flex-col justify-center">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                            <h2 className="text-2xl font-bold tracking-tight text-foreground">{project.name}</h2>
                                            <Badge variant="outline">{project.status}</Badge>
                                        </div>
                                        {project.description && (
                                            <p className="mt-3 whitespace-pre-wrap leading-7 text-muted-foreground">
                                                {project.description}
                                            </p>
                                        )}
                                        <div className="mt-6 grid gap-5 border-t border-border/60 pt-5 sm:grid-cols-2">
                                            <DetailFact icon={Building2} label="Company" value={project.companyName} />
                                            <DetailFact icon={MapPin} label="Location" value={project.location} />
                                            <DetailFact icon={ScanLine} label="Project type" value={project.category} />
                                            <DetailFact icon={CalendarDays} label="Start date" value={formatDate(project.startDate)} />
                                            <DetailFact icon={Clock3} label="End date" value={formatDate(project.endDate)} />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </StaggerItem>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {resources.map(({ to, title, icon: Icon }) => (
                                <Link
                                    key={to}
                                    to={to}
                                    params={{ projectId }}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-card p-4 shadow-sm transition-colors hover:bg-muted/40"
                                >
                                    <span className="flex items-center gap-3 font-semibold">
                                        <Icon className="size-5 text-primary" />
                                        {title}
                                    </span>
                                    <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                                </Link>
                            ))}
                        </div>
                    </>
                )}
            </Skeleton>
        </StaggerContainer>
    )
}

function formatDate(date: string | null) {
    return date ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date)) : null
}

function DetailFact({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string | null }) {
    return (
        <div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {label}
            </p>
            <p className="mt-2 font-semibold text-foreground">{value ?? 'Unspecified'}</p>
        </div>
    )
}
