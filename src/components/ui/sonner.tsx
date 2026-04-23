"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      richColors
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: "14px",
          border: "1px solid #D8DBEC",
          background: "#FFFFFF",
          color: "#2A2D5F",
        },
      }}
    />
  );
}
