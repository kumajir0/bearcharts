import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SYMBOL_NAMES } from "@/hooks/useSymbols";
import { applyServerErrors } from "@/lib/applyServerErrors";
import { addDays } from "@/lib/dates";
import { makeLeagueSchema } from "@/schemas/league";

export default function LeagueForm({ ranges, onCreate }) {
  const schema = useMemo(() => makeLeagueSchema(ranges), [ranges]);
  const first = Object.values(ranges)[0];
  const start = addDays(first.to, -180) < first.from ? first.from : addDays(first.to, -180);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", symbol: first.symbol, startDate: start, endDate: first.to },
  });
  const range = ranges[useWatch({ control: form.control, name: "symbol" })];

  async function submit(values) {
    try {
      await onCreate(values);
    } catch (err) {
      if (!applyServerErrors(err, form.setError)) form.setError("root", { message: err.message });
    }
  }

  const dateField = (name, label) => (
    <FormField control={form.control} name={name} render={({ field }) => (
      <FormItem className="flex flex-col gap-1.5 space-y-0">
        <FormLabel className="text-xs text-muted-foreground">{label}</FormLabel>
        <FormControl><Input type="date" className="h-10 text-sm" min={range?.from} max={range?.to} {...field} /></FormControl>
        <div className="text-xs leading-snug"><FormMessage /></div>
      </FormItem>
    )} />
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs text-muted-foreground">League name</FormLabel>
            <FormControl><Input placeholder="Friday bears" maxLength={60} {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="symbol" render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs text-muted-foreground">Asset</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl><SelectTrigger className="h-10 w-full"><SelectValue /></SelectTrigger></FormControl>
              <SelectContent>
                {Object.keys(ranges).map((s) => <SelectItem key={s} value={s}>{SYMBOL_NAMES[s] ?? s}</SelectItem>)}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4 items-start">
          {dateField("startDate", "From")}
          {dateField("endDate", "To")}
        </div>
        {form.formState.errors.root && <p className="text-sm text-destructive" role="alert">{form.formState.errors.root.message}</p>}
        <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>Create league</Button>
      </form>
    </Form>
  );
}
