import { HelpCircle } from "lucide-react";
import { FormLabel } from "@/components/ui/form";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// A small label with a "?" tooltip, as in the Strategy Config card.
export function FieldLabel({ children, help }) {
  return (
    <div className="flex items-center gap-2">
      <FormLabel className="text-xs text-muted-foreground">{children}</FormLabel>
      {help && (
        <Tooltip>
          <TooltipTrigger asChild>
            <HelpCircle className="size-3.5 text-muted-foreground/60 cursor-help" aria-label={help} />
          </TooltipTrigger>
          <TooltipContent side="right" className="max-w-[220px]">{help}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
