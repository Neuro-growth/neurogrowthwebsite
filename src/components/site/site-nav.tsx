import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NavLinks } from "./nav-links";
import { MobileMenu } from "./mobile-menu";

export function SiteNav() {
  return (
    <nav
      aria-label="Main Site Navigation"
      className="relative z-10 grid grid-cols-[auto_1fr_auto] items-center gap-4 px-[clamp(20px,4vw,56px)] py-5 min-[1100px]:grid-cols-[1fr_auto_1fr]"
    >
      {/* LEFT: Menu button + desktop nav pill */}
      <div className="flex items-center gap-2">
        <MobileMenu />
        <div className="hidden min-[1100px]:flex">
          <NavLinks variant="pill" />
        </div>
      </div>

      {/* CENTRE: hidden */}

      {/* RIGHT: Book a call CTA */}
      <div className="flex items-center justify-end gap-2">
        <Button variant="green" href="/contact">
          <span className="max-[680px]:hidden">Book a call</span>
          <span className="min-[681px]:hidden">Book</span>
        </Button>
      </div>
    </nav>
  );
}

export default SiteNav;
