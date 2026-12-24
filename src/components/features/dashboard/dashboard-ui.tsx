import { Link } from '@tanstack/react-router'
import { Activity, ArrowUpRight, Box, Check, Clock3, FolderKanban } from 'lucide-react'
import { StatCardsGrid } from '@/components/shared/cards'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { DashboardOverview, DashboardProjectStatus } from '@/types/dashboard'

export interface DashboardUIProps {
    overview: DashboardOverview
    isLoading?: boolean
}

const statusStyle: Record<DashboardProjectStatus, string> = {
    'In progress': 'border-info/20 bg-info/10 text-info',
    Review: 'border-warning/20 bg-warning/10 text-warning',
    Completed: 'border-success/20 bg-success/10 text-success',
}

export function DashboardUI({ overview, isLoading = false }: DashboardUIProps) {
    const { summary, recentProjects } = overview
    const busy = isLoading

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-6 overflow-hidden pb-10">
            <StatCardsGrid
                loading={busy}
                className="gap-4"
                cards={[
                    {
                        label: 'Total Projects',
                        value: summary.totalProjects,
                        icon: FolderKanban,
                        color: 'blue',
                        variant: 'stacked',
                        className: 'min-h-44 rounded-xl border-border/60 bg-card shadow-sm',
                    },
                    {
                        label: 'Active Projects',
                        value: summary.activeProjects,
                        icon: Activity,
                        color: 'blue',
                        variant: 'stacked',
                        className: 'min-h-44 rounded-xl border-border/60 bg-card shadow-sm',
                    },
                    {
                        label: 'Completed Projects',
                        value: summary.completedProjects,
                        icon: Check,
                        color: 'emerald',
                        variant: 'stacked',
                        className: 'min-h-44 rounded-xl border-border/60 bg-card shadow-sm',
                    },
                ]}
            />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.8fr)]">
                <StaggerItem>
                    <Card className="h-full overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 px-5 py-4">
                            <div>
                                <CardTitle className="text-xl font-bold">Recent Projects</CardTitle>
                                <p className="mt-1 text-sm text-muted-foreground">Your latest work, all in one place.</p>
                            </div>
                            <Button asChild variant="ghost" className="text-primary">
                                <Link to="/projects">
                                    See all <ArrowUpRight data-icon="inline-end" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="p-3 sm:p-5">
                            <Skeleton loading={busy}>
                                <div className="flex flex-col divide-y divide-border/60">
                                    {recentProjects.map((project) => (
                                        <Link
                                            key={project.id}
                                            to="/projects/$projectId"
                                            params={{ projectId: project.id }}
                                            className="group flex items-center gap-4 rounded-xl px-2 py-4 transition-colors hover:bg-muted/50 sm:px-3"
                                        >
                                            {project.image ? (
                                                <img
                                                    src={project.image}
                                                    alt=""
                                                    className="size-[72px] shrink-0 rounded-xl object-cover ring-1 ring-border/60"
                                                />
                                            ) : (
                                                <FolderKanban className="size-9 shrink-0 text-muted-foreground" aria-hidden="true" />
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate font-semibold text-foreground">{project.name}</h3>
                                                <p className="mt-1 text-sm text-muted-foreground">{project.category}</p>
                                                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <Clock3 className="size-3.5" />
                                                    {new Date(project.updatedAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <Badge variant="outline" className={statusStyle[project.status]}>
                                                {project.status}
                                            </Badge>
                                        </Link>
                                    ))}
                                    {!busy && recentProjects.length === 0 && (
                                        <p className="px-3 py-8 text-center text-sm text-muted-foreground">No projects to show yet.</p>
                                    )}
                                </div>
                            </Skeleton>
                        </CardContent>
                    </Card>
                </StaggerItem>

                <StaggerItem>
                    <Card className="h-full overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm">
                        <CardHeader className="border-b border-border/60 px-5 py-4">
                            <CardTitle className="text-xl font-bold">Workspace activity</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">A quick look at your project mix.</p>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-5 p-5">
                            <div className="rounded-xl bg-primary/5 p-5">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-muted-foreground">Active work</span>
                                    <Box className="size-5 text-primary" />
                                </div>
                                <p className="mt-3 text-4xl font-bold tracking-tight text-foreground">
                                    {summary.activeProjects}
                                    <span className="ml-2 text-base font-medium text-muted-foreground">projects</span>
                                </p>
                                <div className="mt-4 h-2 overflow-hidden rounded-full bg-primary/10">
                                    <div
                                        className="h-full rounded-full bg-primary"
                                        style={{
                                            width: `${Math.min(100, (summary.activeProjects / Math.max(summary.totalProjects, 1)) * 100)}%`,
                                        }}
                                    />
                                </div>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    {summary.completedProjects} completed of {summary.totalProjects} total
                                </p>
                            </div>
                            <div className="flex items-center justify-between rounded-xl border border-border/60 p-4">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-success/10 text-success">
                                        <Check className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-medium">Completed</p>
                                        <p className="text-sm text-muted-foreground">Ready to share</p>
                                    </div>
                                </div>
                                <span className="text-xl font-semibold">{summary.completedProjects}</span>
                            </div>
                        </CardContent>
                    </Card>
                </StaggerItem>
            </div>
        </StaggerContainer>
    )
}
