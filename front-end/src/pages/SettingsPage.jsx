import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Field from '../components/common/Field';
import { passwordSchema, profileSchema } from '../schemas/auth';
import { useAuth } from '../hooks/useAuth';
import { useUpdateProfile } from '../hooks/useProfile';
import { applyServerErrors } from '../lib/applyServerErrors';

function ProfileForm({ user }) {
  const update = useUpdateProfile();
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: user.firstName, lastName: user.lastName },
  });

  function submit(values) {
    update.mutate(values, {
      onError: (err) => { if (!applyServerErrors(err, setError)) setError('root', { message: err.message }); },
    });
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <Field label="First name" error={errors.firstName?.message}>
        <input autoComplete="given-name" {...register('firstName')} />
      </Field>
      <Field label="Last name" error={errors.lastName?.message}>
        <input autoComplete="family-name" {...register('lastName')} />
      </Field>
      <p className="muted">Email: {user.email}</p>
      {errors.root && <div className="field-error" role="alert">{errors.root.message}</div>}
      <button type="submit" disabled={update.isPending}>{update.isPending ? 'Saving…' : 'Save name'}</button>
      {update.isSuccess && <div className="success" role="status">Name updated.</div>}
    </form>
  );
}

function PasswordForm() {
  const update = useUpdateProfile();
  const { register, handleSubmit, setError, reset, formState: { errors } } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  function submit({ currentPassword, newPassword }) {
    update.mutate({ currentPassword, newPassword }, {
      onSuccess: () => reset(),
      onError: (err) => { if (!applyServerErrors(err, setError)) setError('root', { message: err.message }); },
    });
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <Field label="Current password" error={errors.currentPassword?.message}>
        <input type="password" autoComplete="current-password" {...register('currentPassword')} />
      </Field>
      <Field label="New password" error={errors.newPassword?.message} hint="At least 8 characters">
        <input type="password" autoComplete="new-password" {...register('newPassword')} />
      </Field>
      <Field label="Confirm new password" error={errors.confirmPassword?.message}>
        <input type="password" autoComplete="new-password" {...register('confirmPassword')} />
      </Field>
      {errors.root && <div className="field-error" role="alert">{errors.root.message}</div>}
      <button type="submit" disabled={update.isPending}>{update.isPending ? 'Saving…' : 'Change password'}</button>
      {update.isSuccess && <div className="success" role="status">Password changed.</div>}
    </form>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  return (
    <>
      <h2>Your name</h2>
      <ProfileForm user={user} />
      <h2>Password</h2>
      <PasswordForm />
    </>
  );
}
