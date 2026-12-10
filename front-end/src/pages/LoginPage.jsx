import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import Field from '../components/common/Field';
import { loginSchema } from '../schemas/auth';
import { useAuth } from '../hooks/useAuth';
import { applyServerErrors } from '../lib/applyServerErrors';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (user) return <Navigate to={from} replace />;

  async function submit(values) {
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (err) {
      if (!applyServerErrors(err, setError)) setError('root', { message: err.message });
    }
  }

  return (
    <>
      <h2>Log in</h2>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" {...register('email')} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <input type="password" autoComplete="current-password" {...register('password')} />
        </Field>
        {errors.root && <div className="field-error" role="alert">{errors.root.message}</div>}
        <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="muted">New here? <Link to="/signup" state={location.state}>Create an account</Link></p>
    </>
  );
}
