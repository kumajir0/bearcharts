import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Field from '../common/Field';
import PlanFields from './PlanFields';
import { makeStrategySchema, SERVER_FIELD_MAP, toBacktestConfig } from '../../schemas/strategy';
import { applyServerErrors } from '../../lib/applyServerErrors';
import { SYMBOL_NAMES } from '../../hooks/useSymbols';

export default function StrategyForm({ ranges, defaultValues, onSubmit, isPending, serverError }) {
  const schema = useMemo(() => makeStrategySchema(ranges), [ranges]);
  const { register, handleSubmit, control, setError, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  useEffect(() => {
    applyServerErrors(serverError, setError, SERVER_FIELD_MAP);
  }, [serverError, setError]);

  const range = ranges[useWatch({ control, name: 'symbol' })];

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(toBacktestConfig(v)))} noValidate>
      <Field label="Asset" error={errors.symbol?.message}>
        <select {...register('symbol')}>
          {Object.keys(ranges).map((s) => (
            <option key={s} value={s}>{SYMBOL_NAMES[s] ?? s}</option>
          ))}
        </select>
      </Field>
      <PlanFields register={register} errors={errors} control={control} />
      <Field label="Start" error={errors.startDate?.message}>
        <input type="date" min={range?.from} max={range?.to} {...register('startDate')} />
      </Field>
      <Field label="End" error={errors.endDate?.message}>
        <input type="date" min={range?.from} max={range?.to} {...register('endDate')} />
      </Field>
      <button type="submit" disabled={isPending}>{isPending ? 'Running…' : 'Run backtest'}</button>
    </form>
  );
}
