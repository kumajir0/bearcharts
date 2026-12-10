import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { AmountField, FrequencyField, TriggerFields } from "@/components/backtest/PlanFields";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { applyServerErrors } from "@/lib/applyServerErrors";
import { planSchema, SERVER_FIELD_MAP, toPlan } from "@/schemas/strategy";

// A member's strategy. The asset and dates are the league's.
export default function EntryForm({ defaultValues, onSubmit, isPending, serverError, hasEntry }) {
  const form = useForm({ resolver: zodResolver(planSchema), defaultValues });

  useEffect(() => {
    applyServerErrors(serverError, form.setError, SERVER_FIELD_MAP);
  }, [serverError, form.setError]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((v) => onSubmit(toPlan(v)))} className="space-y-4" noValidate>
        <fieldset disabled={isPending} className="space-y-3">
          <AmountField control={form.control} />
          <FrequencyField control={form.control} />
          <TriggerFields control={form.control} />
          <Button type="submit" className="w-full" loading={isPending}>
            {hasEntry ? "Replace my strategy" : "Submit strategy"}
          </Button>
        </fieldset>
      </form>
    </Form>
  );
}
