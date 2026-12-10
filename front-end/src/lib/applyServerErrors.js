// Puts the server's field messages next to the matching form fields.
// `map` renames API fields to form fields, e.g. { 'triggers.takeProfit.threshold': 'tpThreshold' }.
export function applyServerErrors(error, setError, map = {}) {
  if (!error?.fields) return false;
  let applied = false;
  for (const [field, message] of Object.entries(error.fields)) {
    const name = map[field] ?? field;
    if (name) {
      setError(name, { type: 'server', message });
      applied = true;
    }
  }
  return applied;
}
