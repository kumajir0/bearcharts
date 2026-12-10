import { DollarSign, HelpCircle, TrendingDown, TrendingUp } from "lucide-react";
import { useWatch } from "react-hook-form";
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { FieldLabel } from "./FieldLabel";
import { TriggerConfigSection } from "./TriggerConfigSection";

// Amount, frequency, and smart triggers: used by the backtest form and league entries.
export function AmountField({ control }) {
  return (
    <FormField control={control} name="amount" render={({ field }) => (
      <FormItem className="space-y-2">
        <FieldLabel help="The fixed amount of USD you invest in each period (e.g. $100 every week).">Investment amount</FieldLabel>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-lg bg-primary/10 text-primary">
            <DollarSign className="size-3.5" />
          </div>
          <FormControl>
            <Input
              type="number" step="0.01" min={0} className="pl-10 pr-12 h-10 font-medium" placeholder="100"
              name={field.name} ref={field.ref} onBlur={field.onBlur}
              value={Number.isFinite(field.value) ? field.value : ""}
              onChange={(e) => field.onChange(e.target.valueAsNumber)}
            />
          </FormControl>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">USD</div>
        </div>
        <FormMessage />
      </FormItem>
    )} />
  );
}

export function FrequencyField({ control }) {
  return (
    <FormField control={control} name="frequency" render={({ field }) => (
      <FormItem className="space-y-2">
        <FieldLabel help="How often you buy. Monthly means the same day each month, or the last day of a shorter month.">Repeat frequency</FieldLabel>
        <Select onValueChange={field.onChange} value={field.value}>
          <FormControl>
            <SelectTrigger className="h-10 bg-background/30 border-primary/10 hover:border-primary/30 transition-colors rounded-md font-medium">
              <SelectValue placeholder="Select frequency" />
            </SelectTrigger>
          </FormControl>
          <SelectContent className="rounded-xl border-primary/10">
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )} />
  );
}

export function TriggerFields({ control }) {
  const [tpOn, slOn] = useWatch({ control, name: ["tpOn", "slOn"] });
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <p className="text-xs text-muted-foreground">Smart triggers (optional)</p>
        <Tooltip>
          <TooltipTrigger asChild>
            <HelpCircle className="size-3.5 text-muted-foreground/60 cursor-help" />
          </TooltipTrigger>
          <TooltipContent side="right" className="max-w-[240px]">
            Sell automatically when the price is a set percentage above or below your average cost.
            Triggers pause for 30 days after each sale. Sales appear in the trade history.
          </TooltipContent>
        </Tooltip>
      </div>
      <TriggerConfigSection
        control={control} enabledName="tpOn" enabled={tpOn} title="Take profit"
        icon={<TrendingUp className="size-4 text-emerald-600 shrink-0" />}
        thresholdName="tpThreshold" thresholdLabel="Threshold (% gain)" thresholdMax={10000} sellPercentName="tpSell"
      />
      <TriggerConfigSection
        control={control} enabledName="slOn" enabled={slOn} title="Stop loss"
        icon={<TrendingDown className="size-4 text-rose-600 shrink-0" />}
        thresholdName="slThreshold" thresholdLabel="Threshold (% drawdown)" thresholdMax={99} sellPercentName="slSell"
      />
    </div>
  );
}
