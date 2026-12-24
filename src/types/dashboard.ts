import type { ProjectStatus, ProjectSummary } from './project'

export type DashboardProjectStatus = ProjectStatus
export type ProjectStatusTab = 'all' | 'active' | 'completed'

export type DashboardSummary = {
    totalProjects: number
    activeProjects: number
    completedProjects: number
}

export type DashboardOverview = {
    summary: DashboardSummary
    recentProjects: ProjectSummary[]
}
