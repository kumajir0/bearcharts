import { Loader2 } from 'lucide-react';

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex h-[60vh] items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
      <Loader2 className="size-4 animate-spin" />
      {label}
    </div>
  );
}
