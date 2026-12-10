import { useWatch } from 'react-hook-form';

// Take-profit and stop-loss, each with a threshold and a share to sell.
function Trigger({ register, errors, on, prefix, label, direction }) {
  const threshold = `${prefix}Threshold`;
  const sell = `${prefix}Sell`;
  const error = errors[threshold]?.message || errors[sell]?.message;
  return (
    <div className="field">
      <label>
        <input type="checkbox" {...register(`${prefix}On`)} /> {label}
      </label>
      {on && (
        <span>
          {' '}when {direction}{' '}
          <input
            type="number" step="any" className="small" aria-label={`${label} threshold (%)`}
            aria-invalid={errors[threshold] ? true : undefined}
            {...register(threshold, { valueAsNumber: true })}
          />
          % sell{' '}
          <input
            type="number" step="any" className="small" aria-label={`${label}: share of holdings to sell (%)`}
            aria-invalid={errors[sell] ? true : undefined}
            {...register(sell, { valueAsNumber: true })}
          />
          % of holdings
        </span>
      )}
      {on && error && <div className="field-error" role="alert">{error}</div>}
    </div>
  );
}

export default function TriggerFields({ register, errors, control }) {
  const [tpOn, slOn] = useWatch({ control, name: ['tpOn', 'slOn'] });
  return (
    <>
      <Trigger register={register} errors={errors} on={tpOn} prefix="tp" label="Take profit" direction="up" />
      <Trigger register={register} errors={errors} on={slOn} prefix="sl" label="Stop loss" direction="down" />
    </>
  );
}
