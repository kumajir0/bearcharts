import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateProfile } from "@/hooks/useProfile";
import { applyServerErrors } from "@/lib/applyServerErrors";
import { passwordSchema, profileSchema } from "@/schemas/auth";

function ProfileCard({ user }) {
  const update = useUpdateProfile();
  const form = useForm({ resolver: zodResolver(profileSchema), defaultValues: { firstName: user.firstName, lastName: user.lastName } });

  const submit = (values) =>
    update.mutate(values, {
      onSuccess: () => toast.success("Profile updated"),
      onError: (err) => { if (!applyServerErrors(err, form.setError)) toast.error(err.message); },
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><UserRound className="size-5 text-muted-foreground" /> Profile</CardTitle>
        <CardDescription>Displayed across the app and on league leaderboards.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
            {["firstName", "lastName"].map((name) => (
              <FormField key={name} control={form.control} name={name} render={({ field }) => (
                <FormItem>
                  <FormLabel>{name === "firstName" ? "First name" : "Last name"}</FormLabel>
                  <FormControl><Input autoComplete={name === "firstName" ? "given-name" : "family-name"} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            ))}
            <div className="space-y-2">
              <Label htmlFor="settings-email">Email</Label>
              <Input id="settings-email" value={user.email} disabled readOnly />
            </div>
            <Button type="submit" loading={update.isPending}>Save changes</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function PasswordCard() {
  const update = useUpdateProfile();
  const form = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const submit = ({ currentPassword, newPassword }) =>
    update.mutate({ currentPassword, newPassword }, {
      onSuccess: () => { form.reset(); toast.success("Password changed"); },
      onError: (err) => { if (!applyServerErrors(err, form.setError)) toast.error(err.message); },
    });

  const field = (name, label, autoComplete, hint) => (
    <FormField control={form.control} name={name} render={({ field: f }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl><PasswordInput autoComplete={autoComplete} {...f} /></FormControl>
        {hint && <FormDescription>{hint}</FormDescription>}
        <FormMessage />
      </FormItem>
    )} />
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><KeyRound className="size-5 text-muted-foreground" /> Password</CardTitle>
        <CardDescription>Enter your current password to set a new one.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
            {field("currentPassword", "Current password", "current-password")}
            {field("newPassword", "New password", "new-password", "At least 8 characters.")}
            {field("confirmPassword", "Confirm new password", "new-password")}
            <Button type="submit" loading={update.isPending}>Change password</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  return (
    <div className="flex flex-1 flex-col gap-6">
      <PageHeader title="Account settings" description="Update your name and password for your BearCharts account." />
      <div className="grid gap-4 md:grid-cols-2 items-start">
        <ProfileCard user={user} />
        <PasswordCard />
      </div>
    </div>
  );
}
