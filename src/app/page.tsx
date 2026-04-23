import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AppLogo } from "@/components/layout/app-logo";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/dashboard", label: "Simulations" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F3F3F8] text-[#25295F]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-8 py-8">
        <AppLogo />
        <nav className="hidden items-center gap-10 text-2xl font-medium tracking-tight lg:flex">
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href} className="transition hover:text-[#4338CA]">
              {link.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col items-center px-6 pb-24 pt-20 text-center md:pt-28">


        <p className="mt-8 max-w-3xl text-balance text-xl leading-relaxed text-[#4A5283] md:text-4xl md:leading-relaxed">
          Create structured and realistic cases and feed them directly as JSON to your voice agent workflow.
        </p>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          <Button asChild size="lg" className="min-w-[170px] text-2xl md:min-w-[220px]">
            <Link href="/cases/new">
              Get started
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
