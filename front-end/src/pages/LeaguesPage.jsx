import { ArrowRight, Plus, Trophy, UserPlus, Users } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import ErrorMessage from "@/components/common/ErrorMessage";
import { PageHeader } from "@/components/common/PageHeader";
import { PageLoader } from "@/components/common/PageLoader";
import JoinForm from "@/components/leagues/JoinForm";
import LeagueForm from "@/components/leagues/LeagueForm";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCreateLeague, useJoinLeague, useLeagues } from "@/hooks/useLeagues";
import { SYMBOL_NAMES, useSymbols } from "@/hooks/useSymbols";

export default function LeaguesPage() {
  const leagues = useLeagues();
  const symbols = useSymbols();
  const create = useCreateLeague();
  const join = useJoinLeague();
  const navigate = useNavigate();
  const ready = symbols.isSuccess && Object.values(symbols.data).every((r) => r.from);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        label="Strategy Showdown" icon={Trophy} title="Leagues"
        description="Compete with friends over the same asset and dates. Everyone submits one strategy, and the server ranks them by ROI."
      />

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 w-full min-w-0">
          <Card>
            <CardHeader className="border-b border-border">
              <CardTitle className="text-lg font-semibold">Your leagues</CardTitle>
              <CardDescription>Leagues you created or joined</CardDescription>
            </CardHeader>
            <CardContent>
              {leagues.isPending && <PageLoader />}
              {leagues.isError && <ErrorMessage error={leagues.error} onRetry={leagues.refetch} />}
              {leagues.isSuccess && leagues.data.length === 0 && (
                <EmptyState icon={Users} title="You are not in a league yet">Create one, or join with an invite code from a friend.</EmptyState>
              )}
              {leagues.isSuccess && leagues.data.length > 0 && (
                <div className="grid gap-3 md:grid-cols-2">
                  {leagues.data.map((l) => (
                    <Link key={l.id} to={`/home/leagues/${l.id}`} className="group rounded-lg border p-4 transition-all hover:bg-accent/50 hover:-translate-y-0.5 hover:shadow-md">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <Trophy className="size-5" />
                        </div>
                        <div className="flex gap-2">
                          <Badge variant="outline">{l.symbol}</Badge>
                          {l.hasEntry ? <Badge>Entered</Badge> : <Badge variant="secondary">No entry yet</Badge>}
                        </div>
                      </div>
                      <p className="mt-3 font-semibold">{l.name}</p>
                      <p className="text-sm text-muted-foreground">{SYMBOL_NAMES[l.symbol] ?? l.symbol} · {l.startDate} → {l.endDate}</p>
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{l.memberCount} member{l.memberCount === 1 ? "" : "s"} · {l.entryCount} entr{l.entryCount === 1 ? "y" : "ies"}</span>
                        <span className="flex items-center gap-1 font-medium text-foreground">Open <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="w-full lg:w-[360px] shrink-0 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <div className="p-2 mb-2 w-fit rounded-lg bg-muted text-muted-foreground"><Plus className="size-5" /></div>
              <CardTitle className="text-xl font-bold">Create a league</CardTitle>
              <CardDescription>Pick the asset and dates everyone will use.</CardDescription>
            </CardHeader>
            <CardContent>
              {ready ? (
                <LeagueForm
                  ranges={symbols.data}
                  onCreate={async (values) => {
                    const { league } = await create.mutateAsync(values);
                    toast.success(`League created. Invite code: ${league.inviteCode}`);
                    navigate(`/home/leagues/${league.id}`);
                  }}
                />
              ) : symbols.isError ? (
                <ErrorMessage error={symbols.error} onRetry={symbols.refetch} />
              ) : (
                <PageLoader label="Loading prices…" />
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="p-2 mb-2 w-fit rounded-lg bg-muted text-muted-foreground"><UserPlus className="size-5" /></div>
              <CardTitle className="text-xl font-bold">Join a league</CardTitle>
              <CardDescription>Enter the 8-character code a friend shared.</CardDescription>
            </CardHeader>
            <CardContent>
              <JoinForm
                onJoin={async (code) => {
                  const { league } = await join.mutateAsync(code);
                  toast.success(`Joined ${league.name}`);
                  navigate(`/home/leagues/${league.id}`);
                }}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
