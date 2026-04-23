import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full rounded-xl border border-[#D0D3E4] bg-white px-3 py-2 text-sm text-[#25285C] shadow-sm transition-colors placeholder:text-[#8A8FB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6050FF]/30",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
