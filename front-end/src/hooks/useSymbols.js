import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/apiClient';

// Every asset and the dates we have prices for: { BTC: { from, to }, ... }
export function useSymbols() {
  return useQuery({
    queryKey: ['symbols'],
    queryFn: () => api('/prices/symbols', { auth: false }),
    select: (data) => Object.fromEntries(data.symbols.map((s) => [s.symbol, s])),
    staleTime: 60 * 60 * 1000,
    // While the first price load runs, the ranges are empty: check again soon.
    refetchInterval: (q) => (q.state.data?.symbols.some((s) => !s.from) ? 5000 : false),
  });
}

export const SYMBOL_NAMES = { BTC: 'Bitcoin (BTC)', ETH: 'Ethereum (ETH)' };
