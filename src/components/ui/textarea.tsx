import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-24 w-full rounded-xl border border-[#D0D3E4] bg-white px-3 py-2 text-sm text-[#25285C] shadow-sm transition-colors placeholder:text-[#8A8FB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6050FF]/30",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
