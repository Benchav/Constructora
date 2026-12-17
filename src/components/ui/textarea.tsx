import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[88px] w-full rounded-lg border border-input bg-card px-3 py-2.5 text-[13px] shadow-[0_1px_2px_0_hsl(224_24%_10%/0.03)] ring-offset-background transition-colors placeholder:text-muted-foreground focus-visible:border-cobalt/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/15 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };