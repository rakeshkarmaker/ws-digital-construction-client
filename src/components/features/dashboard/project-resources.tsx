import { useProjectDownload } from '@/hooks/use-project-download'
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Download, ExternalLink, FileText, ScanLine } from 'lucide-react'
import { useProjectQueries } from '@/api/projects'
import type { ProjectResource, ProjectResourceKind } from '@/types/project-resource'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

const titles = { scans: '3D Scans', documents: 'Documents & Files' }

export function ProjectResources({
    projectId,
    kind,
    scanId,
}: {
    projectId: string
    kind: Exclude<ProjectResourceKind, 'photos'>
    scanId?: string
}) {
    const query = useQuery(useProjectQueries().resources(projectId, kind))
    const [search, setSearch] = useState('')
    const term = search.trim().toLowerCase()
    const items = (query.data ?? []).filter((item) =>
        scanId ? item.id === scanId : [item.title, item.description, item.fileName].some((value) => value?.toLowerCase().includes(term)),
    )
    const title = scanId ? '3D Scan Details' : titles[kind]

    return (
        <section className="min-w-0 space-y-5">
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            {!scanId && (
                <Input
                    className="max-w-sm"
                    aria-label={'Search ' + title}
                    placeholder="Search by name or description"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            )}
            {query.isPending ? (
                <p role="status">Loading…</p>
            ) : query.isError ? (
                <div role="alert">
                    {query.error.message}{' '}
                    <Button variant="outline" onClick={() => void query.refetch()}>
                        Retry
                    </Button>
                </div>
            ) : !items.length ? (
                <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
                    {scanId ? (
                        <Link className="text-primary underline" to="/projects/$projectId/scans" params={{ projectId }}>
                            Scan unavailable. View all scans
                        </Link>
                    ) : term ? (
                        'No matching results.'
                    ) : (
                        'Nothing has been shared here yet.'
                    )}
                </div>
            ) : (
                <div className={scanId ? 'max-w-4xl' : 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3'}>
                    {items.map((item) => (
                        <ResourceCard key={item.id} item={item} detail={!!scanId} />
                    ))}
                </div>
            )}
        </section>
    )
}

function ResourceCard({ item, detail }: { item: ProjectResource; detail: boolean }) {
    const file = useProjectQueries().file(item)
    const preview = !!item.fileName && item.kind !== 'documents'
    const image = useQuery({ ...file, enabled: preview })
    const [url, setUrl] = useState('')
    useEffect(() => {
        if (!image.data || !preview) return
        const src = URL.createObjectURL(image.data)
        setUrl(src)
        return () => URL.revokeObjectURL(src)
    }, [image.data, preview])
    const download = useProjectDownload(item)
    const Icon = item.kind === 'documents' ? FileText : ScanLine
    return (
        <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
            {preview ? (
                image.isError ? (
                    <Button variant="outline" className="m-4" onClick={() => void image.refetch()}>
                        Retry preview
                    </Button>
                ) : url ? (
                    <Dialog>
                        <DialogTrigger className="cursor-zoom-in bg-muted" aria-label={'Enlarge ' + item.title}>
                            <img
                                className={detail ? 'max-h-96 w-full object-contain' : 'aspect-video w-full object-cover'}
                                src={url}
                                alt={item.title}
                            />
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-5xl">
                            <DialogHeader>
                                <DialogTitle className="wrap-anywhere">{item.title}</DialogTitle>
                            </DialogHeader>
                            <img src={url} alt={item.title} className="max-h-[75vh] w-full object-contain" />
                        </DialogContent>
                    </Dialog>
                ) : (
                    <div className="aspect-video animate-pulse bg-muted" aria-label="Loading preview" />
                )
            ) : (
                <Icon className="mx-5 mt-5 size-9 text-primary" aria-hidden />
            )}
            <div className="flex flex-1 flex-col gap-3 p-5 wrap-anywhere">
                <h2 className="text-lg font-semibold">{item.title}</h2>
                {item.capturedOn && (
                    <time className="text-sm text-muted-foreground" dateTime={item.capturedOn}>
                        {item.capturedOn}
                    </time>
                )}
                {item.description && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{item.description}</p>}
                {item.kind === 'documents' && (
                    <p className="text-sm">
                        {item.fileName} · {Math.ceil((item.fileSize ?? 0) / 1024)} KB
                    </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    {item.kind === 'scans' && !detail && (
                        <Button asChild>
                            <Link to="/projects/$projectId/scans/$scanId" params={{ projectId: item.projectId, scanId: item.id }}>
                                View details
                            </Link>
                        </Button>
                    )}
                    {detail && item.sourceUrl?.startsWith('https://') && (
                        <Button asChild>
                            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                                Open 3D scan <ExternalLink />
                            </a>
                        </Button>
                    )}
                    {item.fileName && (
                        <Button variant="outline" disabled={download.isPending} onClick={() => download.mutate()}>
                            <Download /> {download.isPending ? 'Downloading…' : item.kind === 'scans' ? 'Download preview' : 'Download'}
                        </Button>
                    )}
                </div>
                {download.isError && (
                    <p role="alert" className="text-sm text-destructive">
                        {download.error.message}
                    </p>
                )}
            </div>
        </article>
    )
}
