export type ProjectResourceKind = 'scans' | 'photos' | 'documents'

export type ProjectResource = {
    id: string
    projectId: string
    kind: ProjectResourceKind
    title: string
    description: string | null
    capturedOn: string | null
    sourceUrl: string | null
    fileName: string | null
    fileType: string | null
    fileSize: number | null
    createdAt: string
    updatedAt: string
}
