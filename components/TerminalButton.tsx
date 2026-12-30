"use client";

import { SquareTerminal } from "lucide-react";
import { send } from "@/lib/eggs";

export function TerminalButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => send("terminal")} aria-label={label} title={label} className="inline-flex min-h-11 items-center gap-2.5 text-muted transition-colors hover:text-accent">
      <SquareTerminal size={20} aria-hidden="true" />
      <kbd className="rounded border border-line px-1.5 font-mono text-xs [@media(pointer:coarse)]:hidden">`</kbd>
    </button>
  );
}
