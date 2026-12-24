export const PROJECT_STATUSES = ['In progress', 'Review', 'Completed'] as const

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export type ProjectSummary = {
    id: string
    name: string
    companyId: string
    companyName: string
    category: string | null
    location: string | null
    status: ProjectStatus
    startDate: string | null
    endDate: string | null
    description: string | null
    image: string | null
    updatedAt: string
}

export type ProjectEntry = {
    images: { id: string }[]
    id: string
    projectId: string
    body: string
    authorName: string | null
    editorName: string | null
    createdAt: string
    updatedAt: string
}
