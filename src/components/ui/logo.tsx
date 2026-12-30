import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type LogoSize = "nav" | "footer" | "sm" | number;

export interface LogoProps {
  size?: LogoSize;
  className?: string;
  href?: string | null;
  /** Show only the mark, without the wordmark. */
  markOnly?: boolean;
  /** Kept for API compatibility with the old raster logo; the SVG needs no preload. */
  priority?: boolean;
}

const heights: Record<Exclude<LogoSize, number>, number> = {
  sm: 30,
  nav: 36,
  footer: 40,
};

/**
 * The NeuroGrowth mark: an "N" drawn as one continuous line that rises into a
 * node. The line follows `currentColor`; the node is the brand orange.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M13 37V15L33 33V18.4"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="33" cy="11.5" r="4.6" className="stroke-green" strokeWidth="2.6" />
      <circle cx="33" cy="11.5" r="1.7" className="fill-green" />
    </svg>
  );
}

export function Logo({
  size = "nav",
  className,
  href = "/",
  markOnly = false,
}: LogoProps) {
  const height = typeof size === "number" ? size : heights[size];

  const logo = (
    <span
      className={cn(
        "inline-flex items-center gap-[0.28em] text-white text-[length:calc(var(--logo-h)*0.5)]",
        className
      )}
      style={{ "--logo-h": `${height}px` } as React.CSSProperties}
    >
      <LogoMark size={height} />
      {!markOnly && (
        <span className="whitespace-nowrap font-medium leading-none tracking-[-0.03em]">
          NeuroGrowth
          <span className="font-normal opacity-60"> Tech</span>
        </span>
      )}
      {markOnly && <span className="sr-only">NeuroGrowth Tech</span>}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center outline-none focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2 rounded-md"
        aria-label="NeuroGrowth Tech Home"
      >
        {logo}
      </Link>
    );
  }

  return logo;
}

export default Logo;
