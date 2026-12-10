import { ArrowLeft, Check, Copy, Target, Trophy } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import ErrorMessage from "@/components/common/ErrorMessage";
import { PageHeader } from "@/components/common/PageHeader";
import { PageLoader } from "@/components/common/PageLoader";
import EntryForm from "@/components/leagues/EntryForm";
import Leaderboard from "@/components/leagues/Leaderboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLeaderboard, useSubmitEntry } from "@/hooks/useLeagues";
import { SYMBOL_NAMES } from "@/hooks/useSymbols";
import { signedPercent } from "@/lib/format";
import { fromConfig, PLAN_DEFAULTS } from "@/schemas/strategy";

export default function LeaguePage() {
  const { id } = useParams();
  const board = useLeaderboard(id);
  const submit = useSubmitEntry(id);
  const [copied, setCopied] = useState(false);

  if (board.isPending) return <PageLoader />;
  if (board.isError) {
    return (
      <div className="flex flex-col gap-4 max-w-xl">
        <ErrorMessage error={board.error} onRetry={board.error.status === 404 ? undefined : board.refetch} />
        <Button asChild variant="outline" className="w-fit"><Link to="/home/leagues"><ArrowLeft /> Back to leagues</Link></Button>
      </div>
    );
  }

  const { league, entries } = board.data;
  const mine = entries.find((e) => e.isYou);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(league.inviteCode);
      setCopied(true);
      toast.success("Invite code copied");
    } catch {
      toast.error("Could not copy. Select the code and copy it instead.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        label="Strategy Showdown" icon={Trophy} title={league.name}
        description={`${SYMBOL_NAMES[league.symbol] ?? league.symbol} · ${league.startDate} → ${league.endDate} · ${league.memberCount} member${league.memberCount === 1 ? "" : "s"}`}
        actions={
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Invite code</span>
            <code className="rounded-md border bg-muted px-2.5 py-1 font-mono text-sm tracking-widest">{league.inviteCode}</code>
            <Button variant="outline" size="sm" onClick={copyCode}>{copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}</Button>
          </div>
        }
      />

      <div className="flex flex-col lg:flex-row-reverse gap-4 items-start">
        <Card className="w-full lg:w-[360px] shrink-0 py-6">
          <CardHeader>
            <div className="p-2 mb-2 w-fit rounded-lg bg-muted text-muted-foreground"><Target className="size-5" /></div>
            <CardTitle className="text-xl font-bold">{mine ? "Your strategy" : "Submit your strategy"}</CardTitle>
            <CardDescription>
              Everyone uses the league&apos;s asset and dates. The server runs each strategy and calculates the score.
              {mine && <> You are <strong>#{mine.rank}</strong> with {signedPercent(mine.roi)}.</>}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EntryForm
              key={mine ? String(mine.submittedAt) : "new"}
              defaultValues={mine ? fromConfig(mine) : PLAN_DEFAULTS}
              hasEntry={Boolean(mine)}
              isPending={submit.isPending}
              serverError={submit.error?.fields ? submit.error : null}
              onSubmit={(plan) =>
                submit.mutate(plan, {
                  onSuccess: () => toast.success("Strategy submitted"),
                  onError: (err) => !err.fields && toast.error(err.message),
                })
              }
            />
          </CardContent>
        </Card>

        <Card className="flex-1 w-full min-w-0">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              Leaderboard <Badge variant="outline">{entries.length} entr{entries.length === 1 ? "y" : "ies"}</Badge>
            </CardTitle>
            <CardDescription>Highest ROI first. Ties go to the lower max drawdown.</CardDescription>
          </CardHeader>
          <CardContent>
            <Leaderboard entries={entries} />
          </CardContent>
        </Card>
      </div>

      <Button asChild variant="ghost" className="w-fit"><Link to="/home/leagues"><ArrowLeft /> Back to leagues</Link></Button>
    </div>
  );
}
