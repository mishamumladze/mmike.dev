"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import type { Messages } from "@/lib/i18n";

export function CopyEmail({ email, text }: { email: string; text: Pick<Messages["contact"], "copy" | "copied" | "copyFailed"> }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("done");
    } catch {
      setState("failed");
    }
  }

  const Icon = state === "done" ? Check : Copy;
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button type="button" onClick={copy} className="button-main">
        <Icon size={18} aria-hidden="true" />
        {state === "done" ? text.copied : text.copy}
      </button>
      <span aria-live="polite" className={state === "failed" ? "text-sm text-muted" : "sr-only"}>
        {state === "done" ? text.copied : state === "failed" ? text.copyFailed : ""}
      </span>
    </span>
  );
}
