import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { money, money2, percent, signedMoney, signedPercent } from "@/lib/format";

const ROWS = [
  ["Total invested", (s) => money(s.totalInvested)],
  ["Final value", (s) => money(s.finalValue)],
  ["ROI", (s) => signedPercent(s.roi)],
  ["Purchases", (s) => s.purchases],
  ["Average cost", (s) => money2(s.averageCost)],
  ["Max drawdown", (s) => percent(s.maxDrawdown)],
];

const TRIGGER_ROWS = [
  ["Sales triggered", (s, r) => r.trades.length],
  ["Realized profit", (s) => signedMoney(s.realizedProfit)],
  ["Cash from sales", (s) => money(s.cash)],
];

// All six core stats. With triggers, plain DCA and DCA + triggers side by side.
export function StrategyStatsCard({ result }) {
  const compare = Boolean(result.withTriggers);
  return (
    <Card>
      <CardHeader className="border-b border-border">
        <CardTitle className="text-lg font-semibold">{compare ? "Plain DCA vs. with triggers" : "Strategy stats"}</CardTitle>
        <CardDescription>
          {compare ? "The same plan with and without your take-profit and stop-loss rules." : "Average cost and the largest drop from an earlier peak."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Metric</TableHead>
              <TableHead className="text-right">Plain DCA</TableHead>
              {compare && <TableHead className="text-right">With triggers</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...ROWS, ...(compare ? TRIGGER_ROWS : [])].map(([label, fmt]) => (
              <TableRow key={label}>
                <TableCell className="text-muted-foreground">{label}</TableCell>
                <TableCell className="text-right tabular-nums font-medium">{fmt(result.plain.summary, result.plain)}</TableCell>
                {compare && <TableCell className="text-right tabular-nums font-medium">{fmt(result.withTriggers.summary, result.withTriggers)}</TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
