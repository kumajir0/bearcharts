import { BookmarkCheck, CandlestickChart, Home, LineChart, Settings2, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { Link } from "react-router";

const navGroups = [
  {
    label: "Main",
    items: [
      { title: "Dashboard", url: "/home", exact: true, icon: Home },
      { title: "DCA Backtest", url: "/home/backtest", icon: LineChart },
      { title: "Saved Backtests", url: "/home/history", icon: BookmarkCheck },
    ],
  },
  {
    label: "Insights",
    items: [{ title: "AI Advisor", url: "/home/backtest#advisor", icon: Sparkles }],
  },
  {
    label: "System",
    items: [{ title: "Settings", url: "/home/settings", icon: Settings2 }],
  },
];

export function AppSidebar(props) {
  const { user } = useAuth();
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <Link to="/home" className="flex items-center gap-3 overflow-hidden px-2 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <CandlestickChart className="size-5" />
          </div>
          <div className="grid min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <span className="truncate font-semibold text-sidebar-foreground">BearCharts</span>
            <span className="truncate text-xs text-muted-foreground">Backtest Before You Invest</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={navGroups} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
