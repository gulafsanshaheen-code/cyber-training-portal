import { Link, useRouterState } from "@tanstack/react-router";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { roleLabels, roleMenus } from "@/data/nav";
import { initials, persona } from "@/data/selectors";
import { useDemo } from "./demo-context";
import { Logo } from "./logo";

export function AppSidebar() {
  const { role, branch } = useDemo();
  const { setOpenMobile } = useSidebar();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const me = persona(role, branch);
  const closeOnMobile = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-4">
        <Link to="/" onClick={closeOnMobile} className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm group-data-[collapsible=icon]:size-8">
            <Logo className="size-5" />
          </span>
          <span className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="block truncate font-display text-base font-semibold text-sidebar-accent-foreground">
              Cryptus
            </span>
            <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Cyber Portal
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{roleLabels[role]} menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {roleMenus[role].map((item) => {
                const active =
                  item.slug === ""
                    ? pathname === "/"
                    : pathname === `/${item.slug}` || pathname.startsWith(`/${item.slug}/`);
                const content = (
                  <>
                    <item.icon />
                    <span>{item.title}</span>
                  </>
                );
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                      className="h-10 rounded-lg font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-semibold data-[active=true]:text-sidebar-primary"
                    >
                      {item.slug === "" ? (
                        <Link to="/" onClick={closeOnMobile}>
                          {content}
                        </Link>
                      ) : (
                        <Link to="/$section" params={{ section: item.slug }} onClick={closeOnMobile}>
                          {content}
                        </Link>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-2 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
          <Avatar className="size-8 shrink-0">
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
              {initials(me.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-medium text-sidebar-accent-foreground">{me.name}</p>
            <p className="truncate text-xs text-muted-foreground">{me.title}</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
