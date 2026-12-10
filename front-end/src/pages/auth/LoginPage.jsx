import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { applyServerErrors } from "@/lib/applyServerErrors";
import { loginSchema } from "@/schemas/auth";
import { AuthShell } from "./AuthShell";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/home";
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  if (user) return <Navigate to={from} replace />;

  async function onSubmit(values) {
    form.clearErrors("root");
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (err) {
      if (!applyServerErrors(err, form.setError)) form.setError("root", { message: err.message });
    }
  }

  return (
    <AuthShell
      icon={LogIn}
      heading="BearCharts"
      subheading="Sign in to save your backtests and ask the AI advisor."
      cardTitle="Sign in"
      cardDescription="Welcome back to BearCharts."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link to="/sign-up" state={location.state} className="font-medium text-primary hover:underline">Sign up</Link>
        </p>
      }
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem>
              <FormLabel required>Email address</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" placeholder="name@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem>
              <FormLabel required>Password</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="current-password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <Button type="submit" className="w-full h-11" size="lg" loading={form.formState.isSubmitting} disabled={form.formState.isSubmitting}>
            Sign In
          </Button>
          {form.formState.errors.root && (
            <p className="text-sm text-destructive text-center" role="alert">{form.formState.errors.root.message}</p>
          )}
        </form>
      </Form>
    </AuthShell>
  );
}
