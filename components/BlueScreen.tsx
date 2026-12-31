"use client";

import { useEffect, useRef, useState } from "react";
import type { Messages } from "@/lib/i18n";
import { fill } from "@/lib/text";

const boot = 2600;

/** What happens after rm -rf. A click or Esc ends it early. */
export default function BlueScreen({ text, onEnd }: { text: Messages["crash"]; onEnd: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  useEffect(() => {
    // It moves in jumps and waits at 99, like the real one.
    const timer = setTimeout(
      () => (percent < 100 ? setPercent(percent >= 99 ? 100 : Math.min(99, percent + 4 + Math.floor(Math.random() * 18))) : onEnd()),
      percent === 100 ? boot : percent === 99 ? 1300 : 380,
    );
    return () => clearTimeout(timer);
  }, [percent, onEnd]);

  return (
    <dialog
      ref={dialog}
      aria-label={text.title}
      onClose={onEnd}
      onClick={onEnd}
      className={`h-dvh max-h-none w-screen max-w-none cursor-none overflow-hidden outline-none ${percent === 100 ? "bg-black text-[#cfcfcf]" : "bg-[#0a5fb4] text-white"}`}
    >
      {percent === 100 ? (
        <div className="p-6 font-mono text-sm leading-loose sm:p-10">
          {Object.values(text.boot).map((line, i) => (
            <p key={line} className="boot-line" style={{ animationDelay: `${300 + i * 650}ms` }}>
              {line}
            </p>
          ))}
        </div>
      ) : (
        <div className="mx-auto flex h-full max-w-3xl flex-col justify-center px-8">
          <p aria-hidden="true" className="text-[clamp(6rem,18vw,10rem)] leading-none">
            :(
          </p>
          <h2 className="mt-8 text-2xl sm:text-3xl">{text.title}</h2>
          <p className="mt-4 text-lg sm:text-xl">{text.text}</p>
          <p className="mt-8 text-lg tabular-nums sm:text-xl">{fill(text.progress, { n: percent })}</p>
          <p className="mt-8 text-sm">{fill(text.code, { code: "MONDAY_NOT_HANDLED" })}</p>
        </div>
      )}
    </dialog>
  );
}
