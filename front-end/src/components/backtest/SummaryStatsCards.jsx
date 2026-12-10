import { ArrowDownRight, ArrowUpRight, DollarSign, TrendingDown, TrendingUp, Wallet, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { money2, signedMoney, signedPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

// Three summary cards: total invested, portfolio value, and profit.
export function SummaryStatsCards({ summary }) {
  const invested = summary?.totalInvested ?? null;
  const value = summary?.finalValue ?? null;
  const roi = summary?.roi ?? null;
  const purchases = summary?.purchases ?? null;
  const profit = invested !== null && value !== null ? value - invested : null;
  const up = roi === null || roi >= 0;
  const ValueIcon = up ? TrendingUp : TrendingDown;
  const tone = up ? "text-emerald-500" : "text-rose-500";
  const toneBg = up ? "bg-emerald-500/10" : "bg-rose-500/10";

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="relative h-full overflow-hidden border bg-card p-0">
        <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary/10 text-primary"><Wallet className="size-4" /></div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-muted-foreground">Total invested</span>
              <span className="text-xs text-muted-foreground">Contributions over the selected period</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-semibold tabular-nums">{invested !== null ? money2(invested) : "—"}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <div className="size-1.5 rounded-full bg-primary/30" />
              {purchases !== null ? `${purchases} installments` : "—"}
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 p-6 opacity-10"><DollarSign className="size-24" /></div>
        </CardContent>
      </Card>

      <Card className="relative h-full overflow-hidden border bg-card p-0">
        <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className={cn("p-2 rounded-md", toneBg, tone)}><ValueIcon className="size-4" /></div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-muted-foreground">Portfolio value</span>
              <span className="text-xs text-muted-foreground">Units held plus cash from sales</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className={cn("text-2xl font-semibold tabular-nums", tone)}>{value !== null ? money2(value) : "—"}</div>
            <div className="flex items-center gap-2">
              {roi !== null ? (
                <div className={cn("px-2 py-0.5 rounded-full text-xs flex items-center gap-1 border", toneBg, tone, up ? "border-emerald-500/20" : "border-rose-500/20")}>
                  {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {signedPercent(roi)} ROI
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </div>
          </div>
          <div className={cn("absolute -bottom-6 -right-6 p-6 opacity-10", tone)}><ValueIcon className="size-24" /></div>
        </CardContent>
      </Card>

      <Card className="relative h-full overflow-hidden border bg-card p-0">
        <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-orange-500/10 text-orange-500"><ArrowUpRight className="size-4" /></div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-muted-foreground">Profit</span>
              <span className="text-xs text-muted-foreground">Total profit from this strategy</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-semibold tabular-nums text-orange-500">{profit !== null ? signedMoney(profit) : "—"}</div>
            <div className="text-xs text-muted-foreground">{profit !== null ? (profit >= 0 ? "Total profit generated" : "Total loss so far") : "Run a backtest to see results"}</div>
          </div>
          <div className="absolute -bottom-6 -right-6 p-6 opacity-10 text-orange-500"><Zap className="size-24" /></div>
        </CardContent>
      </Card>
    </div>
  );
}
