import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-[#E2E4F3]", className)}
      {...props}
    />
  );
}

export { Skeleton };
