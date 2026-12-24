import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ImageOff } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useEntryImageOptions } from '@/api/projects'
import type { ProjectEntry } from '@/types/project'

function Attachment({ entry, id, label }: { entry: ProjectEntry; id: string; label: string }) {
    const options = useEntryImageOptions(entry, id)
    const query = useQuery(options)
    const [url, setUrl] = useState('')
    useEffect(() => {
        if (!query.data) return
        const src = URL.createObjectURL(query.data)
        setUrl(src)
        return () => URL.revokeObjectURL(src)
    }, [query.data])
    if (query.isError)
        return (
            <Button type="button" variant="ghost" className="size-full flex-col" onClick={() => void query.refetch()}>
                <ImageOff /> Retry
            </Button>
        )
    if (!url) return <span className="block size-full bg-secondary motion-safe:animate-pulse" role="status" aria-label="Loading image" />
    return (
        <Dialog>
            <DialogTrigger
                type="button"
                aria-label={'View ' + label}
                className="block size-full cursor-zoom-in rounded-xl focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-[-3px]"
            >
                <img src={url} alt={label} className="size-full rounded-xl object-cover" />
            </DialogTrigger>
            <DialogContent aria-describedby={undefined} className="grid-cols-1 gap-3 p-3 sm:max-w-[min(92vw,68rem)]">
                <DialogTitle className="px-2 py-1 pr-10 text-sm font-medium">{label}</DialogTitle>
                <img src={url} alt={label} className="max-h-[75dvh] w-full rounded-lg bg-muted object-contain" />
            </DialogContent>
        </Dialog>
    )
}

function Thumbnail({ entry, id, label }: { entry: ProjectEntry; id: string; label: string }) {
    const ref = useRef<HTMLDivElement>(null)
    const [visible, setVisible] = useState(false)
    useEffect(() => {
        if (!ref.current) return
        const observer = new IntersectionObserver(([event]) => setVisible(event.isIntersecting), { rootMargin: '300px' })
        observer.observe(ref.current)
        return () => observer.disconnect()
    }, [])
    return (
        <div ref={ref} className="size-full rounded-xl bg-muted">
            {visible && <Attachment entry={entry} id={id} label={label} />}
        </div>
    )
}

export function EntryImages({ entry }: { entry: ProjectEntry }) {
    if (!entry.images?.length) return null
    return (
        <div className="flex flex-wrap gap-2.5">
            {entry.images.map(({ id }, index) => (
                <div
                    key={id}
                    className={
                        'relative max-w-full ' +
                        (entry.images.length === 1 ? 'aspect-[3/2] w-full max-w-md' : 'aspect-[4/3] w-[calc(50%-0.375rem)] sm:w-52')
                    }
                >
                    <Thumbnail id={id} entry={entry} label={'Image ' + (index + 1) + ' of ' + entry.images.length} />
                </div>
            ))}
        </div>
    )
}
