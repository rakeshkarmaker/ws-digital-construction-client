import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'
import { Link, useNavigate } from '@tanstack/react-router'
import { Bell, ChevronsUpDownIcon, LogOutIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useSignOut } from '@/hooks/use-auth'
import type { ClientUser } from '@/types/user'

export function NavUser({ user }: { user: ClientUser }) {
    const navigate = useNavigate()
    const { isMobile } = useSidebar()

    const signOut = useSignOut()
    const handleSignOut = () => {
        signOut.mutate(undefined, {
            onSuccess: () => {
                toast.success('Signed out successfully')
                void navigate({ to: '/signin', replace: true })
            },
            onError: (error) => toast.error(error.message),
        })
    }

    const { name: displayName, email: displayEmail } = user

    const initials = displayName
        ? displayName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()
        : 'AU'

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground hover:bg-sidebar-accent/60 rounded-xl px-2.5 py-2 transition-all group-data-[collapsible=icon]:p-1!"
                            tooltip={displayName}
                        >
                            <div className="relative shrink-0">
                                <Avatar className="size-8.5 rounded-xl border border-sidebar-border/80 shadow-2xs">
                                    {user.image ? <AvatarImage src={user.image} alt={displayName} /> : null}
                                    <AvatarFallback className="rounded-xl font-bold text-xs bg-primary/10 text-primary ring-1 ring-primary/20">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <span
                                    className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-success ring-2 ring-sidebar"
                                    aria-hidden="true"
                                />
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                                <span className="truncate font-semibold text-xs text-foreground flex items-center gap-1.5">
                                    {displayName}
                                </span>
                                <span className="truncate text-[10px] text-muted-foreground">{displayEmail}</span>
                            </div>
                            <ChevronsUpDownIcon className="ml-auto size-3.5 opacity-50 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg shadow-lg"
                        side={isMobile ? 'bottom' : 'right'}
                        align="end"
                        sideOffset={6}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2.5 px-2 py-2 text-left text-sm bg-muted/40 rounded-t-lg">
                                <Avatar className="size-9 rounded-lg border border-border/60">
                                    {user.image ? <AvatarImage src={user.image} alt={displayName} /> : null}
                                    <AvatarFallback className="rounded-lg font-semibold text-xs bg-primary/10 text-primary ring-1 ring-primary/20">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <div className="flex items-center gap-1">
                                        <span className="truncate font-semibold text-xs">{displayName}</span>
                                        <span className="text-[9px] uppercase px-1 py-0.5 rounded bg-primary/10 text-primary font-bold">
                                            Client
                                        </span>
                                    </div>
                                    <span className="truncate text-[11px] text-muted-foreground">{displayEmail}</span>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem asChild className="cursor-pointer">
                                <Link to="/notifications">
                                    <Bell className="size-4" />
                                    <span>Activity Alerts</span>
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem
                                    onSelect={(e) => e.preventDefault()}
                                    className="cursor-pointer text-destructive focus:text-destructive"
                                >
                                    <LogOutIcon className="size-4 text-destructive" />
                                    <span>Sign out</span>
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Sign out of your account?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        You will end your active session and be returned to the sign-in screen.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleSignOut} disabled={signOut.isPending}>
                                        Sign out
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}
