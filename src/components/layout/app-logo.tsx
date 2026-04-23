import Link from "next/link";

import { cn } from "@/lib/utils";

type AppLogoProps = {
  href?: string;
  className?: string;
};

export function AppLogo({ href = "/", className }: AppLogoProps) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2", className)}>
      <span className="text-3xl font-bold tracking-tight text-[#272A5B]">
        <span className="text-[#4F3EFF]">Sim</span>Care
      </span>
    </Link>
  );
}
