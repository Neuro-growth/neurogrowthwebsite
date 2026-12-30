"use client";

import dynamic from "next/dynamic";

// LandingClient uses WebGL and browser APIs, so it never renders on the server.
// `ssr: false` is only allowed inside a Client Component, hence this wrapper.
const LandingClient = dynamic(() => import("./LandingClient"), { ssr: false });

export function LandingLoader() {
  return <LandingClient />;
}
