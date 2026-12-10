import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { applyServerErrors } from "@/lib/applyServerErrors";
import { signupSchema } from "@/schemas/auth";
import { AuthShell } from "./AuthShell";

export default function SignUpPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/home";
  const form = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "", confirmPassword: "" },
  });

  if (user) return <Navigate to={from} replace />;

  async function onSubmit({ firstName, lastName, email, password }) {
    form.clearErrors("root");
    try {
      await signup({ firstName, lastName, email, password });
      navigate(from, { replace: true });
    } catch (err) {
      if (!applyServerErrors(err, form.setError)) form.setError("root", { message: err.message });
    }
  }

  const text = (name, label, props = {}) => (
    <FormField control={form.control} name={name} render={({ field }) => (
      <FormItem>
        <FormLabel required>{label}</FormLabel>
        <FormControl>
          <Input {...props} {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )} />
  );

  return (
    <AuthShell
      icon={UserPlus}
      heading="Create Account"
      subheading="Join BearCharts to save backtests and compete in leagues."
      cardTitle="Get Started"
      cardDescription="Create an account with your email."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/log-in" state={location.state} className="font-medium text-primary hover:underline">Sign in</Link>
        </p>
      }
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-4 items-start">
            {text("firstName", "First name", { placeholder: "John", autoComplete: "given-name" })}
            {text("lastName", "Last name", { placeholder: "Doe", autoComplete: "family-name" })}
          </div>
          {text("email", "Email address", { type: "email", placeholder: "name@example.com", autoComplete: "email" })}
          <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem>
              <FormLabel required>Password</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormDescription>At least 8 characters.</FormDescription>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="confirmPassword" render={({ field }) => (
            <FormItem>
              <FormLabel required>Confirm password</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <Button type="submit" className="w-full h-11" size="lg" loading={form.formState.isSubmitting} disabled={form.formState.isSubmitting}>
            Create Account
          </Button>
          {form.formState.errors.root && (
            <p className="text-sm text-destructive text-center" role="alert">{form.formState.errors.root.message}</p>
          )}
        </form>
      </Form>
    </AuthShell>
  );
}
