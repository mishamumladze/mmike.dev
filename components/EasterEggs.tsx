"use client";

import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { found, onSignal, send } from "@/lib/eggs";
import type { Locale, Messages } from "@/lib/i18n";
import { emptyLayout, layoutCss, loadLayout, saveLayout, type Layout } from "@/lib/layout";
import { daysUntilMonday } from "@/lib/tbilisi";
import { EggToast } from "./EggToast";
import { Rain } from "./Rain";

const Terminal = lazy(() => import("./terminal/Terminal"));
const BlueScreen = lazy(() => import("./BlueScreen"));
const Customize = lazy(() => import("./Customize"));
const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"];

declare global {
  interface Window {
    hire?: () => string;
  }
}

type Props = { locale: Locale; email: string } & Pick<Messages, "monday" | "eggs" | "crash" | "customize">;

export function EasterEggs({ locale, email, monday, eggs, crash, customize }: Props) {
  const [terminal, setTerminal] = useState(false);
  const [rain, setRain] = useState(false);
  const closeTerminal = useCallback(() => setTerminal(false), []);
  const endRain = useCallback(() => setRain(false), []);
  const [crashed, setCrashed] = useState(false);
  const endCrash = useCallback(() => setCrashed(false), []);
  const [editing, setEditing] = useState(false);
  const endEditing = useCallback(() => setEditing(false), []);
  const [layout, setLayout] = useState(emptyLayout);
  const changeLayout = useCallback((next: Layout) => {
    setLayout(next);
    saveLayout(next);
  }, []);

  useEffect(() => setLayout(loadLayout()), []);

  useEffect(() => {
    const root = document.documentElement;
    let lightTimer: ReturnType<typeof setTimeout>;

    const stop = onSignal((name) => {
      if (name === "terminal") setTerminal(true);
      if (name === "rain") setRain(true);
      if (name === "crash") setCrashed(true);
      if (name === "customize") setEditing(true);
      if (name === "god") root.dataset.god = "";
      if (name === "monday") {
        root.dataset.monday = "";
        if (!document.title.endsWith(monday.title)) document.title += ` ${monday.title}`;
      }
      if (name === "endMonday") {
        delete root.dataset.monday;
        document.title = document.title.replace(` ${monday.title}`, "");
      }
      if (name === "light") {
        root.dataset.light = "";
        clearTimeout(lightTimer);
        lightTimer = setTimeout(() => delete root.dataset.light, 3000);
      }
    });

    let progress = 0;
    let typed = "";
    function onKey(event: KeyboardEvent) {
      const { target } = event;
      if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === "KeyE" && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        return setEditing((old) => !old);
      }
      if (target instanceof Element && target.closest("input, textarea, dialog, [contenteditable]")) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.code === "Backquote" || event.key === "`") {
        event.preventDefault();
        return send("terminal");
      }
      progress = event.code === konami[progress] ? progress + 1 : event.code === konami[0] ? 1 : 0;
      if (progress === konami.length) {
        progress = 0;
        found("rain");
        return send("rain");
      }
      typed = (typed + (event.key.length === 1 ? event.key.toLowerCase() : " ")).slice(-8);
      if (typed.endsWith("iddqd")) {
        found("god");
        send("god");
      } else if (typed.endsWith("doom")) {
        event.preventDefault();
        send("terminal");
      }
    }
    addEventListener("keydown", onKey);

    // The tab stops responding while nobody is looking at it.
    let title = "";
    function onVisibility() {
      if (document.hidden) {
        title = document.title;
        if (!title.endsWith(monday.title)) document.title = `${title} ${monday.title}`;
      } else if (title) document.title = title;
    }
    document.addEventListener("visibilitychange", onVisibility);

    if (daysUntilMonday(new Date()) === 0) send("monday");
    window.hire = () => {
      found("console");
      return email;
    };
    console.log(
      "%cmmike.dev%c\nYou opened the console, so you'd probably like the terminal too. Press ` on the page.\nOr type hire() here.",
      "font: 700 28px FiraGO, sans-serif",
      "font: 14px sans-serif",
    );

    return () => {
      stop();
      clearTimeout(lightTimer);
      delete window.hire;
      removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [monday, email]);

  return (
    <>
      <Suspense>{terminal && <Terminal locale={locale} onClose={closeTerminal} />}</Suspense>
      {rain && <Rain onEnd={endRain} />}
      <Suspense>
        {crashed && <BlueScreen text={crash} onEnd={endCrash} />}
        {editing && <Customize layout={layout} text={customize} onChange={changeLayout} onClose={endEditing} />}
      </Suspense>
      <style>{layoutCss(layout)}</style>
      <EggToast text={eggs} />
    </>
  );
}
