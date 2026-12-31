"use client";

import { useEffect, useRef, useState } from "react";
import { found, onSignal } from "@/lib/eggs";
import type { Messages } from "@/lib/i18n";

const width = 92;
const speed = 170;
const patience = 12_000;

/** One of Tbilisi's street dogs. It sleeps on the footer, follows the cursor when awake, and goes back to bed when nothing happens. */
export function StreetDog({ text }: { text: Messages["dog"] }) {
  const [awake, setAwake] = useState(false);
  const [walking, setWalking] = useState(false);
  const [says, setSays] = useState("");
  const pets = useRef(0);
  const bed = useRef<HTMLButtonElement>(null);
  const dog = useRef<HTMLButtonElement>(null);
  const start = useRef(0);

  function wake() {
    const box = bed.current?.getBoundingClientRect();
    start.current = box?.width ? box.left : document.documentElement.clientWidth - width - 20;
    setAwake(true);
  }

  function pet() {
    found("dog");
    setSays([text.a, text.b, text.c][pets.current++ % 3]);
  }

  useEffect(() => onSignal((name) => name === "dog" && wake()), []);

  useEffect(() => {
    if (!says) return;
    const timer = setTimeout(() => setSays(""), 2600);
    return () => clearTimeout(timer);
  }, [says]);

  useEffect(() => {
    if (!awake) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = start.current;
    let goal = x;
    let left = false;
    let moved = performance.now();
    let before = moved;
    let frame = 0;

    const look = (event: PointerEvent) => {
      goal = event.clientX - width / 2;
      moved = performance.now();
    };
    const loop = (now: number) => {
      const distance = Math.max(0, Math.min(document.documentElement.clientWidth - width, goal)) - x;
      const walks = !still && Math.abs(distance) > 50;
      if (walks) {
        x += Math.sign(distance) * Math.min(Math.abs(distance), (speed * Math.min(50, now - before)) / 1000);
        left = distance < 0;
      }
      before = now;
      setWalking(walks);
      if (dog.current) {
        dog.current.style.translate = `${x}px 0`;
        dog.current.dataset.left = String(left);
        dog.current.dataset.edge = String(x < 150);
      }
      if (now - moved > patience && !walks) return setAwake(false);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    addEventListener("pointermove", look);
    addEventListener("pointerdown", look);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", look);
      removeEventListener("pointerdown", look);
      setWalking(false);
    };
  }, [awake]);

  const bubble = says && (
    <span role="status" className="toast absolute right-0 bottom-full group-data-[edge=true]:right-auto group-data-[edge=true]:left-0 mb-1 w-max max-w-56 rounded-md border border-line bg-raised px-3 py-1.5 text-left text-sm text-text">
      {says}
    </span>
  );

  if (awake) {
    return (
      <button key="awake" ref={dog} type="button" onClick={pet} aria-label={text.awake} title={text.awake} className="dog group fixed bottom-0 left-0 z-30" data-walking={walking}>
        {bubble}
        <svg viewBox="0 0 92 64" width={width} height={64} aria-hidden="true">
          <path className="dog-tail" d="M17 32C8 30 5 21 9 13" fill="none" stroke="#b9793d" strokeWidth="6" strokeLinecap="round" />
          <g fill="#94602f">
            <path className="dog-leg-b" d="M25 38h8l-1 24h-6z" />
            <path className="dog-leg-a" d="M53 38h8l-1 24h-6z" />
          </g>
          <path d="M15 33c0-8 7-11 16-11h23c9 0 13 5 13 12s-5 13-13 13c-8 0-12-3-20-3-6 0-9 2-12 1-5-1-7-6-7-12z" fill="#c98a4b" />
          <path d="M66 28c1 10-4 18-12 19-4-1-5-5-3-10 2-6 8-11 15-9z" fill="#ecd3ac" />
          <g fill="#c98a4b">
            <path className="dog-leg-a" d="M20 38h8l-1 24h-6z" />
            <path className="dog-leg-b" d="M58 38h8l-1 24h-6z" />
          </g>
          <path d="M52 27c-1-12 5-19 14-19 7 0 11 4 13 9 5 1 10 2 10 6 0 6-6 8-13 8-3 4-8 5-13 4-6-1-10-3-11-8z" fill="#c98a4b" />
          <path d="M75 21c5-1 14-2 14 2 0 6-6 8-13 8-4-2-5-8-1-10z" fill="#ecd3ac" />
          <path d="M85 18c3 0 5 2 5 4s-2 2-4 1-3-5-1-5z" fill="#26211d" />
          <circle cx="73" cy="17.500" r="1.900" fill="#26211d" />
          <path d="M61 9c-6-2-12 3-12 11 0 5 3 9 6 9 5 0 8-8 9-13 0-3-1-6-3-7z" fill="#86552a" />
          <circle cx="54.500" cy="20" r="4" fill="var(--accent)" stroke="#26211d" strokeWidth="1" />
        </svg>
      </button>
    );
  }

  return (
    <button key="asleep" ref={bed} type="button" onClick={wake} aria-label={text.sleeping} title={text.sleeping} className="absolute right-[clamp(1.25rem,4vw,2.5rem)] bottom-full">
      <svg viewBox="0 0 88 36" width={88} height={36} aria-hidden="true" className="block">
        <path className="dog-breath" d="M4 36C2 18 16 7 34 7c18 0 31 10 31 29z" fill="#c98a4b" />
        <path d="M6 33c8 4 28 4 38 0" fill="none" stroke="#94602f" strokeWidth="6" strokeLinecap="round" />
        <path d="M45 35c-2-11 4-19 14-19 7 0 11 4 14 8 6 1 11 3 11 7 0 3-3 5-8 5H46z" fill="#d79a5a" />
        <path d="M71 25c6 0 13 2 13 6 0 3-3 5-8 5h-8c-2-4-1-10 3-11z" fill="#ecd3ac" />
        <path d="M80 26c3 0 5 1 5 3s-2 2-4 1-3-4-1-4z" fill="#26211d" />
        <path d="M64 25c1.500 1.500 4 1.500 5.500 0" fill="none" stroke="#26211d" strokeWidth="1.600" strokeLinecap="round" />
        <path d="M55 17c-6-1-11 4-11 11 0 4 2 7 5 7 5 0 8-7 9-11 0-3-1-6-3-7z" fill="#86552a" />
        <circle cx="49.500" cy="27" r="4" fill="var(--accent)" stroke="#26211d" strokeWidth="1" />
      </svg>
    </button>
  );
}
