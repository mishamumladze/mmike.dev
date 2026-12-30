"use client";

import { useEffect, useState } from "react";
import { onHatch } from "@/lib/eggs";
import { daysUntilMonday } from "@/lib/tbilisi";

export function MondayNote({ text }: { text: string }) {
  const [monday, setMonday] = useState(false);

  useEffect(() => {
    if (daysUntilMonday(new Date()) === 0) setMonday(true);
    return onHatch((egg) => egg === "monday" && setMonday(true));
  }, []);

  return monday ? <p className="mt-6 w-fit rounded-md border border-line bg-raised px-4 py-2">{text}</p> : null;
}
