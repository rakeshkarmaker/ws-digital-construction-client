import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowDownUp, ChevronDown, ChevronLeft, ChevronRight, Download, Expand, Images, LoaderCircle, Search, X } from 'lucide-react'
import { useProjectQueries } from '@/api/projects'
import { useProjectDownload } from '@/hooks/use-project-download'
import type { ProjectResource } from '@/types/project-resource'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

const month = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', timeZone: 'UTC' })
const day = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const grid = 'grid grid-cols-1 gap-x-5 gap-y-6 @min-[31rem]:grid-cols-2 @min-[52rem]:grid-cols-3 @min-[80rem]:grid-cols-4'

function dateOf(photo: ProjectResource) {
    return photo.capturedOn ?? photo.createdAt.slice(0, 10)
}

function PhotoDate({ photo }: { photo: ProjectResource }) {
    return (
        <time className="text-xs text-muted-foreground" dateTime={dateOf(photo)}>
            {photo.capturedOn ? '' : 'Added '}
            {day.format(new Date(dateOf(photo)))}
        </time>
    )
}

function PhotoImage({ photo, full = false }: { photo: ProjectResource; full?: boolean }) {
    const frame = useRef<HTMLSpanElement>(null)
    const [visible, setVisible] = useState(full)
    useEffect(() => {
        if (full || !frame.current) return
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '400px' })
        observer.observe(frame.current)
        return () => observer.disconnect()
    }, [full])

    return (
        <span
            ref={frame}
            className={
                full
                    ? 'relative grid min-h-40 place-items-center bg-muted'
                    : 'relative block aspect-[3/2] overflow-hidden rounded-xl bg-secondary'
            }
        >
            {visible && <PhotoContent photo={photo} full={full} />}
        </span>
    )
}

function PhotoContent({ photo, full }: { photo: ProjectResource; full: boolean }) {
    const [url, setUrl] = useState('')
    const [failed, setFailed] = useState(false)
    const query = useQuery(useProjectQueries().file(photo))

    useEffect(() => {
        if (!query.data) return
        const src = URL.createObjectURL(query.data)
        setUrl(src)
        setFailed(false)
        return () => URL.revokeObjectURL(src)
    }, [query.data])

    return (
        <>
            {query.isError || failed ? (
                <span className="absolute inset-0 grid place-content-center text-sm text-muted-foreground">
                    {full ? (
                        <Button variant="outline" onClick={() => void query.refetch()}>
                            Retry photo
                        </Button>
                    ) : (
                        'Preview unavailable'
                    )}
                </span>
            ) : url ? (
                <img
                    src={url}
                    alt={full ? photo.title : ''}
                    onError={() => setFailed(true)}
                    className={
                        full
                            ? 'max-h-[65dvh] w-full object-contain'
                            : 'size-full object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.035]'
                    }
                />
            ) : (
                <span className="absolute inset-0 bg-secondary motion-safe:animate-pulse" />
            )}
            {!full && url && !failed && (
                <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-background text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Expand className="size-4" />
                </span>
            )}
        </>
    )
}

function SavePhoto({ photo }: { photo: ProjectResource }) {
    const download = useProjectDownload(photo, true)
    return (
        <Button
            className="size-11 cursor-pointer text-muted-foreground hover:text-primary"
            variant="ghost"
            size="icon"
            aria-label={'Download ' + photo.title}
            title="Download photo"
            disabled={download.isPending}
            onClick={() => download.mutate()}
        >
            {download.isPending ? <LoaderCircle className="motion-safe:animate-spin" /> : <Download />}
        </Button>
    )
}

