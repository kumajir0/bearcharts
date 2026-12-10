import { ArrowRight, BookmarkCheck, LineChart, Settings2, Trophy } from "lucide-react";
import { Link } from "react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

const quickActions = [
  {
    title: "DCA Backtest", type: "Single-asset", icon: LineChart, href: "/home/backtest", login: false,
    description: "Simulate a recurring investment",
    usage: "Pick BTC or ETH, an amount, a schedule, and dates. Add take-profit or stop-loss to compare.",
  },
  {
    title: "Saved Backtests", icon: BookmarkCheck, href: "/home/history", login: true,
    description: "Your saved runs",
    usage: "Open a saved backtest to run it again, or delete the ones you no longer need.",
  },
  {
    title: "Leagues", type: "Showdown", icon: Trophy, href: "/home/leagues", login: true,
    description: "Compete with friends",
    usage: "Create a league or join with an invite code. Everyone uses the same asset and dates.",
  },
  {
    title: "Settings", icon: Settings2, href: "/home/settings", login: true,
    description: "Your profile",
    usage: "Update your name and password.",
  },
];

export default function HomePage() {
  const { user } = useAuth();
  return (
    <div className="flex flex-1 flex-col gap-8">
      <PageHeader
        title={user ? `Welcome back, ${user.firstName}` : "Welcome to BearCharts"}
        description="Your workspace for testing investment plans on real price history. Use the quick actions below or the sidebar to jump into any tool."
      />

      <section>
        <h2 className="text-base font-medium mb-4">Quick actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((item) => {
            const Icon = item.icon;
            const locked = item.login && !user;
            return (
              <Card key={item.title} className="h-full transition-all duration-200 hover:bg-accent/50 hover:-translate-y-0.5 hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {item.type && <Badge variant="outline" className="text-xs">{item.type}</Badge>}
                      <Badge variant={locked ? "secondary" : "default"} className="shrink-0">{locked ? "Log in" : "Available"}</Badge>
                    </div>
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription className="text-sm">{item.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.usage}</p>
                  <Button asChild variant="ghost" size="sm" className="gap-1 -ml-2">
                    <Link to={item.href}>
                      Open
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">DCA Simulator</CardTitle>
            <CardDescription>
              Dollar-cost averaging means buying the same dollar amount on a schedule, such as $50 every Friday,
              without trying to guess the best moment. See where it would have ended up.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-xs text-muted-foreground">
              How to use: open the backtest page, choose an asset, set the date range, and select Calculate returns.
            </p>
            <Button asChild variant="outline" size="sm"><Link to="/home/backtest">Go to DCA Backtest</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Strategy Showdown</CardTitle>
            <CardDescription>
              Friends compete over the same period. Each member submits one plan, and the server scores every entry,
              so nobody can post a made-up result.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-xs text-muted-foreground">
              How to use: create a league, share its invite code, and submit your strategy.
            </p>
            <Button asChild variant="outline" size="sm"><Link to="/home/leagues">Open Leagues</Link></Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
