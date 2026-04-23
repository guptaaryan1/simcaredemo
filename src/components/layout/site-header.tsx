import Link from "next/link";

import { AppLogo } from "@/components/layout/app-logo";
import { Button } from "@/components/ui/button";

type SiteHeaderProps = {
  showDashboardCta?: boolean;
};

export function SiteHeader({ showDashboardCta = true }: SiteHeaderProps) {
  return (
    <header className="border-b border-[#D9DBE8] bg-[#F3F3F8]/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <AppLogo />
        <nav className="hidden items-center gap-8 text-base font-medium text-[#2E315F] md:flex">
          <Link href="/dashboard" className="transition hover:text-[#4338CA]">
            Dashboard
          </Link>
          <Link href="/cases/new" className="transition hover:text-[#4338CA]">
            Create Case
          </Link>
        </nav>
        {showDashboardCta ? (
          <Button asChild variant="secondary" size="sm" className="hidden md:inline-flex">
            <Link href="/dashboard">Open App</Link>
          </Button>
        ) : null}
      </div>
    </header>
  );
}
