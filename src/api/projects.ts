import { queryOptions } from '@tanstack/react-query'
import { useRouteContext } from '@tanstack/react-router'
import { authenticatedGet } from '@/api/auth'
import type { ProjectSummary, ProjectEntry } from '@/types/project'
import type { ProjectResource, ProjectResourceKind } from '@/types/project-resource'

const projectPath = (id: string) => '/projects/' + encodeURIComponent(id)
const entriesPath = (id: string) => projectPath(id) + '/documentation'
const resourcePath = (id: string, kind: ProjectResourceKind) => projectPath(id) + '/resources/' + kind

export function useProjectQueries() {
    const { user } = useRouteContext({ from: '/__main' })
    const defaults = { staleTime: 30_000, retry: false }
    const key = ['projects', user.id] as const
    return {
        list: queryOptions({
            ...defaults,
            queryKey: key,
            queryFn: () => authenticatedGet<ProjectSummary[]>('/projects'),
        }),
        detail: (id: string) =>
            queryOptions({
                ...defaults,
                queryKey: [...key, id],
                queryFn: () => authenticatedGet<ProjectSummary>(projectPath(id)),
            }),
        documentation: (id: string) =>
            queryOptions({
                queryKey: [...key, id, 'documentation'],
                queryFn: () => authenticatedGet<ProjectEntry[]>(entriesPath(id)),
                retry: false,
            }),
        resources: (id: string, kind: ProjectResourceKind) =>
            queryOptions({
                ...defaults,
                queryKey: [...key, id, kind],
                queryFn: () => authenticatedGet<ProjectResource[]>(resourcePath(id, kind)),
            }),
        file: (record: ProjectResource) =>
            queryOptions({
                ...defaults,
                queryKey: [...key, record.projectId, record.kind, record.id, record.updatedAt],
                queryFn: () =>
                    authenticatedGet<Blob>(
                        resourcePath(record.projectId, record.kind) + '/' + encodeURIComponent(record.id) + '/file',
                        'blob',
                    ),
                gcTime: 30_000,
            }),
    }
}

export function useEntryImageOptions(entry: ProjectEntry, id: string) {
    const { user } = useRouteContext({ from: '/__main' })
    const url = entriesPath(entry.projectId) + '/' + encodeURIComponent(entry.id) + '/images/' + encodeURIComponent(id)
    return queryOptions({
        queryKey: ['projects', user.id, entry.projectId, 'entry-images', entry.id, id],
        queryFn: () => authenticatedGet<Blob>(url, 'blob'),
        staleTime: 60000,
        gcTime: 30000,
        retry: false,
    })
}
