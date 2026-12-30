"use client";

import { useRef } from "react";
import { found, send } from "@/lib/eggs";

/** Five quick taps do what the Konami code does, for people without arrow keys. */
export function HeroName({ name }: { name: string }) {
  const taps = useRef<number[]>([]);

  function tap() {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2000), now];
    if (taps.current.length >= 5) {
      taps.current = [];
      found("rain");
      send("rain");
    }
  }

  return (
    <h1 onClick={tap} className="text-[clamp(3rem,11.2vw,9.5rem)] leading-[0.95] font-bold tracking-[-0.035em]">
      {name}
    </h1>
  );
}
