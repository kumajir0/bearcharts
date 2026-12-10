import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import PlanFields from '../backtest/PlanFields';
import { planSchema, toPlan, SERVER_FIELD_MAP } from '../../schemas/strategy';
import { applyServerErrors } from '../../lib/applyServerErrors';

// A member's strategy. The asset and dates are the league's.
export default function EntryForm({ defaultValues, onSubmit, isPending, serverError, hasEntry }) {
  const { register, handleSubmit, control, setError, formState: { errors } } = useForm({
    resolver: zodResolver(planSchema),
    defaultValues,
  });

  useEffect(() => {
    applyServerErrors(serverError, setError, SERVER_FIELD_MAP);
  }, [serverError, setError]);

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(toPlan(v)))} noValidate>
      <PlanFields register={register} errors={errors} control={control} />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Submitting…' : hasEntry ? 'Replace my strategy' : 'Submit strategy'}
      </button>
    </form>
  );
}