export function ProgressPhotos({ projectId }: { projectId: string }) {
    const query = useQuery(useProjectQueries().resources(projectId, 'photos'))
    const [search, setSearch] = useState('')
    const [oldest, setOldest] = useState(false)
    const [selected, setSelected] = useState<string>()
    const opener = useRef<HTMLButtonElement | null>(null)
    const term = search.trim().toLowerCase()
    const photos = (query.data ?? [])
        .filter((photo) => [photo.title, photo.description, photo.fileName].some((text) => text?.toLowerCase().includes(term)))
        .sort((a, b) => (oldest ? 1 : -1) * (dateOf(a).localeCompare(dateOf(b)) || a.createdAt.localeCompare(b.createdAt)))
    const groups = new Map<string, ProjectResource[]>()
    for (const photo of photos) {
        const label = month.format(new Date(dateOf(photo)))
        if (!groups.has(label)) groups.set(label, [])
        groups.get(label)!.push(photo)
    }
    const index = photos.findIndex((photo) => photo.id === selected)
    const active = photos[index]
    const move = (step: number) => {
        const next = photos[index + step]
        if (next) setSelected(next.id)
    }

    return (
        <section className="@container min-w-0 pb-10">
            <header className="flex flex-col gap-4 border-b pb-5 @min-[48rem]:flex-row @min-[48rem]:items-center @min-[48rem]:justify-between">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Progress Photos</h1>
                    {query.data && (
                        <span
                            aria-live="polite"
                            className="rounded-full bg-primary/10 px-2.5 py-1 text-sm font-semibold tabular-nums text-primary"
                        >
                            {photos.length}
                            <span className="sr-only"> photos</span>
                        </span>
                    )}
                </div>
                {!!query.data?.length && (
                    <div className="flex items-center gap-2">
                        <div className="relative min-w-0 flex-1 @min-[48rem]:w-60">
                            <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
                            <Input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search photos"
                                aria-label="Search photos"
                                className="h-11 bg-card pl-9"
                            />
                        </div>
                        <label className="relative flex h-11 items-center rounded-lg border border-input bg-card focus-within:ring-2 focus-within:ring-ring">
                            <ArrowDownUp className="pointer-events-none absolute left-3 hidden size-4 text-muted-foreground @sm:block" />
                            <select
                                aria-label="Sort photos"
                                value={oldest ? 'oldest' : 'newest'}
                                onChange={(e) => setOldest(e.target.value === 'oldest')}
                                className="h-full cursor-pointer appearance-none rounded-lg bg-card pl-3 pr-8 text-sm font-medium outline-none @sm:pl-9"
                            >
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" />
                        </label>
                    </div>
                )}
            </header>

            {query.isPending ? (
                <div className={grid + ' mt-8'} role="status">
                    <span className="sr-only">Loading photos</span>
                    {Array.from({ length: 6 }, (_, i) => (
                        <div key={i} className="aspect-[3/2] rounded-xl bg-secondary motion-safe:animate-pulse" />
                    ))}
                </div>
            ) : query.isError || !photos.length ? (
                <div role="status" className="flex flex-col items-center gap-3 py-24 text-center">
                    <Images className="mb-2 size-9 text-muted-foreground" />
                    <h2 className="text-lg font-semibold">
                        {query.isError ? 'Could not load photos' : term ? 'No matching photos' : 'No progress photos yet'}
                    </h2>
                    {query.isError ? (
                        <Button variant="outline" onClick={() => void query.refetch()}>
                            Retry
                        </Button>
                    ) : term ? (
                        <Button variant="outline" onClick={() => setSearch('')}>
                            Clear search
                        </Button>
                    ) : (
                        <p className="text-sm text-muted-foreground">Photos will appear here when the project team shares an update.</p>
                    )}
                </div>
            ) : (
                Array.from(groups, ([label, section]) => (
                    <section key={label} className="mt-7 space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight">{label}</h2>
                        <div className={grid}>
                            {section.map((photo) => (
                                <div key={photo.id} className="relative min-w-0">
                                    <button
                                        type="button"
                                        className="group block w-full cursor-zoom-in rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                                        aria-label={'View ' + photo.title}
                                        onClick={(event) => {
                                            opener.current = event.currentTarget
                                            setSelected(photo.id)
                                        }}
                                    >
                                        <PhotoImage photo={photo} />
                                        <span className="mt-2.5 block pr-11">
                                            <span className="block truncate text-[15px] font-semibold group-hover:text-primary">
                                                {photo.title}
                                            </span>
                                            <PhotoDate photo={photo} />
                                        </span>
                                    </button>
                                    <div className="absolute bottom-0 right-0">
                                        <SavePhoto photo={photo} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                ))
            )}
            <Dialog
                open={!!active}
                onOpenChange={(open) => {
                    if (!open) setSelected(undefined)
                }}
            >
                {active && (
                    <DialogContent
                        showCloseButton={false}
                        aria-describedby={undefined}
                        className="grid-cols-1 gap-0 overflow-x-hidden p-0 sm:max-w-[min(92vw,68rem)]"
                        onCloseAutoFocus={(event) => {
                            event.preventDefault()
                            opener.current?.focus()
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'ArrowLeft') move(-1)
                            if (event.key === 'ArrowRight') move(1)
                        }}
                    >
                        <div className="flex items-center justify-between px-2 py-1.5">
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-11 aria-disabled:opacity-40"
                                    aria-label="Previous photo"
                                    aria-disabled={index === 0}
                                    onClick={() => move(-1)}
                                >
                                    <ChevronLeft />
                                </Button>
                                <span className="tabular-nums text-muted-foreground" aria-live="polite">
                                    {index + 1} of {photos.length}
                                </span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-11 aria-disabled:opacity-40"
                                    aria-label="Next photo"
                                    aria-disabled={index === photos.length - 1}
                                    onClick={() => move(1)}
                                >
                                    <ChevronRight />
                                </Button>
                            </div>
                            <div className="flex gap-1">
                                <SavePhoto photo={active} key={active.id} />
                                <DialogClose asChild>
                                    <Button className="size-11" variant="ghost" size="icon" aria-label="Close viewer">
                                        <X />
                                    </Button>
                                </DialogClose>
                            </div>
                        </div>
                        <PhotoImage key={active.id} photo={active} full />
                        <div className="min-w-0 space-y-1.5 p-5 wrap-anywhere">
                            <DialogTitle>{active.title}</DialogTitle>
                            <PhotoDate photo={active} />
                            {active.description && (
                                <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{active.description}</p>
                            )}
                        </div>
                    </DialogContent>
                )}
            </Dialog>
        </section>
    )
}
