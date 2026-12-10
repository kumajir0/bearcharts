import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Field from '../common/Field';
import { makeLeagueSchema } from '../../schemas/league';
import { applyServerErrors } from '../../lib/applyServerErrors';
import { SYMBOL_NAMES } from '../../hooks/useSymbols';
import { addDays } from '../../lib/dates';

export default function LeagueForm({ ranges, onCreate, isPending }) {
  const schema = useMemo(() => makeLeagueSchema(ranges), [ranges]);
  const first = Object.values(ranges)[0];
  const { register, handleSubmit, control, setError, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      symbol: first.symbol,
      startDate: addDays(first.to, -180) < first.from ? first.from : addDays(first.to, -180),
      endDate: first.to,
    },
  });
  const range = ranges[useWatch({ control, name: 'symbol' })];

  async function submit(values) {
    try {
      await onCreate(values);
      reset({ ...values, name: '' });
    } catch (err) {
      if (!applyServerErrors(err, setError)) setError('root', { message: err.message });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <Field label="Name" error={errors.name?.message}>
        <input placeholder="Friday bears" maxLength={60} {...register('name')} />
      </Field>
      <Field label="Asset" error={errors.symbol?.message}>
        <select {...register('symbol')}>
          {Object.keys(ranges).map((s) => <option key={s} value={s}>{SYMBOL_NAMES[s] ?? s}</option>)}
        </select>
      </Field>
      <Field label="Start" error={errors.startDate?.message}>
        <input type="date" min={range?.from} max={range?.to} {...register('startDate')} />
      </Field>
      <Field label="End" error={errors.endDate?.message}>
        <input type="date" min={range?.from} max={range?.to} {...register('endDate')} />
      </Field>
      {errors.root && <div className="field-error" role="alert">{errors.root.message}</div>}
      <button type="submit" disabled={isPending}>{isPending ? 'Creating…' : 'Create league'}</button>
    </form>
  );
}
