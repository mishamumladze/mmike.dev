"use client";

import { useEffect, useState } from "react";
import { onSignal } from "@/lib/eggs";
import { daysUntilMonday } from "@/lib/tbilisi";

export function MondayNote({ text }: { text: string }) {
  const [monday, setMonday] = useState(false);

  useEffect(() => {
    if (daysUntilMonday(new Date()) === 0) setMonday(true);
    return onSignal((name) => {
      if (name === "monday") setMonday(true);
      if (name === "endMonday") setMonday(false);
    });
  }, []);

  return monday ? <p className="mt-6 w-fit rounded-md border border-line bg-raised px-4 py-2">{text}</p> : null;
}
