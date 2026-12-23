import { Link, useRouterState } from '@tanstack/react-router'
import { SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'
import { MODULE_KEYS, MODULES } from '@/lib/module'
import { MODULE_ICONS } from '@/lib/module-icons'
import { cn } from '@/lib/utils'

const NAV_ITEMS = MODULE_KEYS.map((moduleKey) => ({
    moduleKey,
    title: MODULES[moduleKey].title,
    url: MODULES[moduleKey].path,
    icon: MODULE_ICONS[moduleKey],
}))

export function NavMain() {
    const pathname = useRouterState({ select: (state) => state.location.pathname })
    const { setOpenMobile } = useSidebar()

    return (
        <SidebarGroup className="p-2">
            <SidebarMenu className="gap-1">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon
                    const isActive = item.url === '/' ? pathname === '/' : pathname === item.url || pathname.startsWith(`${item.url}/`)

                    return (
                        <SidebarMenuItem key={item.moduleKey}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                tooltip={item.title}
                                onClick={() => setOpenMobile(false)}
                                className={cn(
                                    'group/item relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-all select-none',
                                    isActive
                                        ? 'bg-primary/10 text-primary font-semibold hover:bg-primary/15'
                                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                                )}
                            >
                                <Link to={item.url} preload="intent">
                                    <Icon
                                        className={cn(
                                            'size-4 shrink-0 transition-colors',
                                            isActive ? 'text-primary' : 'text-muted-foreground group-hover/item:text-foreground',
                                        )}
                                    />
                                    <span>{item.title}</span>
                                    {isActive && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />}
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    )
                })}
            </SidebarMenu>
        </SidebarGroup>
    )
}
