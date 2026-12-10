import { Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PriceChart from "@/components/charts/PriceChart";
import EquityChart from "@/components/charts/EquityChart";

function Legend({ items }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      {items.map(([color, label]) => (
        <span key={label} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}

// The TradingView candlestick chart with buy and sell markers, unchanged inside a card.
export function PriceChartCard({ prices, run, symbol, isFullscreen, onFullscreenChange }) {
  const legend = [["#2196f3", "Buy"]];
  if (run.trades.some((t) => t.type === "takeProfit")) legend.push(["#e67e22", "TP sell"]);
  if (run.trades.some((t) => t.type === "stopLoss")) legend.push(["#e53935", "SL sell"]);
  return (
    <Card className="gap-0 pb-0 overflow-hidden">
      <CardHeader className="border-b border-border pb-4 flex flex-row items-start justify-between gap-4">
        <div className="space-y-1.5">
          <CardTitle className="text-lg font-semibold">Price chart</CardTitle>
          <CardDescription>
            Daily {symbol} candles with a marker on all {run.buys.length} purchases
            {run.trades.length ? ` and ${run.trades.length} triggered sales` : ""}
          </CardDescription>
        </div>
        <div className="flex items-center gap-4">
          <Legend items={legend} />
          <Button variant="ghost" size="icon-sm" onClick={onFullscreenChange} aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}>
            {isFullscreen ? <Minimize2 /> : <Maximize2 />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <PriceChart prices={prices} buys={run.buys} trades={run.trades} />
      </CardContent>
    </Card>
  );
}

export function EquityChartCard({ result }) {
  const main = result.withTriggers ?? result.plain;
  const compare = Boolean(result.withTriggers);
  const legend = compare
    ? [["#e67e22", "With triggers"], ["#2196f3", "Plain DCA"], ["#888888", "Total invested"]]
    : [["#e67e22", "Portfolio value"], ["#888888", "Total invested"]];
  return (
    <Card className="gap-0 pb-0 overflow-hidden">
      <CardHeader className="border-b border-border pb-4 flex flex-row items-start justify-between gap-4">
        <div className="space-y-1.5">
          <CardTitle className="text-lg font-semibold">Portfolio trajectory</CardTitle>
          <CardDescription>Portfolio value vs. total invested ({main.timeline.length} days)</CardDescription>
        </div>
        <Legend items={legend} />
      </CardHeader>
      <CardContent className="p-0">
        <EquityChart timeline={main.timeline} plainTimeline={compare ? result.plain.timeline : undefined} />
      </CardContent>
    </Card>
  );
}
