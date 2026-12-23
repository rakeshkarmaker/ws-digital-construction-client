import type * as React from 'react'
import { NavMain } from './nav-main'
import { NavUser } from './nav-user'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from '@/components/ui/sidebar'
import type { ClientUser } from '@/types/user'

export function AppSidebar({ user, ...props }: React.ComponentProps<typeof Sidebar> & { user: ClientUser }) {
    return (
        <Sidebar collapsible="icon" className="top-(--header-height) h-[calc(100svh-var(--header-height))]!" {...props}>
            <SidebarHeader className="border-b border-sidebar-border/60 p-2.5">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" className="rounded-xl px-2.5 py-2" tooltip="WS Digital Construction">
                            <div className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-background ring-1 ring-border/60">
                                <img src="/company/ws-digital-construction.png" alt="" className="size-7 object-contain" />
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                                <span className="truncate text-xs font-bold tracking-tight text-foreground">WS Digital Construction</span>
                                <span className="truncate text-[10px] font-medium text-muted-foreground/80">Project Workspace</span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain />
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/40">
                <NavUser user={user} />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    )
}
