"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#F3F3F8] p-6">
        <div className="w-full max-w-lg rounded-3xl border border-[#D9DBE8] bg-white p-8 text-center shadow-lg">
          <AlertTriangle className="mx-auto h-9 w-9 text-[#D14545]" />
          <h2 className="mt-4 text-2xl font-semibold text-[#24285D]">Something went wrong</h2>
          <p className="mt-2 text-sm text-[#676D98]">
            We could not complete that action. Try again, and if this persists, check your environment keys.
          </p>
          <Button className="mt-6" onClick={reset}>
            Retry
          </Button>
        </div>
      </body>
    </html>
  );
}
