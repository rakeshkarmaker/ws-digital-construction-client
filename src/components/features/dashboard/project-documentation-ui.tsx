import { EntryImages } from './entry-images'
import { useState } from 'react'
import { MessageSquareText, NotebookPen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ProjectEntry } from '@/types/project'

export type ProjectDocumentationUIProps = {
    entries: ProjectEntry[]
    loading: boolean
    error?: string
    retry: () => void
}

const timestamp = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function Author({ name }: { name: string | null }) {
    return (
        <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
        >
            {name ? (
                name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join('')
                    .toUpperCase()
            ) : (
                <NotebookPen className="size-5" />
            )}
        </span>
    )
}

export function ProjectDocumentationUI({ entries, loading, error, retry }: ProjectDocumentationUIProps) {
    const [limit, setLimit] = useState(20)
    return (
        <section className="w-full min-w-0 space-y-5 pb-10">
            <header className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Project Documentation</h1>
                {!loading && !error && (
                    <span aria-live="polite" className="rounded-full bg-primary/10 px-2.5 py-1 text-sm font-semibold text-primary">
                        {entries.length}
                        <span className="sr-only"> entries</span>
                    </span>
                )}
            </header>

            {loading ? (
                <div role="status" className="rounded-xl bg-card p-8 text-center text-muted-foreground">
                    Loading entries...
                </div>
            ) : error ? (
                <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border bg-card p-5">
                    {error}
                    <Button variant="outline" onClick={retry}>
                        Retry
                    </Button>
                </div>
            ) : !entries.length ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-16 text-center">
                    <MessageSquareText className="mb-2 size-8 text-muted-foreground" />
                    <h2 className="font-semibold">No project updates yet</h2>
                    <p className="text-sm text-muted-foreground">Updates from the project team will appear here.</p>
                </div>
            ) : (
                <>
                    <ol className="divide-y rounded-xl border bg-card">
                        {entries.slice(0, limit).map((entry) => (
                            <li key={entry.id} className="flex gap-3 p-4 sm:gap-4 sm:p-6">
                                <Author name={entry.authorName} />
                                <article className="min-w-0 flex-1 space-y-3">
                                    <header className="flex flex-wrap items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <h2 className="font-semibold wrap-anywhere">{entry.authorName || 'Imported note'}</h2>
                                            <time className="text-xs text-muted-foreground" dateTime={entry.createdAt}>
                                                {timestamp.format(new Date(entry.createdAt))}
                                            </time>
                                        </div>
                                    </header>
                                    {entry.body && <p className="whitespace-pre-wrap wrap-anywhere text-[15px] leading-6">{entry.body}</p>}
                                    <EntryImages entry={entry} />
                                    {entry.editorName && (
                                        <p className="text-xs wrap-anywhere text-muted-foreground">
                                            Edited by {entry.editorName} on{' '}
                                            <time dateTime={entry.updatedAt}>{timestamp.format(new Date(entry.updatedAt))}</time>
                                        </p>
                                    )}
                                </article>
                            </li>
                        ))}
                    </ol>
                    {entries.length > limit && (
                        <Button className="w-full" variant="outline" onClick={() => setLimit((n) => n + 20)}>
                            Show older entries
                        </Button>
                    )}
                </>
            )}
        </section>
    )
}
