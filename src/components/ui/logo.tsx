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
 * The NeuroGrowth mark: a neuron that is also a sprout. One stem, two
 * dendrites ending in hollow synapse nodes, and an orange tip. The stem runs
 * a blue-to-green gradient; colours come from the `sprout-*` tokens.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  // useId can contain characters that break url(#…) references, so strip them.
  const id = `ng-sprout${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const stroke = `url(#${id})`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="12" y1="30" x2="36" y2="20">
          <stop offset="0" className="[stop-color:var(--color-sprout-blue)]" />
          <stop offset="0.5" className="[stop-color:var(--color-sprout-teal)]" />
          <stop offset="1" className="[stop-color:var(--color-sprout-green)]" />
        </linearGradient>
      </defs>
      <g stroke={stroke} strokeLinecap="round">
        <path d="M24 42V18.4" strokeWidth="3.2" />
        <path d="M24 34C17.5 33.6 13.2 28.8 13.2 22.6" strokeWidth="3.2" />
        <path d="M24 27.5C30.6 27.1 34.8 22.4 34.8 16.2" strokeWidth="3.2" />
        <circle cx="13.2" cy="19.4" r="3.2" strokeWidth="2.4" />
        <circle cx="24" cy="15.2" r="3.2" strokeWidth="2.4" />
      </g>
      <circle cx="34.8" cy="12.6" r="3.6" className="fill-green" />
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
        "inline-flex items-center gap-[0.5em] text-white text-[length:calc(var(--logo-h)*0.5)]",
        className
      )}
      style={{ "--logo-h": `${height}px` } as React.CSSProperties}
    >
      <LogoMark size={height} />
      {!markOnly && <span aria-hidden="true" className="h-[1.4em] w-px shrink-0 bg-white/30" />}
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
