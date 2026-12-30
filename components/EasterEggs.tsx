"use client";

import { useCallback, useEffect, useState } from "react";
import type { Context } from "@/lib/commands";
import { hatch, onHatch } from "@/lib/eggs";
import { daysUntilMonday } from "@/lib/tbilisi";
import { Rain } from "./Rain";
import { Terminal } from "./Terminal";

const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"];

export function EasterEggs({ context, mail, base, mondayTitle }: { context: Context; mail: string; base: string; mondayTitle: string }) {
  const [terminal, setTerminal] = useState(false);
  const [rain, setRain] = useState(false);
  const closeTerminal = useCallback(() => setTerminal(false), []);
  const endRain = useCallback(() => setRain(false), []);

  useEffect(() => {
    const root = document.documentElement;
    let lightTimer: ReturnType<typeof setTimeout>;

    const stop = onHatch((egg) => {
      if (egg === "terminal") setTerminal(true);
      if (egg === "rain") setRain(true);
      if (egg === "monday") {
        root.dataset.monday = "";
        if (!document.title.endsWith(mondayTitle)) document.title += ` ${mondayTitle}`;
      }
      if (egg === "light") {
        root.dataset.light = "";
        clearTimeout(lightTimer);
        lightTimer = setTimeout(() => delete root.dataset.light, 3000);
      }
    });

    let progress = 0;
    function onKey(event: KeyboardEvent) {
      const { target } = event;
      if (target instanceof Element && target.closest("input, textarea, [contenteditable]")) return;
      if ((event.code === "Backquote" || event.key === "`") && !event.ctrlKey && !event.altKey && !event.metaKey) {
        event.preventDefault();
        hatch("terminal");
        return;
      }
      progress = event.code === konami[progress] ? progress + 1 : event.code === konami[0] ? 1 : 0;
      if (progress === konami.length) {
        progress = 0;
        hatch("rain");
      }
    }
    addEventListener("keydown", onKey);

    if (daysUntilMonday(new Date()) === 0) hatch("monday");
    console.log(
      "%cmmike.dev%c\nYou opened the console, so you'd probably like the terminal too. Press ` on the page.\nThe old arrow-key cheat code works as well.",
      "font: 700 28px FiraGO, sans-serif",
      "font: 14px sans-serif",
    );

    return () => {
      stop();
      clearTimeout(lightTimer);
      removeEventListener("keydown", onKey);
    };
  }, [mondayTitle]);

  return (
    <>
      {terminal && <Terminal context={context} mail={mail} base={base} onClose={closeTerminal} />}
      {rain && <Rain onEnd={endRain} />}
    </>
  );
}
