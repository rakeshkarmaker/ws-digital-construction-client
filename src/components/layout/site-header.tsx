import { useQuery } from '@tanstack/react-query'
import { useProjectQueries } from '@/api/projects'
import { useEffect } from 'react'
import { SearchForm } from '@/components/layout/search-form'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Separator } from '@/components/ui/separator'
import { useSidebar } from '@/components/ui/sidebar'
import { ModeToggle } from '@/components/layout/mode-toggle'
import { getModuleByPath, MODULES } from '@/lib/module'
import { MODULE_ICONS } from '@/lib/module-icons'
import { Link, useRouterState } from '@tanstack/react-router'
import { ArrowLeft, Bell, Info, PanelLeftIcon, Sparkles } from 'lucide-react'

export function SiteHeader() {
    const { toggleSidebar } = useSidebar()
    const pathname = useRouterState({ select: (s) => s.location.pathname })
    const pathSegments = pathname.split('/').filter(Boolean)
    const isProjectSubroute = pathSegments[0] === 'projects' && pathSegments.length > 1

    const isScanDetail = isProjectSubroute && pathSegments[2] === 'scans' && pathSegments.length > 3
    const moduleKey = getModuleByPath(pathname) ?? (pathSegments[0] === 'projects' ? 'projects' : undefined)
    const currentModule = moduleKey ? MODULES[moduleKey] : undefined
    const formattedModule = getPageTitle(pathname, currentModule?.title)

    const CurrentIcon = moduleKey && MODULE_ICONS[moduleKey] ? MODULE_ICONS[moduleKey] : Sparkles
    const description = currentModule?.description

    useEffect(() => {
        document.title = `${formattedModule} | WS Digital Construction`
    }, [formattedModule])

    return (
        <header className="@container sticky top-0 z-50 flex w-full items-center border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            {!isProjectSubroute && <h1 className="sr-only">{formattedModule}</h1>}
            <div
                className={`flex h-(--header-height) w-full items-center justify-between gap-3 px-4 sm:px-6 ${isProjectSubroute ? 'mb-9 @min-[76rem]:mb-0' : 'mb-9 @min-[65rem]:mb-0'}`}
            >
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <Button
                        className="h-8 w-8 text-foreground hover:bg-accent"
                        variant="ghost"
                        size="icon"
                        onClick={toggleSidebar}
                        aria-label="Toggle sidebar"
                    >
                        <PanelLeftIcon className="size-4" />
                    </Button>
                    <Separator orientation="vertical" className="mr-1 data-vertical:h-4 data-vertical:self-auto hidden sm:block" />
                    <div className="flex min-w-0 items-center gap-3">
                        <Link to="/" preload="intent" className="group flex shrink-0 items-center gap-2">
                            <div className="flex items-center justify-center size-8 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                <img src="/company/ws-digital-construction.png" alt="" className="size-7 object-contain" />
                            </div>
                            <span className="font-bold text-sm tracking-tight text-foreground hidden md:inline-block">
                                WS Digital Construction
                            </span>
                        </Link>
                        <Separator orientation="vertical" className="mr-1 data-vertical:h-4 data-vertical:self-auto hidden md:block" />
                        <ProjectBackLink pathname={pathname} />
                        <Breadcrumb
                            className={
                                isProjectSubroute
                                    ? 'absolute inset-x-4 bottom-2 min-w-0 @min-[76rem]:static'
                                    : 'absolute inset-x-4 bottom-2 min-w-0 @min-[65rem]:static'
                            }
                        >
                            <BreadcrumbList className="flex-nowrap whitespace-nowrap text-xs">
                                <BreadcrumbItem className={isProjectSubroute ? 'hidden sm:inline-flex' : undefined}>
                                    {pathname === '/' ? (
                                        <HoverCard openDelay={150} closeDelay={150}>
                                            <HoverCardTrigger asChild>
                                                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-semibold text-foreground hover:bg-muted/80 hover:text-primary transition-colors cursor-help">
                                                    <span>Dashboard</span>
                                                    <Info className="size-3 text-muted-foreground/50" />
                                                </span>
                                            </HoverCardTrigger>
                                            <HoverCardContent align="start" sideOffset={8} className="w-80">
                                                <div className="flex items-start gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                        <CurrentIcon className="size-5" />
                                                    </div>
                                                    <div className="flex flex-col gap-1 min-w-0">
                                                        <h4 className="text-sm font-semibold text-foreground">Dashboard</h4>
                                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                                            {description ||
                                                                'Review your projects, 3D scans, and construction documentation.'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </HoverCardContent>
                                        </HoverCard>
                                    ) : (
                                        <BreadcrumbLink asChild>
                                            <Link to="/" preload="intent">
                                                Dashboard
                                            </Link>
                                        </BreadcrumbLink>
                                    )}
                                </BreadcrumbItem>
                                {isProjectSubroute && (
                                    <>
                                        <BreadcrumbSeparator className="hidden sm:flex" />
                                        <BreadcrumbItem className={isScanDetail ? 'hidden sm:inline-flex' : undefined}>
                                            <BreadcrumbLink asChild>
                                                <Link to="/projects" preload="intent">
                                                    {MODULES.projects.title}
                                                </Link>
                                            </BreadcrumbLink>
                                        </BreadcrumbItem>
                                        <ProjectBreadcrumb
                                            projectId={pathSegments[1]}
                                            nested={pathSegments.length > 2}
                                            hideParent={isScanDetail}
                                        />
                                        {isScanDetail && (
                                            <>
                                                <BreadcrumbSeparator />
                                                <BreadcrumbItem>
                                                    <BreadcrumbLink asChild>
                                                        <Link to="/projects/$projectId/scans" params={{ projectId: pathSegments[1] }}>
                                                            3D Scans
                                                        </Link>
                                                    </BreadcrumbLink>
                                                </BreadcrumbItem>
                                            </>
                                        )}
                                    </>
                                )}
                                {moduleKey !== 'dashboard' && pathname !== '/' && (!isProjectSubroute || pathSegments.length > 2) && (
                                    <>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            {description && !isProjectSubroute ? (
                                                <HoverCard openDelay={150} closeDelay={150}>
                                                    <HoverCardTrigger asChild>
                                                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-semibold text-foreground hover:bg-muted/80 hover:text-primary transition-colors cursor-help">
                                                            <span>{formattedModule}</span>
                                                            <Info className="size-3 text-muted-foreground/50" />
                                                        </span>
                                                    </HoverCardTrigger>
                                                    <HoverCardContent align="start" sideOffset={8} className="w-80">
                                                        <div className="flex items-start gap-3">
                                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                                <CurrentIcon className="size-5" />
                                                            </div>
                                                            <div className="flex flex-col gap-1 min-w-0">
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <h4 className="text-sm font-semibold text-foreground leading-tight">
                                                                        {formattedModule}
                                                                    </h4>
                                                                    <span className="font-mono text-[10px] text-muted-foreground">
                                                                        {currentModule?.path}
                                                                    </span>
                                                                </div>
                                                                <p className="text-xs text-muted-foreground leading-relaxed">
                                                                    {description}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </HoverCardContent>
                                                </HoverCard>
                                            ) : (
                                                <BreadcrumbPage className="font-semibold text-foreground">{formattedModule}</BreadcrumbPage>
                                            )}
                                        </BreadcrumbItem>
                                    </>
                                )}
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-2.5">
                    <SearchForm className="w-24 min-[380px]:w-36 sm:w-56 md:w-64" />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="relative size-8 text-muted-foreground hover:text-foreground cursor-pointer"
                        asChild
                        aria-label="View notifications"
                    >
                        <Link to="/notifications" preload="intent">
                            <Bell className="size-4" />
                            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />
                        </Link>
                    </Button>
                    <ModeToggle />
                </div>
            </div>
        </header>
    )
}

function ProjectBreadcrumb({ projectId, nested, hideParent }: { projectId: string; nested: boolean; hideParent: boolean }) {
    const { data } = useQuery(useProjectQueries().detail(projectId))
    const name = data?.name ?? 'Project Details'

    return (
        <>
            <BreadcrumbSeparator className={hideParent ? 'hidden sm:flex' : undefined} />
            <BreadcrumbItem className="min-w-0">
                {nested ? (
                    <BreadcrumbLink asChild>
                        <Link to="/projects/$projectId" params={{ projectId }} className="truncate" title={name}>
                            {name}
                        </Link>
                    </BreadcrumbLink>
                ) : (
                    <BreadcrumbPage className="truncate font-semibold" title={name}>
                        {name}
                    </BreadcrumbPage>
                )}
            </BreadcrumbItem>
        </>
    )
}

function ProjectBackLink({ pathname }: { pathname: string }) {
    const segments = pathname.split('/').filter(Boolean)
    if (segments[0] !== 'projects' || !segments[1]) return null

    const projectId = segments[1]
    const isScanDetails = segments[2] === 'scans' && segments.length > 3
    const isProjectDetails = segments.length === 2
    const label = isProjectDetails ? 'Back to all projects' : isScanDetails ? 'Back to 3D scans' : 'Back to project details'

    return (
        <Button variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground hover:text-foreground" asChild>
            {isProjectDetails ? (
                <Link to="/projects" aria-label={label}>
                    <ArrowLeft className="size-4" />
                </Link>
            ) : isScanDetails ? (
                <Link to="/projects/$projectId/scans" params={{ projectId }} aria-label={label}>
                    <ArrowLeft className="size-4" />
                </Link>
            ) : (
                <Link to="/projects/$projectId" params={{ projectId }} aria-label={label}>
                    <ArrowLeft className="size-4" />
                </Link>
            )}
        </Button>
    )
}

function getPageTitle(pathname: string, moduleTitle?: string) {
    const segments = pathname.split('/').filter(Boolean)
    if (segments[0] === 'projects') {
        if (segments.length === 1) return 'All Projects'
        if (segments.length === 2) return 'Project Details'
        if (segments[2] === 'scans') return segments.length > 3 ? '3D Scan Details' : '3D Scans'
        if (segments[2] === 'photos') return 'Progress Photos'
        if (segments[2] === 'documents') return 'Documents & Files'
        if (segments[2] === 'documentation') return 'Documentation'
    }

    if (moduleTitle) return moduleTitle
    return (
        segments
            .at(-1)
            ?.split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ') || 'Dashboard'
    )
}
