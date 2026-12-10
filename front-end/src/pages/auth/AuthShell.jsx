import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { ThemeSwitch } from "@/components/theme-switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// The centered card layout shared by the log-in and sign-up pages.
export function AuthShell({ icon: Icon, heading, subheading, cardTitle, cardDescription, children, footer }) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background px-4 py-24">
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8">
        <Button variant="ghost" asChild className="gap-2">
          <Link to="/">
            <ArrowLeft className="size-4" />
            Back to Landing
          </Link>
        </Button>
      </div>
      <div className="absolute top-4 right-4 sm:top-8 sm:right-8">
        <ThemeSwitch />
      </div>

      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-3">
          <Link to="/" className="inline-flex items-center justify-center size-14 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity mx-auto">
            <Icon className="size-7" aria-hidden />
          </Link>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">{heading}</h1>
          <p className="text-base text-muted-foreground text-center">{subheading}</p>
        </div>

        <Card className="py-8 px-8 sm:py-10 sm:px-10 overflow-hidden relative">
          <CardHeader className="p-0 pb-6 text-center space-y-2">
            <CardTitle className="text-2xl font-semibold">{cardTitle}</CardTitle>
            <CardDescription className="text-base font-normal">{cardDescription}</CardDescription>
          </CardHeader>
          <CardContent className="p-0 space-y-5">{children}</CardContent>
        </Card>

        {footer}

        <p className="text-center text-xs text-muted-foreground leading-relaxed px-8">
          BearCharts is a class project for learning. Backtests show the past, not the future.
        </p>
      </div>
    </div>
  );
}
