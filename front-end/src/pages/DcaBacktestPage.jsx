import { CandlestickChart, Maximize2, Minimize2, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { PageLoader } from "@/components/common/PageLoader";
import ErrorMessage from "@/components/common/ErrorMessage";
import { StrategyConfigCard } from "@/components/backtest/StrategyConfigCard";
import { SummaryStatsCards } from "@/components/backtest/SummaryStatsCards";
import { StrategyStatsCard } from "@/components/backtest/StrategyStatsCard";
import { EquityChartCard, PriceChartCard } from "@/components/backtest/ChartCards";
import { TradeHistoryTable } from "@/components/backtest/TradeHistoryTable";
import { SaveBacktestCard } from "@/components/backtest/SaveBacktestCard";
import { AdvisorCard } from "@/components/backtest/AdvisorCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRunBacktest } from "@/hooks/useBacktest";
import { useSymbols } from "@/hooks/useSymbols";
import { cn } from "@/lib/utils";
import { fromConfig, PLAN_DEFAULTS } from "@/schemas/strategy";

export default function DcaBacktestPage() {
  const symbols = useSymbols();
  const run = useRunBacktest();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // A saved backtest opened from the Saved Backtests page.
  const savedConfig = location.state?.config;
  const { mutate } = run;

  useEffect(() => {
    if (savedConfig) mutate(savedConfig);
  }, [savedConfig, mutate]);

  function submit(config) {
    run.mutate(config, {
      onSuccess: () => toast.success("Backtest completed"),
      onError: (err) => toast.error(err.message),
    });
  }

  if (symbols.isPending) return <PageLoader label="Loading prices…" />;
  if (symbols.isError) return <ErrorMessage error={symbols.error} onRetry={symbols.refetch} />;
  const ranges = symbols.data;
  const btc = ranges.BTC;
  if (!btc?.from) return <PageLoader label="Loading a year of prices from CoinGecko. This takes about a minute the first time…" />;

  const defaults = savedConfig ? fromConfig(savedConfig) : { ...PLAN_DEFAULTS, symbol: "BTC", startDate: btc.from, endDate: btc.to };
  const result = run.isSuccess ? run.data : null;
  const main = result && (result.withTriggers ?? result.plain);

  return (
    <div className={cn("flex flex-col gap-4 pb-10", isFullscreen && "fixed inset-0 z-50 bg-background p-6 overflow-auto")}>
      <PageHeader
        label="Simulator engine v1.0" icon={Zap} title="DCA Backtest"
        description="See how buying the same dollar amount on a schedule would have played out on real price history."
        actions={
          <Button variant="outline" size="sm" onClick={() => setIsFullscreen(!isFullscreen)}>
            {isFullscreen ? <Minimize2 className="mr-2 h-4 w-4" /> : <Maximize2 className="mr-2 h-4 w-4" />}
            {isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <StrategyConfigCard
          key={location.key}
          ranges={ranges}
          defaultValues={defaults}
          onSubmit={submit}
          isSubmitting={run.isPending}
          serverError={run.error?.fields ? run.error : null}
          isCollapsed={isCollapsed}
          onCollapsedChange={setIsCollapsed}
        />

        <div className="flex-1 flex flex-col gap-4 w-full min-w-0">
          <SummaryStatsCards summary={main?.summary ?? null} />

          {run.isError && !run.error.fields && <ErrorMessage error={run.error} title="The backtest could not run" onRetry={() => run.mutate(run.variables)} />}

          {result ? (
            <>
              <PriceChartCard
                prices={result.prices} run={main} symbol={run.variables.symbol}
                isFullscreen={isFullscreen} onFullscreenChange={() => setIsFullscreen(!isFullscreen)}
              />
              <StrategyStatsCard result={result} />
              <EquityChartCard result={result} />
              {result.withTriggers && <TradeHistoryTable trades={result.withTriggers.trades} />}
              <AdvisorCard key={run.submittedAt} config={run.variables} result={result} />
              <SaveBacktestCard config={run.variables} />
            </>
          ) : (
            <Card className="flex-1 bg-card relative overflow-hidden border">
              <CardHeader className="border-b border-border">
                <CardTitle className="text-lg font-semibold">Price chart</CardTitle>
                <CardDescription>Run a backtest to see the candles and your purchases</CardDescription>
              </CardHeader>
              <CardContent className="flex h-[420px] flex-col items-center justify-center gap-3 text-muted-foreground text-sm">
                <CandlestickChart className="size-8 opacity-40" />
                {run.isPending ? "Running…" : 'Choose a strategy and select "Calculate returns" to run your first backtest.'}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
