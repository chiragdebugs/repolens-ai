import React from "react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-7 h-7", className)}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle
        cx="14"
        cy="14"
        r="5.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect x="12.5" y="12.5" width="3" height="3" fill="#4e397e" className="dark:fill-[#c2b0dc]" />
    </svg>
  );
}
