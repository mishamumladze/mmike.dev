"use client";

import { SquareTerminal } from "lucide-react";
import { hatch } from "@/lib/eggs";

export function TerminalButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => hatch("terminal")} aria-label={label} title={label} className="grid size-11 place-items-center text-muted transition-colors hover:text-accent">
      <SquareTerminal size={20} aria-hidden="true" />
    </button>
  );
}
