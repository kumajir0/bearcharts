import { Medal } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { describePlan, money, percent, signedPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

const MEDALS = { 1: "text-yellow-500", 2: "text-zinc-400", 3: "text-orange-600" };

// Highest ROI first; ties go to the lower max drawdown. Scores come from the server.
export default function Leaderboard({ entries }) {
  if (!entries.length) {
    return <EmptyState icon={Medal} title="No strategies yet">Submit yours to take the lead.</EmptyState>;
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Rank</TableHead>
          <TableHead>Member</TableHead>
          <TableHead>Strategy</TableHead>
          <TableHead className="text-right">ROI</TableHead>
          <TableHead className="text-right">Max drawdown</TableHead>
          <TableHead className="text-right">Final value</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((e) => (
          <TableRow key={e.user.id} className={cn(e.isYou && "bg-primary/5")}>
            <TableCell>
              <span className="flex items-center gap-1.5 font-medium">
                {MEDALS[e.rank] && <Medal className={cn("size-4", MEDALS[e.rank])} />}
                {e.rank}
              </span>
            </TableCell>
            <TableCell className="font-medium">
              {e.user.name} {e.isYou && <Badge variant="secondary" className="ml-1">You</Badge>}
            </TableCell>
            <TableCell className="text-muted-foreground">{describePlan(e)}</TableCell>
            <TableCell className={cn("text-right font-medium tabular-nums", e.roi >= 0 ? "text-green-600" : "text-red-600")}>{signedPercent(e.roi)}</TableCell>
            <TableCell className="text-right tabular-nums">{percent(e.maxDrawdown)}</TableCell>
            <TableCell className="text-right tabular-nums">{money(e.finalValue)} <span className="text-muted-foreground">of {money(e.totalInvested)}</span></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
