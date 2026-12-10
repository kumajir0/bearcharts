import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Settings2, Target } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SYMBOL_NAMES } from "@/hooks/useSymbols";
import { applyServerErrors } from "@/lib/applyServerErrors";
import { cn } from "@/lib/utils";
import { makeStrategySchema, SERVER_FIELD_MAP, toBacktestConfig } from "@/schemas/strategy";
import { FieldLabel } from "./FieldLabel";
import { AmountField, FrequencyField, TriggerFields } from "./PlanFields";

// Left card: asset, amount, frequency, dates, and triggers. Collapsible to give the charts more room.
export function StrategyConfigCard({ ranges, defaultValues, onSubmit, isSubmitting, serverError, isCollapsed, onCollapsedChange }) {
  const schema = useMemo(() => makeStrategySchema(ranges), [ranges]);
  const form = useForm({ resolver: zodResolver(schema), defaultValues });
  const symbol = useWatch({ control: form.control, name: "symbol" });
  const range = ranges[symbol];

  useEffect(() => {
    applyServerErrors(serverError, form.setError, SERVER_FIELD_MAP);
  }, [serverError, form.setError]);

  const handleSubmit = form.handleSubmit(
    (values) => onSubmit(toBacktestConfig(values)),
    (errors) => {
      if (errors.startDate || errors.endDate) toast.warning("Please adjust the date range before submitting.");
    },
  );

  const dateField = (name, label) => (
    <FormField control={form.control} name={name} render={({ field }) => (
      <FormItem className="flex flex-col gap-1.5 space-y-0">
        <FormLabel className="text-xs text-muted-foreground">{label}</FormLabel>
        <FormControl>
          <Input type="date" className="h-10 text-sm" min={range?.from} max={range?.to} {...field} />
        </FormControl>
        <div className="text-xs leading-snug"><FormMessage /></div>
      </FormItem>
    )} />
  );

  return (
    <Card id="strategy-config" className={cn("relative overflow-hidden shrink-0 py-6 scroll-mt-6", isCollapsed ? "w-16 h-12 overflow-hidden py-0" : "w-full lg:w-[360px]")}>
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Target className="h-20 w-20 rotate-12" />
      </div>

      <div className="flex flex-col h-full gap-4">
        <CardHeader className={cn("relative", isCollapsed && "hidden")}>
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-muted text-muted-foreground">
              <Settings2 className="size-5" />
            </div>
            <Button variant="ghost" size="icon" onClick={() => onCollapsedChange(true)} aria-label="Collapse strategy config">
              <ChevronLeft className="size-4" />
            </Button>
          </div>
          <CardTitle className="text-xl font-bold">Strategy Config</CardTitle>
          <CardDescription>Tailor your parameters</CardDescription>
        </CardHeader>

        {isCollapsed && (
          <div className="flex items-center justify-center h-full w-full">
            <Button variant="ghost" size="icon" onClick={() => onCollapsedChange(false)} aria-label="Expand strategy config">
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )}

        <CardContent className={cn("space-y-4 relative pt-0", isCollapsed && "hidden")}>
          <Form {...form}>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <fieldset disabled={isSubmitting} className="space-y-3">
                <FormField control={form.control} name="symbol" render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FieldLabel help="The cryptocurrency you simulate buying on a schedule.">Select asset</FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-10 bg-background/30 border-primary/10 hover:border-primary/30 transition-colors rounded-md font-medium">
                          <SelectValue placeholder="Select asset" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="rounded-xl border-primary/10">
                        {Object.keys(ranges).map((s) => (
                          <SelectItem key={s} value={s} className="focus:bg-primary/10 focus:text-primary">{SYMBOL_NAMES[s] ?? s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <AmountField control={form.control} />
                <FrequencyField control={form.control} />

                <div className="grid grid-cols-2 gap-4 items-start">
                  {dateField("startDate", "From")}
                  {dateField("endDate", "To")}
                </div>

                {range?.from && (
                  <p className="text-xs text-amber-600" role="note">
                    We have {symbol} prices from {range.from} to {range.to}. Both dates must be in that range.
                  </p>
                )}

                <TriggerFields control={form.control} />

                <Button type="submit" className="w-full" loading={isSubmitting}>
                  Calculate returns
                </Button>
              </fieldset>
            </form>
          </Form>
        </CardContent>
      </div>
      <div className="absolute bottom-0 left-0 w-full h-px bg-border" />
    </Card>
  );
}
