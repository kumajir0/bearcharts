import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Field from '../common/Field';
import { joinSchema } from '../../schemas/league';
import { applyServerErrors } from '../../lib/applyServerErrors';

export default function JoinForm({ onJoin, isPending }) {
  const { register, handleSubmit, setError, reset, formState: { errors } } = useForm({
    resolver: zodResolver(joinSchema),
    defaultValues: { inviteCode: '' },
  });

  async function submit({ inviteCode }) {
    try {
      await onJoin(inviteCode);
      reset();
    } catch (err) {
      if (!applyServerErrors(err, setError)) setError('inviteCode', { message: err.message });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <Field label="Invite code" error={errors.inviteCode?.message}>
        <input placeholder="ABCD2345" maxLength={8} autoCapitalize="characters" className="code" {...register('inviteCode')} />
      </Field>
      <button type="submit" disabled={isPending}>{isPending ? 'Joining…' : 'Join league'}</button>
    </form>
  );
}
