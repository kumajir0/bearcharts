import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { applyServerErrors } from "@/lib/applyServerErrors";
import { joinSchema } from "@/schemas/league";

export default function JoinForm({ onJoin }) {
  const form = useForm({ resolver: zodResolver(joinSchema), defaultValues: { inviteCode: "" } });

  async function submit({ inviteCode }) {
    try {
      await onJoin(inviteCode);
    } catch (err) {
      if (!applyServerErrors(err, form.setError)) form.setError("inviteCode", { message: err.message });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
        <FormField control={form.control} name="inviteCode" render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs text-muted-foreground">Invite code</FormLabel>
            <FormControl>
              <Input placeholder="ABCD2345" maxLength={8} autoCapitalize="characters" className="h-10 font-mono uppercase tracking-widest" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <Button type="submit" variant="outline" className="w-full" loading={form.formState.isSubmitting}>Join league</Button>
      </form>
    </Form>
  );
}
