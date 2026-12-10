import { ArrowRight, CandlestickChart, ShieldCheck, Trophy, TrendingUp } from "lucide-react";
import { Link } from "react-router";
import { ThemeSwitch } from "@/components/theme-switch";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/common/BrandMark";
import { useAuth } from "@/hooks/useAuth";

const features = [
  {
    icon: TrendingUp,
    title: "Historical Backtest",
    text: "Replay a dollar-cost averaging plan on a year of real Bitcoin and Ethereum prices, with a marker on every buy.",
  },
  {
    icon: ShieldCheck,
    title: "Take-Profit & Stop-Loss",
    text: "Sell automatically after a gain or loss you choose, and compare the plan with and without these rules.",
  },
  {
    icon: Trophy,
    title: "Strategy Showdown",
    text: "Start a league, share the invite code, and see whose plan would have done best. The server scores every entry.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="h-20 flex items-center justify-between px-6 md:px-12 border-b border-border/40 backdrop-blur-md sticky top-0 z-50 bg-background/80">
        <Link to="/" className="flex items-center gap-2">
          <BrandMark />
          <span className="text-xl font-bold tracking-tight">BearCharts</span>
        </Link>
        <div className="flex items-center gap-4">
          <ThemeSwitch />
          {user ? (
            <Button asChild>
              <Link to="/home">Open dashboard</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild className="hidden md:inline-flex">
                <Link to="/log-in">Log in</Link>
              </Button>
              <Button asChild>
                <Link to="/sign-up">Get Started</Link>
              </Button>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">
        <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20 animate-in fade-in slide-in-from-bottom-3 duration-1000">
            <Trophy className="size-4" />
            <span>New: Strategy Showdown leagues are live</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-100">
            Backtest Before <br className="hidden md:block" /> You Invest
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-muted-foreground animate-in fade-in slide-in-from-bottom-5 duration-1000 delay-200">
            Design a Bitcoin investment plan, test it on real price history with no money at risk, and compete with friends to see whose plan would have done best.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
            <Button size="lg" className="h-14 px-8 text-lg rounded-full" asChild>
              <Link to="/home/backtest">
                Start Free Backtest <ArrowRight className="ml-2 size-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full" asChild>
              <Link to={user ? "/home/leagues" : "/sign-up"}>Join a League</Link>
            </Button>
          </div>

          <div className="pt-20 animate-in fade-in zoom-in-95 duration-1000 delay-500">
            <div className="relative mx-auto max-w-5xl rounded-2xl border border-border/50 bg-muted/30 aspect-[16/9] shadow-2xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="p-8 text-left space-y-4 max-w-md bg-background/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CandlestickChart className="size-4" /> $100 every week into BTC
                  </div>
                  <div className="h-4 w-full bg-foreground/20 rounded-full" />
                  <div className="h-4 w-2/3 bg-foreground/20 rounded-full" />
                  <div className="pt-4 grid grid-cols-3 gap-2">
                    <div className="h-12 bg-primary/20 rounded-lg" />
                    <div className="h-12 bg-primary/20 rounded-lg" />
                    <div className="h-12 bg-primary/20 rounded-lg" />
                  </div>
                </div>
              </div>
              <div className="absolute top-10 left-10 size-32 bg-primary/20 blur-3xl rounded-full" />
              <div className="absolute bottom-10 right-10 size-32 bg-primary/20 blur-3xl rounded-full" />
            </div>
          </div>
        </section>

        <section className="py-24 bg-muted/30 border-y border-border/40">
          <div className="max-w-7xl mx-auto px-6 md:px-12 grid md:grid-cols-3 gap-12">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="space-y-4">
                <div className="size-12 rounded-xl bg-background border border-border shadow-sm flex items-center justify-center text-primary">
                  <Icon className="size-6" />
                </div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 md:px-12 border-t border-border/40 text-center space-y-2">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} BearCharts. A COMPSCI 198 class project, not financial advice.
        </p>
        <p className="text-xs text-muted-foreground">
          Price data by <a className="underline" href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>. Charts by{" "}
          <a className="underline" href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noreferrer">TradingView Lightweight Charts</a>.
        </p>
      </footer>
    </div>
  );
}
