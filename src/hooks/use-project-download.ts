import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useProjectQueries } from '@/api/projects'
import type { ProjectResource } from '@/types/project-resource'

export function useProjectDownload(item: ProjectResource, notify = false) {
    const client = useQueryClient()
    const file = useProjectQueries().file(item)
    return useMutation({
        onError: (error) => {
            if (notify) toast.error(error.message)
        },
        mutationFn: async () => {
            const data = await client.fetchQuery(file)
            const link = document.createElement('a')
            link.href = URL.createObjectURL(data)
            link.download = item.fileName ?? item.title
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
        },
    })
}
