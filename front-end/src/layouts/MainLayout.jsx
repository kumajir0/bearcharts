import { Outlet } from "react-router";
import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";

export default function MainLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="w-full max-w-[1920px] mx-auto flex flex-col flex-1">
          <AppHeader />
          <main className="flex-1 w-full p-4">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </main>
          <footer className="px-4 pb-6 text-center text-xs text-muted-foreground">
            Past performance does not predict future results. BearCharts is a class project, not financial advice.
            {" "}Price data by <a className="underline" href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>.
            {" "}Charts by <a className="underline" href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noreferrer">TradingView Lightweight Charts</a>.
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
