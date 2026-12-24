import type { DashboardOverview } from '@/types/dashboard'
import type { ProjectSummary } from '@/types/project'

export function buildDashboardOverview(projects: readonly ProjectSummary[]): DashboardOverview {
    const completedProjects = projects.filter(({ status }) => status === 'Completed').length
    return {
        summary: {
            totalProjects: projects.length,
            activeProjects: projects.length - completedProjects,
            completedProjects,
        },
        recentProjects: projects.slice(0, 5),
    }
}
