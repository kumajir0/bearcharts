import { CandlestickChart } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BrandMark({ className, iconClassName }) {
  return (
    <div className={cn('flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground', className)}>
      <CandlestickChart className={cn('size-6', iconClassName)} />
    </div>
  );
}
