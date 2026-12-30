"use client";

import { useEffect } from "react";

const bus = `   _______________________
  /  |    |    |    |   \\ \\
 /___|____|____|____|____\\_\\
|  37   TBILISI            =|
|___________________________|
     (o)              (o)`;

/** Drives through the terminal once. */
export function Marshrutka({ onEnd }: { onEnd: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onEnd, 4200);
    return () => clearTimeout(timer);
  }, [onEnd]);

  return (
    <div className="grid h-full content-center overflow-hidden" aria-hidden="true">
      <pre className="drive w-fit font-mono text-xs leading-tight text-accent sm:text-base sm:leading-tight">{bus}</pre>
      <div className="mt-1 border-t border-dashed border-line" />
    </div>
  );
}
