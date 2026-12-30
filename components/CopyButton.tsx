"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import type { Messages } from "@/lib/i18n";

type Props = { value: string; label: string; text: Pick<Messages["contact"], "copied" | "copyFailed">; compact?: boolean; icon?: React.ReactNode };

/** Copies a value and says so. `compact` shows only an icon. */
export function CopyButton({ value, label, text, compact, icon }: Props) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("failed");
    }
  }

  const message = state === "done" ? text.copied : state === "failed" ? text.copyFailed : "";
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={copy}
        aria-label={compact ? label : undefined}
        title={compact ? label : undefined}
        className={compact ? "grid size-11 place-items-center rounded-md text-muted transition-colors hover:text-accent" : "button-main"}
      >
        {state === "done" ? <Check size={18} aria-hidden="true" /> : (icon ?? <Copy size={18} aria-hidden="true" />)}
        {!compact && (state === "done" ? text.copied : label)}
      </button>
      <span aria-live="polite" className={state === "failed" ? "text-sm text-muted" : "sr-only"}>
        {message}
      </span>
    </span>
  );
}
