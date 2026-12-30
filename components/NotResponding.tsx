"use client";

import { useEffect, useState } from "react";
import { found } from "@/lib/eggs";
import { href, isLocale, type Locale, type Messages } from "@/lib/i18n";
import { EggToast } from "./EggToast";

export function NotResponding({ texts, eggs }: { texts: Record<Locale, Messages["notFound"]>; eggs: Record<Locale, Messages["eggs"]> }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [waited, setWaited] = useState(false);
  const text = texts[locale];

  // One 404 file serves every language, so the address decides which text to show.
  useEffect(() => {
    const first = location.pathname.split("/")[1];
    if (isLocale(first)) {
      setLocale(first);
      document.documentElement.lang = first;
    }
  }, []);

  function wait() {
    setWaited(true);
    found("lost");
  }

  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <div className="w-full max-w-lg overflow-hidden rounded-lg border border-line bg-raised">
        <p className="border-b border-line px-5 py-2.5 text-sm text-muted">mmike.dev (Not Responding)</p>
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl">{text.title}</h1>
          <p className="mt-4 text-muted" aria-live="polite">
            {waited ? text.waiting : text.text}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={href(locale, "/")} className="button-main">
              {text.end}
            </a>
            <button type="button" onClick={wait} className="button-quiet">
              {text.wait}
            </button>
          </div>
        </div>
      </div>
      <EggToast text={eggs[locale]} />
    </main>
  );
}
