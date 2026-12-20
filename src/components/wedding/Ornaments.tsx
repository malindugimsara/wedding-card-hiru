import { cn } from "@/lib/utils";

/** Elegant line-art lotus bloom. */
function LotusLine({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 80"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
    >
      <path d="M60 70c0-16 0-30 0-44" opacity=".45" />
      <path d="M60 70c-3-13 1-27 0-40 1 13 3 27 0 40Z" />
      <path d="M60 70c-9-9-16-20-20-33 9 7 17 19 20 33Z" />
      <path d="M60 70c9-9 16-20 20-33-9 7-17 19-20 33Z" />
      <path d="M60 70c-15-4-27-12-36-23 14 1 28 9 36 23Z" />
      <path d="M60 70c15-4 27-12 36-23-14 1-28 9-36 23Z" />
      <path d="M60 70c-18 2-34-1-48-8 15-5 33-4 48 8Z" opacity=".7" />
      <path d="M60 70c18 2 34-1 48-8-15-5-33-4-48 8Z" opacity=".7" />
    </svg>
  );
}

/** Horizontal gold divider with a central lotus. */
export function LotusDivider({
  className = "",
  width = "w-56",
}: {
  className?: string;
  width?: string;
}) {
  return (
    <div
      className={cn("flex items-center justify-center gap-3 text-primary", className)}
      aria-hidden="true"
    >
      <span className={cn("gold-rule", width, "max-w-[28vw]")} />
      <LotusLine className="h-6 w-9 shrink-0 opacity-90" />
      <span className={cn("gold-rule", width, "max-w-[28vw]")} />
    </div>
  );
}
