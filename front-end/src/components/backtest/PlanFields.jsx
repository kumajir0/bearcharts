import Field from '../common/Field';
import TriggerFields from './TriggerFields';

// Amount, frequency, and triggers: used by the backtest form and league entries.
export default function PlanFields({ register, errors, control }) {
  return (
    <>
      <Field label="Amount ($)" error={errors.amount?.message}>
        <input type="number" step="any" min="0" {...register('amount', { valueAsNumber: true })} />
      </Field>
      <Field label="Frequency" error={errors.frequency?.message}>
        <select {...register('frequency')}>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </Field>
      <TriggerFields register={register} errors={errors} control={control} />
    </>
  );
}
